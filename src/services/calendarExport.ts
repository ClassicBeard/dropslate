import { Platform } from 'react-native';
import * as Calendar from 'expo-calendar';
import * as Linking from 'expo-linking';
import type { ReleaseItem } from '../types/release';
import { formatGbp, formatUkDate, parseIsoDate } from '../utils/dates';

function formatGoogleCalendarDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function buildEventDetails(item: ReleaseItem): { title: string; notes: string } {
  if (item.kind === 'uk-product') {
    const lines = [
      `UK Release Date: ${formatUkDate(item.releaseDate)}`,
      `UK RRP: ${formatGbp(item.rrpGbp)}`,
      item.retailerNote ? `Availability: ${item.retailerNote}` : '',
      '',
      'Includes:',
      ...item.contents.map((c) => `• ${c}`),
      '',
      'Added via DropSlate TCG Calendar',
    ].filter(Boolean);
    return {
      title: `TCG Drop (UK): ${item.name}`,
      notes: lines.join('\n'),
    };
  }

  const lines = [
    `Region: ${item.region} | Code: ${item.code} | Era: ${item.era}`,
    `Release Date: ${formatUkDate(item.releaseDate)}`,
    item.highlight ? `\n${item.highlight}` : '',
    item.notes ? `\nNote: ${item.notes}` : '',
    '',
    'Added via DropSlate TCG Calendar',
  ].filter(Boolean);

  return {
    title: `TCG Release (${item.region}): ${item.name}`,
    notes: lines.join('\n'),
  };
}

export function buildGoogleCalendarUrl(item: ReleaseItem): string {
  const start = parseIsoDate(item.releaseDate);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const { title, notes } = buildEventDetails(item);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${formatGoogleCalendarDate(start)}/${formatGoogleCalendarDate(end)}`,
    details: notes,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Adds a release date as an all-day event to Google Calendar (Web)
 * or opens the native Android Calendar event creator sheet (Samsung / Google Calendar).
 */
export async function exportReleaseToCalendar(
  item: ReleaseItem
): Promise<{ ok: boolean; message: string }> {
  const { title, notes } = buildEventDetails(item);

  if (Platform.OS === 'web') {
    await Linking.openURL(buildGoogleCalendarUrl(item));
    return { ok: true, message: 'Opened Google Calendar event.' };
  }

  try {
    const startDate = parseIsoDate(item.releaseDate);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);

    const result = await Calendar.createEventInCalendarAsync({
      title,
      startDate,
      endDate,
      allDay: true,
      notes,
      timeZone: 'Europe/London',
    });

    if (result.action === Calendar.CalendarDialogResultActions.canceled) {
      return { ok: false, message: 'Calendar event cancelled.' };
    }

    return { ok: true, message: 'Opened in your device calendar.' };
  } catch {
    // Graceful fallback to Google Calendar web link if native calendar intent is unavailable
    await Linking.openURL(buildGoogleCalendarUrl(item));
    return { ok: true, message: 'Opened in Google Calendar.' };
  }
}
