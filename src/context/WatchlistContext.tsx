import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  cancelScheduledReminder,
  configureNotifications,
  scheduleReleaseReminder,
} from '../services/notifications';
import type { ReleaseItem, ReminderOffset, WatchlistEntry } from '../types/release';
import { triggerImpactHaptic, triggerSuccessHaptic } from '../utils/haptics';

const WATCHLIST_KEY = '@dropslate/watchlist_v1';

interface WatchlistContextValue {
  entries: Record<string, WatchlistEntry>;
  watchedIds: string[];
  isWatched: (itemId: string) => boolean;
  getEntry: (itemId: string) => WatchlistEntry | undefined;
  toggleWatch: (item: ReleaseItem) => Promise<void>;
  toggleReminder: (item: ReleaseItem, offset: ReminderOffset) => Promise<{ scheduled: boolean }>;
  clearWatchlist: () => Promise<void>;
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<Record<string, WatchlistEntry>>({});

  useEffect(() => {
    configureNotifications();
    AsyncStorage.getItem(WATCHLIST_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Record<string, WatchlistEntry>;
        if (parsed && typeof parsed === 'object') {
          setEntries(parsed);
        }
      })
      .catch(() => {});
  }, []);

  const persist = useCallback((next: Record<string, WatchlistEntry>) => {
    setEntries(next);
    AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const toggleWatch = useCallback(
    async (item: ReleaseItem) => {
      const existing = entries[item.id];
      if (existing) {
        triggerImpactHaptic();
        // Cancel any active local reminders for this item
        const ids = Object.values(existing.notificationIds);
        await Promise.all(ids.map((id) => cancelScheduledReminder(id)));
        const next = { ...entries };
        delete next[item.id];
        persist(next);
        return;
      }

      triggerSuccessHaptic();
      const entry: WatchlistEntry = {
        itemId: item.id,
        addedAt: new Date().toISOString(),
        reminders: [],
        notificationIds: {},
      };
      persist({ ...entries, [item.id]: entry });
    },
    [entries, persist]
  );

  const toggleReminder = useCallback(
    async (item: ReleaseItem, offset: ReminderOffset): Promise<{ scheduled: boolean }> => {
      const existing: WatchlistEntry = entries[item.id] ?? {
        itemId: item.id,
        addedAt: new Date().toISOString(),
        reminders: [],
        notificationIds: {},
      };

      const isActive = existing.reminders.includes(offset);
      if (isActive) {
        triggerImpactHaptic();
        await cancelScheduledReminder(existing.notificationIds[offset]);
        const nextNotificationIds = { ...existing.notificationIds };
        delete nextNotificationIds[offset];
        const updated: WatchlistEntry = {
          ...existing,
          reminders: existing.reminders.filter((r) => r !== offset),
          notificationIds: nextNotificationIds,
        };
        persist({ ...entries, [item.id]: updated });
        return { scheduled: false };
      }

      triggerSuccessHaptic();
      const notificationId = await scheduleReleaseReminder(item, offset);
      const updated: WatchlistEntry = {
        ...existing,
        reminders: [...existing.reminders, offset],
        notificationIds: notificationId
          ? { ...existing.notificationIds, [offset]: notificationId }
          : existing.notificationIds,
      };
      persist({ ...entries, [item.id]: updated });
      return { scheduled: Boolean(notificationId) };
    },
    [entries, persist]
  );

  const clearWatchlist = useCallback(async () => {
    const allNotifIds = Object.values(entries).flatMap((entry) =>
      Object.values(entry.notificationIds)
    );
    await Promise.all(allNotifIds.map((id) => cancelScheduledReminder(id)));
    persist({});
  }, [entries, persist]);

  const isWatched = useCallback((itemId: string) => Boolean(entries[itemId]), [entries]);
  const getEntry = useCallback((itemId: string) => entries[itemId], [entries]);
  const watchedIds = useMemo(() => Object.keys(entries), [entries]);

  const value = useMemo<WatchlistContextValue>(
    () => ({
      entries,
      watchedIds,
      isWatched,
      getEntry,
      toggleWatch,
      toggleReminder,
      clearWatchlist,
    }),
    [entries, watchedIds, isWatched, getEntry, toggleWatch, toggleReminder, clearWatchlist]
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist(): WatchlistContextValue {
  const ctx = useContext(WatchlistContext);
  if (!ctx) {
    throw new Error('useWatchlist must be used inside WatchlistProvider');
  }
  return ctx;
}
