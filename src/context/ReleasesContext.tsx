import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  BUNDLED_FEED,
  clearFeedCache,
  fetchRemoteFeed,
  loadCachedFeed,
  loadSavedFeedUrl,
  saveFeedUrl,
} from '../data/feedService';
import type { CardSet, RegionFilter, ReleaseFeed, ReleaseItem, UkProduct } from '../types/release';

const DEFAULT_REGION_KEY = '@dropslate/default_region_v1';

interface ReleasesContextValue {
  feed: ReleaseFeed;
  sets: CardSet[];
  ukProducts: UkProduct[];
  allItems: ReleaseItem[];
  getItemById: (id: string) => ReleaseItem | undefined;
  isRefreshing: boolean;
  lastSyncedAt: string | null;
  feedSource: 'remote' | 'bundled';
  feedUrl: string;
  syncError: string | null;
  defaultRegion: RegionFilter;
  setDefaultRegion: (region: RegionFilter) => void;
  updateFeedUrl: (url: string) => Promise<void>;
  refreshFeed: () => Promise<boolean>;
  resetCache: () => Promise<void>;
}

const ReleasesContext = createContext<ReleasesContextValue | null>(null);

export function ReleasesProvider({ children }: { children: React.ReactNode }) {
  const [feed, setFeed] = useState<ReleaseFeed>(BUNDLED_FEED);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(BUNDLED_FEED.meta.updatedAt);
  const [feedSource, setFeedSource] = useState<'remote' | 'bundled'>('bundled');
  const [feedUrl, setFeedUrlState] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [defaultRegion, setDefaultRegionState] = useState<RegionFilter>('ALL');

  useEffect(() => {
    let active = true;

    async function hydrate() {
      const [cached, savedUrl, savedRegion] = await Promise.all([
        loadCachedFeed(),
        loadSavedFeedUrl(),
        AsyncStorage.getItem(DEFAULT_REGION_KEY).catch(() => null),
      ]);

      if (!active) return;

      setFeed(cached.feed);
      setLastSyncedAt(cached.syncedAt);
      setFeedSource(cached.source);
      setFeedUrlState(savedUrl);

      if (
        savedRegion === 'ALL' ||
        savedRegion === 'EN' ||
        savedRegion === 'JP' ||
        savedRegion === 'CN-S' ||
        savedRegion === 'CN-T'
      ) {
        setDefaultRegionState(savedRegion);
      }

      if (savedUrl) {
        try {
          const remote = await fetchRemoteFeed(savedUrl);
          if (!active) return;
          setFeed(remote.feed);
          setLastSyncedAt(remote.syncedAt);
          setFeedSource(remote.source);
          setSyncError(null);
        } catch (err) {
          if (!active) return;
          setSyncError(err instanceof Error ? err.message : 'Unable to reach remote feed');
        }
      }
    }

    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  const setDefaultRegion = useCallback((region: RegionFilter) => {
    setDefaultRegionState(region);
    AsyncStorage.setItem(DEFAULT_REGION_KEY, region).catch(() => {});
  }, []);

  const refreshFeed = useCallback(async (): Promise<boolean> => {
    setIsRefreshing(true);
    setSyncError(null);
    try {
      const result = await fetchRemoteFeed(feedUrl);
      setFeed(result.feed);
      setLastSyncedAt(result.syncedAt);
      setFeedSource(result.source);
      return true;
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Sync failed');
      return false;
    } finally {
      setIsRefreshing(false);
    }
  }, [feedUrl]);

  const updateFeedUrl = useCallback(async (url: string) => {
    const cleaned = url.trim();
    await saveFeedUrl(cleaned);
    setFeedUrlState(cleaned);
    setSyncError(null);

    if (!cleaned) {
      setFeed(BUNDLED_FEED);
      setLastSyncedAt(BUNDLED_FEED.meta.updatedAt);
      setFeedSource('bundled');
      return;
    }

    setIsRefreshing(true);
    try {
      const result = await fetchRemoteFeed(cleaned);
      setFeed(result.feed);
      setLastSyncedAt(result.syncedAt);
      setFeedSource(result.source);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to fetch feed URL');
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const resetCache = useCallback(async () => {
    await clearFeedCache();
    setFeed(BUNDLED_FEED);
    setLastSyncedAt(BUNDLED_FEED.meta.updatedAt);
    setFeedSource('bundled');
    setSyncError(null);
  }, []);

  const allItems = useMemo<ReleaseItem[]>(
    () => [...feed.sets, ...feed.ukProducts],
    [feed.sets, feed.ukProducts]
  );

  const itemMap = useMemo(() => {
    const map = new Map<string, ReleaseItem>();
    for (const item of allItems) {
      map.set(item.id, item);
    }
    return map;
  }, [allItems]);

  const getItemById = useCallback((id: string) => itemMap.get(id), [itemMap]);

  const value = useMemo<ReleasesContextValue>(
    () => ({
      feed,
      sets: feed.sets,
      ukProducts: feed.ukProducts,
      allItems,
      getItemById,
      isRefreshing,
      lastSyncedAt,
      feedSource,
      feedUrl,
      syncError,
      defaultRegion,
      setDefaultRegion,
      updateFeedUrl,
      refreshFeed,
      resetCache,
    }),
    [
      feed,
      allItems,
      getItemById,
      isRefreshing,
      lastSyncedAt,
      feedSource,
      feedUrl,
      syncError,
      defaultRegion,
      setDefaultRegion,
      updateFeedUrl,
      refreshFeed,
      resetCache,
    ]
  );

  return <ReleasesContext.Provider value={value}>{children}</ReleasesContext.Provider>;
}

export function useReleases(): ReleasesContextValue {
  const ctx = useContext(ReleasesContext);
  if (!ctx) {
    throw new Error('useReleases must be used inside ReleasesProvider');
  }
  return ctx;
}
