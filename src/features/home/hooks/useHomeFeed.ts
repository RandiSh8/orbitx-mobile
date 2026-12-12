import { useCallback, useEffect, useRef, useState } from 'react';

import {
  fetchHomeFeedByCategory,
  SpaceNewsApiError,
} from '@/features/home/api/spaceNewsApi';
import type { HomeCategoryId, SpaceArticle } from '@/features/home/types/articleTypes';
import { useNetworkStatus } from '@/features/offline/hooks/useNetworkStatus';
import { loadFeedCache, saveFeedCache } from '@/features/offline/storage/cacheStorage';
import { updateLastSync } from '@/features/offline/store/offlineSlice';
import { useAppDispatch } from '@/store/hooks';

const SEARCH_DEBOUNCE_MS = 350;

function filterCachedArticles(
  cached: SpaceArticle[],
  category: HomeCategoryId,
  query: string
): SpaceArticle[] {
  let result = cached;

  if (category === 'missions') {
    result = result.filter((item) => item.source === 'snapi');
  } else if (category === 'planets' || category === 'galaxies' || category === 'discover') {
    const keyword = category === 'discover' ? 'nebula' : category.slice(0, -1);
    const matches = result.filter(
      (item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.summary.toLowerCase().includes(keyword)
    );
    if (matches.length > 0) {
      result = matches;
    }
  }

  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return result;
  }

  return result.filter(
    (item) =>
      item.title.toLowerCase().includes(trimmed) ||
      item.summary.toLowerCase().includes(trimmed) ||
      item.newsSite.toLowerCase().includes(trimmed)
  );
}

export interface UseHomeFeedResult {
  articles: SpaceArticle[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  isOnline: boolean;
  isReconnectingSync: boolean;
  offlineRefreshMessage: string | null;
  activeCategory: HomeCategoryId;
  setActiveCategory: (category: HomeCategoryId) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  retry: () => void;
  refresh: () => void;
}

export function useHomeFeed(): UseHomeFeedResult {
  const dispatch = useAppDispatch();
  const { isOnline } = useNetworkStatus();

  const [articles, setArticles] = useState<SpaceArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReconnectingSync, setIsReconnectingSync] = useState(false);
  const [offlineRefreshMessage, setOfflineRefreshMessage] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<HomeCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  const abortControllerRef = useRef<AbortController | null>(null);
  const wasOfflineRef = useRef(false);
  const offlineNoticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    return () => {
      if (offlineNoticeTimerRef.current) {
        clearTimeout(offlineNoticeTimerRef.current);
      }
    };
  }, []);

  const loadFromCache = useCallback(
    async (category: HomeCategoryId, query: string): Promise<boolean> => {
      const cached = await loadFeedCache();
      if (cached && cached.data.length > 0) {
        setArticles(filterCachedArticles(cached.data, category, query));
        setError(null);
        return true;
      }
      return false;
    },
    []
  );

  const loadArticles = useCallback(
    async (
      category: HomeCategoryId,
      query: string,
      mode: 'initial' | 'refresh' | 'reconnect'
    ) => {
      abortControllerRef.current?.abort();

      if (!isOnline) {
        setRefreshing(false);
        setLoading(true);
        const hasCache = await loadFromCache(category, query);
        if (!hasCache) {
          setArticles([]);
          setError('You are offline and no saved space articles are cached yet.');
        }
        setLoading(false);
        return;
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (mode === 'refresh') {
        setRefreshing(true);
      } else if (mode === 'reconnect') {
        setIsReconnectingSync(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const results = await fetchHomeFeedByCategory({
          category,
          search: query,
          limit: 20,
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setArticles(results);
          if (results.length > 0 && category === 'all' && !query) {
            await saveFeedCache(results);
          } else if (results.length > 0) {
            // Ensure cache is seeded even if user's first online fetch was a category
            const existing = await loadFeedCache();
            if (!existing || existing.data.length === 0) {
              await saveFeedCache(results);
            }
          }
          dispatch(updateLastSync(new Date().toISOString()));
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        const hasCache = await loadFromCache(category, query);
        if (!hasCache) {
          const message =
            err instanceof SpaceNewsApiError
              ? err.message
              : 'Something went wrong while loading space news.';
          setError(message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
          setIsReconnectingSync(false);
        }
      }
    },
    [dispatch, isOnline, loadFromCache]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadArticles(activeCategory, debouncedQuery, 'initial');
    }, 0);

    return () => {
      clearTimeout(timer);
      abortControllerRef.current?.abort();
    };
  }, [activeCategory, debouncedQuery, loadArticles]);

  // Automatically refresh when connectivity transitions from offline -> online
  useEffect(() => {
    if (!isOnline) {
      wasOfflineRef.current = true;
      return;
    }

    if (wasOfflineRef.current) {
      wasOfflineRef.current = false;
      const timer = setTimeout(() => {
        void loadArticles(activeCategory, debouncedQuery, 'reconnect');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOnline, activeCategory, debouncedQuery, loadArticles]);

  const retry = useCallback(() => {
    void loadArticles(activeCategory, debouncedQuery, 'initial');
  }, [activeCategory, debouncedQuery, loadArticles]);

  const refresh = useCallback(() => {
    if (!isOnline) {
      setRefreshing(false);
      setOfflineRefreshMessage('Connect to the internet to refresh.');
      if (offlineNoticeTimerRef.current) {
        clearTimeout(offlineNoticeTimerRef.current);
      }
      offlineNoticeTimerRef.current = setTimeout(() => {
        setOfflineRefreshMessage(null);
      }, 3000);
      return;
    }

    void loadArticles(activeCategory, debouncedQuery, 'refresh');
  }, [activeCategory, debouncedQuery, isOnline, loadArticles]);

  return {
    articles,
    loading,
    refreshing,
    error,
    isOnline,
    isReconnectingSync,
    offlineRefreshMessage: isOnline ? null : offlineRefreshMessage,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    retry,
    refresh,
  };
}
