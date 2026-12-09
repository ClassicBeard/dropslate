import type { ReminderOffset } from '../types/release';

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const WEEKDAYS_UK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayIso(now: Date = new Date()): string {
  return toIsoDate(now);
}

export function formatUkDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function formatUkShortDate(iso: string): string {
  const dt = parseIsoDate(iso);
  return `${dt.getDate()} ${MONTHS_SHORT[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function formatUkLongDate(iso: string): string {
  const dt = parseIsoDate(iso);
  return `${DAYS_SHORT[dt.getDay()]}, ${dt.getDate()} ${MONTHS_SHORT[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function formatMonthYear(year: number, monthIndex: number): string {
  return `${MONTHS_LONG[monthIndex]} ${year}`;
}

export function formatMonthKey(iso: string): string {
  const dt = parseIsoDate(iso);
  return `${MONTHS_LONG[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function getYearMonthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function getDaysUntil(iso: string, now: Date = new Date()): number {
  const target = parseIsoDate(iso);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / 86_400_000);
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  isToday: boolean;
  isPast: boolean;
}

export function getCountdownParts(iso: string, now: Date = new Date()): CountdownParts {
  const dayDiff = getDaysUntil(iso, now);
  if (dayDiff < 0) {
    return { days: 0, hours: 0, minutes: 0, isToday: false, isPast: true };
  }
  if (dayDiff === 0) {
    return { days: 0, hours: 0, minutes: 0, isToday: true, isPast: false };
  }

  // Count down to 09:00 local time on street date
  const [y, m, d] = iso.split('-').map(Number);
  const launch = new Date(y, m - 1, d, 9, 0, 0, 0);
  const diffMs = Math.max(0, launch.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  return { days, hours, minutes, isToday: false, isPast: false };
}

export function getCountdownBadge(iso: string, now: Date = new Date()): string {
  const diff = getDaysUntil(iso, now);
  if (diff === 0) return 'Out Today';
  if (diff === 1) return 'Tomorrow';
  if (diff > 1 && diff < 60) return `In ${diff}d`;
  if (diff >= 60) {
    const months = Math.round(diff / 30);
    return `In ~${months}mo`;
  }
  const ago = Math.abs(diff);
  if (ago === 1) return 'Yesterday';
  if (ago < 30) return `${ago}d ago`;
  if (ago < 365) {
    const months = Math.floor(ago / 30);
    return `${months}mo ago`;
  }
  const years = Math.floor(ago / 365);
  return `${years}y ago`;
}

export function formatGbp(amount: number): string {
  return `£${amount.toFixed(2)}`;
}

export function getReminderTriggerDate(iso: string, offset: ReminderOffset): Date {
  const [y, m, d] = iso.split('-').map(Number);
  const target = new Date(y, m - 1, d, 9, 0, 0, 0);
  if (offset === '1-day-before') {
    target.setDate(target.getDate() - 1);
  } else if (offset === '1-week-before') {
    target.setDate(target.getDate() - 7);
  }
  return target;
}

export interface CalendarCell {
  iso: string;
  day: number;
  inMonth: boolean;
}

/**
 * Builds a Monday-first (UK standard) 6-row or 5-row calendar grid for the given month.
 */
export function buildCalendarMonth(year: number, monthIndex: number): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, monthIndex, 1 - startOffset + i);
    cells.push({
      iso: toIsoDate(cellDate),
      day: cellDate.getDate(),
      inMonth: cellDate.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function formatRelativeSyncTime(isoDateTime: string | null): string {
  if (!isoDateTime) return 'Bundled snapshot';
  const dt = new Date(isoDateTime);
  if (Number.isNaN(dt.getTime())) return 'Bundled snapshot';
  const day = String(dt.getDate()).padStart(2, '0');
  const mon = MONTHS_SHORT[dt.getMonth()];
  const hours = String(dt.getHours()).padStart(2, '0');
  const mins = String(dt.getMinutes()).padStart(2, '0');
  return `${day} ${mon}, ${hours}:${mins}`;
}
