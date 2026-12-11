import { useCallback, useEffect, useRef, useState } from 'react';

import {
  fetchHomeFeedByCategory,
  SpaceNewsApiError,
} from '@/features/home/api/spaceNewsApi';
import type { HomeCategoryId, SpaceArticle } from '@/features/home/types/articleTypes';

const SEARCH_DEBOUNCE_MS = 350;

export interface UseHomeFeedResult {
  articles: SpaceArticle[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  activeCategory: HomeCategoryId;
  setActiveCategory: (category: HomeCategoryId) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  retry: () => void;
  refresh: () => void;
}

export function useHomeFeed(): UseHomeFeedResult {
  const [articles, setArticles] = useState<SpaceArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<HomeCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadArticles = useCallback(
    async (category: HomeCategoryId, query: string, mode: 'initial' | 'refresh') => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (mode === 'refresh') {
        setRefreshing(true);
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
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        const message =
          err instanceof SpaceNewsApiError
            ? err.message
            : 'Something went wrong while loading space news.';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    void loadArticles(activeCategory, debouncedQuery, 'initial');

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [activeCategory, debouncedQuery, loadArticles]);

  const retry = useCallback(() => {
    void loadArticles(activeCategory, debouncedQuery, 'initial');
  }, [activeCategory, debouncedQuery, loadArticles]);

  const refresh = useCallback(() => {
    void loadArticles(activeCategory, debouncedQuery, 'refresh');
  }, [activeCategory, debouncedQuery, loadArticles]);

  return {
    articles,
    loading,
    refreshing,
    error,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    retry,
    refresh,
  };
}
