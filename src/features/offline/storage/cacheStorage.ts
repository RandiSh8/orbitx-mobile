import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ArticleDetails } from '@/features/details/types/detailsTypes';
import type { SpaceArticle } from '@/features/home/types/articleTypes';
import {
  ARTICLE_CACHE_TTL_MS,
  FEED_CACHE_TTL_MS,
  type CachedPayload,
  type CacheReadResult,
} from '@/features/offline/types/offlineTypes';

export const HOME_FEED_CACHE_KEY = '@orbitx/home-feed-cache';
export const ARTICLE_DETAILS_CACHE_KEY = '@orbitx/article-details-cache';

const MAX_CACHED_ARTICLES = 50;

export function isCacheExpired(
  timestamp: number,
  ttlMs: number,
  now: number = Date.now()
): boolean {
  return now - timestamp > ttlMs;
}

function isValidSpaceArticle(value: unknown): value is SpaceArticle {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.title === 'string' &&
    typeof candidate.summary === 'string' &&
    typeof candidate.imageUrl === 'string' &&
    typeof candidate.articleUrl === 'string' &&
    typeof candidate.newsSite === 'string' &&
    typeof candidate.publishedAt === 'string' &&
    (candidate.source === 'snapi' || candidate.source === 'nasa')
  );
}

function isValidArticleDetails(value: unknown): value is ArticleDetails {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.title === 'string' &&
    typeof candidate.summary === 'string' &&
    typeof candidate.sourceName === 'string' &&
    typeof candidate.publishedAt === 'string' &&
    typeof candidate.mediaType === 'string' &&
    (candidate.source === 'snapi' || candidate.source === 'nasa')
  );
}

export async function saveFeedCache(
  articles: SpaceArticle[],
  now: number = Date.now()
): Promise<void> {
  try {
    const payload: CachedPayload<SpaceArticle[]> = {
      data: articles,
      timestamp: now,
    };
    await AsyncStorage.setItem(HOME_FEED_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Never crash app if AsyncStorage fails
  }
}

export async function loadFeedCache(
  now: number = Date.now()
): Promise<CacheReadResult<SpaceArticle[]> | null> {
  try {
    const raw = await AsyncStorage.getItem(HOME_FEED_CACHE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    const record = parsed as Record<string, unknown>;
    if (!Array.isArray(record.data) || typeof record.timestamp !== 'number') {
      return null;
    }

    const validArticles = record.data.filter(isValidSpaceArticle);
    return {
      data: validArticles,
      timestamp: record.timestamp,
      isExpired: isCacheExpired(record.timestamp, FEED_CACHE_TTL_MS, now),
    };
  } catch {
    return null;
  }
}

type ArticleCacheMap = Record<string, CachedPayload<ArticleDetails>>;

async function readArticleCacheMap(): Promise<ArticleCacheMap> {
  try {
    const raw = await AsyncStorage.getItem(ARTICLE_DETAILS_CACHE_KEY);
    if (!raw) {
      return {};
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    return parsed as ArticleCacheMap;
  } catch {
    return {};
  }
}

export async function saveArticleCache(
  article: ArticleDetails,
  now: number = Date.now()
): Promise<void> {
  try {
    const existing = await readArticleCacheMap();
    existing[article.id] = {
      data: article,
      timestamp: now,
    };

    // Keep storage bounded to the most recently viewed articles
    const entries = Object.entries(existing);
    if (entries.length > MAX_CACHED_ARTICLES) {
      entries.sort((a, b) => b[1].timestamp - a[1].timestamp);
      const trimmed: ArticleCacheMap = {};
      for (const [key, value] of entries.slice(0, MAX_CACHED_ARTICLES)) {
        trimmed[key] = value;
      }
      await AsyncStorage.setItem(ARTICLE_DETAILS_CACHE_KEY, JSON.stringify(trimmed));
      return;
    }

    await AsyncStorage.setItem(ARTICLE_DETAILS_CACHE_KEY, JSON.stringify(existing));
  } catch {
    // Never crash app if AsyncStorage fails
  }
}

export async function getCachedArticleCount(): Promise<number> {
  const map = await readArticleCacheMap();
  return Object.keys(map).length;
}

export async function loadArticleCache(
  articleId: string,
  now: number = Date.now()
): Promise<CacheReadResult<ArticleDetails> | null> {
  try {
    const map = await readArticleCacheMap();
    const entry = map[articleId];
    if (
      !entry ||
      typeof entry !== 'object' ||
      typeof entry.timestamp !== 'number' ||
      !isValidArticleDetails(entry.data)
    ) {
      return null;
    }

    return {
      data: entry.data,
      timestamp: entry.timestamp,
      isExpired: isCacheExpired(entry.timestamp, ARTICLE_CACHE_TTL_MS, now),
    };
  } catch {
    return null;
  }
}

