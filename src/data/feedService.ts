import AsyncStorage from '@react-native-async-storage/async-storage';
import bundledFeedJson from '../../data/releases.json';
import type { ReleaseFeed } from '../types/release';

const CACHE_KEY = '@dropslate/feed_cache_v1';
const FEED_URL_KEY = '@dropslate/feed_url_v1';

/**
 * Live remote JSON feed hosted on GitHub (zero Play Store resubmissions needed).
 * Users can still override or test another URL in Settings -> Live Release Feed.
 */
export const DEFAULT_REMOTE_FEED_URL =
  'https://raw.githubusercontent.com/ClassicBeard/dropslate/main/data/releases.json';

export const BUNDLED_FEED: ReleaseFeed = bundledFeedJson as ReleaseFeed;

export interface CachedFeedPayload {
  feed: ReleaseFeed;
  syncedAt: string;
  source: 'remote' | 'bundled';
}

export function isValidReleaseFeed(candidate: unknown): candidate is ReleaseFeed {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Partial<ReleaseFeed>;
  return (
    Boolean(obj.meta) &&
    typeof obj.meta?.schemaVersion === 'number' &&
    Array.isArray(obj.sets) &&
    Array.isArray(obj.ukProducts)
  );
}

export async function loadSavedFeedUrl(): Promise<string> {
  try {
    const stored = await AsyncStorage.getItem(FEED_URL_KEY);
    return stored ?? DEFAULT_REMOTE_FEED_URL;
  } catch {
    return DEFAULT_REMOTE_FEED_URL;
  }
}

export async function saveFeedUrl(url: string): Promise<void> {
  const cleaned = url.trim();
  if (!cleaned) {
    await AsyncStorage.removeItem(FEED_URL_KEY);
    return;
  }
  await AsyncStorage.setItem(FEED_URL_KEY, cleaned);
}

export async function loadCachedFeed(): Promise<CachedFeedPayload> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CachedFeedPayload;
      if (isValidReleaseFeed(parsed.feed)) {
        // Prefer bundled feed if its meta.updatedAt is newer than cached remote
        const bundledTime = Date.parse(BUNDLED_FEED.meta.updatedAt);
        const cachedTime = Date.parse(parsed.feed.meta.updatedAt);
        if (!Number.isNaN(bundledTime) && !Number.isNaN(cachedTime) && bundledTime > cachedTime) {
          return {
            feed: BUNDLED_FEED,
            syncedAt: BUNDLED_FEED.meta.updatedAt,
            source: 'bundled',
          };
        }
        return parsed;
      }
    }
  } catch {
    // Fall back silently to bundled snapshot
  }

  return {
    feed: BUNDLED_FEED,
    syncedAt: BUNDLED_FEED.meta.updatedAt,
    source: 'bundled',
  };
}

export async function clearFeedCache(): Promise<void> {
  await AsyncStorage.removeItem(CACHE_KEY);
}

export async function fetchRemoteFeed(url: string): Promise<CachedFeedPayload> {
  const trimmed = url.trim();
  if (!trimmed) {
    return {
      feed: BUNDLED_FEED,
      syncedAt: new Date().toISOString(),
      source: 'bundled',
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(trimmed, {
      headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Feed request failed (${response.status})`);
    }

    const json: unknown = await response.json();
    if (!isValidReleaseFeed(json)) {
      throw new Error('Remote JSON does not match the DropSlate schema.');
    }

    const payload: CachedFeedPayload = {
      feed: json,
      syncedAt: new Date().toISOString(),
      source: 'remote',
    };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    return payload;
  } finally {
    clearTimeout(timeout);
  }
}
