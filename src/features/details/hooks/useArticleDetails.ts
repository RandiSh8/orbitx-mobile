import { useCallback, useEffect, useRef, useState } from 'react';

import { DetailsApiError, fetchArticleDetails } from '@/features/details/api/detailsApi';
import type { ArticleDetails } from '@/features/details/types/detailsTypes';
import { useNetworkStatus } from '@/features/offline/hooks/useNetworkStatus';
import { loadArticleCache, saveArticleCache } from '@/features/offline/storage/cacheStorage';

export interface UseArticleDetailsResult {
  article: ArticleDetails | null;
  loading: boolean;
  error: string | null;
  isNotFound: boolean;
  retry: () => void;
}

export function useArticleDetails(id: string): UseArticleDetailsResult {
  const { isOnline } = useNetworkStatus();
  const [article, setArticle] = useState<ArticleDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const loadDetails = useCallback(
    async (articleId: string) => {
      abortControllerRef.current?.abort();

      if (!isOnline) {
        setLoading(true);
        setError(null);
        setIsNotFound(false);

        const cached = await loadArticleCache(articleId);
        if (cached) {
          setArticle(cached.data);
          setError(null);
        } else {
          setArticle(null);
          setError('This story is not available offline yet.');
        }
        setLoading(false);
        return;
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLoading(true);
      setError(null);
      setIsNotFound(false);

      try {
        const data = await fetchArticleDetails(articleId, controller.signal);
        if (!controller.signal.aborted) {
          setArticle(data);
          await saveArticleCache(data);
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        const cached = await loadArticleCache(articleId);
        if (cached) {
          setArticle(cached.data);
          setError(null);
          setIsNotFound(false);
        } else if (err instanceof DetailsApiError) {
          setIsNotFound(err.code === 'NOT_FOUND');
          setError(err.message);
          setArticle(null);
        } else {
          setError('Unable to load this space story. Please try again.');
          setArticle(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    [isOnline]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadDetails(id);
    }, 0);

    return () => {
      clearTimeout(timer);
      abortControllerRef.current?.abort();
    };
  }, [id, loadDetails]);

  const retry = useCallback(() => {
    void loadDetails(id);
  }, [id, loadDetails]);

  return {
    article,
    loading,
    error,
    isNotFound,
    retry,
  };
}
