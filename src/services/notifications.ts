import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { ReleaseItem, ReminderOffset } from '../types/release';
import { formatUkShortDate, getReminderTriggerDate } from '../utils/dates';

let configured = false;

export function configureNotifications(): void {
  if (configured || Platform.OS === 'web') return;
  configured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  configureNotifications();

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('release-reminders', {
      name: 'Release Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 200, 150, 200],
      lightColor: '#3B82F6',
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export function getReminderLabel(offset: ReminderOffset): string {
  switch (offset) {
    case 'release-day':
      return 'Release Day (09:00)';
    case '1-day-before':
      return '1 Day Before';
    case '1-week-before':
      return '1 Week Before';
  }
}

function buildNotificationCopy(item: ReleaseItem, offset: ReminderOffset): { title: string; body: string } {
  const dateText = formatUkShortDate(item.releaseDate);
  const tag = item.kind === 'uk-product' ? 'UK Drop' : `${item.region} Set`;

  if (offset === 'release-day') {
    return {
      title: `${item.name} drops today!`,
      body: `${tag} launches today (${dateText}). Good luck on your pulls!`,
    };
  }
  if (offset === '1-day-before') {
    return {
      title: `Tomorrow: ${item.name}`,
      body: `${tag} releases tomorrow (${dateText}).`,
    };
  }
  return {
    title: `1 Week Away: ${item.name}`,
    body: `${tag} is scheduled for ${dateText}.`,
  };
}

export async function scheduleReleaseReminder(
  item: ReleaseItem,
  offset: ReminderOffset
): Promise<string | null> {
  if (Platform.OS === 'web') return null;

  const granted = await ensureNotificationPermission();
  if (!granted) return null;

  const triggerDate = getReminderTriggerDate(item.releaseDate, offset);
  if (triggerDate.getTime() <= Date.now()) {
    return null;
  }

  const { title, body } = buildNotificationCopy(item, offset);

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: true,
      data: { itemId: item.id, offset },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
      channelId: Platform.OS === 'android' ? 'release-reminders' : undefined,
    },
  });

  return id;
}

export async function cancelScheduledReminder(notificationId?: string): Promise<void> {
  if (!notificationId || Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Ignore if already fired or dismissed
  }
}
