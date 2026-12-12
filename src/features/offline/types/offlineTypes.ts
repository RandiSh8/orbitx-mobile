export const FEED_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
export const ARTICLE_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface OfflineState {
  isOnline: boolean;
  connectionType: string;
  lastSyncTime?: string;
}

export interface CachedPayload<T> {
  data: T;
  timestamp: number;
}

export interface CacheReadResult<T> {
  data: T;
  timestamp: number;
  isExpired: boolean;
}

