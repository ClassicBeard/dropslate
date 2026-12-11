import AsyncStorage from '@react-native-async-storage/async-storage';
import bundledNewsJson from '../../data/news.json';
import type { NewsFeed } from '../types/news';

const NEWS_CACHE_KEY = '@dropslate/news_cache_v1';

export const DEFAULT_REMOTE_NEWS_URL =
  'https://raw.githubusercontent.com/ClassicBeard/dropslate/main/data/news.json';

export const BUNDLED_NEWS: NewsFeed = bundledNewsJson as NewsFeed;

function isValidNewsFeed(candidate: unknown): candidate is NewsFeed {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Partial<NewsFeed>;
  return Boolean(obj.meta) && Array.isArray(obj.articles);
}

export async function loadCachedNews(): Promise<NewsFeed> {
  try {
    const raw = await AsyncStorage.getItem(NEWS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as NewsFeed;
      if (isValidNewsFeed(parsed)) {
        const bundledTime = Date.parse(BUNDLED_NEWS.meta.updatedAt);
        const cachedTime = Date.parse(parsed.meta.updatedAt);
        if (!Number.isNaN(bundledTime) && !Number.isNaN(cachedTime) && bundledTime > cachedTime) {
          return BUNDLED_NEWS;
        }
        return parsed;
      }
    }
  } catch {
    // Fall back to bundled snapshot
  }
  return BUNDLED_NEWS;
}

export async function fetchRemoteNews(): Promise<NewsFeed> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(DEFAULT_REMOTE_NEWS_URL, {
      headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`News feed returned HTTP ${res.status}`);
    }
    const json: unknown = await res.json();
    if (!isValidNewsFeed(json)) {
      throw new Error('Invalid news feed schema');
    }
    await AsyncStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(json));
    return json;
  } finally {
    clearTimeout(timeout);
  }
}
