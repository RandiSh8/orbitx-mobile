import { useCallback, useEffect, useRef, useState } from 'react';

import { DetailsApiError, fetchArticleDetails } from '@/features/details/api/detailsApi';
import type { ArticleDetails } from '@/features/details/types/detailsTypes';

export interface UseArticleDetailsResult {
  article: ArticleDetails | null;
  loading: boolean;
  error: string | null;
  isNotFound: boolean;
  retry: () => void;
}

export function useArticleDetails(id: string): UseArticleDetailsResult {
  const [article, setArticle] = useState<ArticleDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const loadDetails = useCallback(async (articleId: string) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError(null);
    setIsNotFound(false);

    try {
      const data = await fetchArticleDetails(articleId, controller.signal);
      if (!controller.signal.aborted) {
        setArticle(data);
      }
    } catch (err) {
      if (controller.signal.aborted) {
        return;
      }

      if (err instanceof DetailsApiError) {
        setIsNotFound(err.code === 'NOT_FOUND');
        setError(err.message);
      } else {
        setError('Unable to load this space story. Please try again.');
      }
      setArticle(null);
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadDetails(id);

    return () => {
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

