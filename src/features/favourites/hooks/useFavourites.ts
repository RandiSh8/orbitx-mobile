import { useCallback, useMemo } from 'react';

import {
  addFavourite as addFavouriteAction,
  clearFavourites as clearFavouritesAction,
  removeFavourite as removeFavouriteAction,
  toggleFavourite as toggleFavouriteAction,
} from '@/features/favourites/store/favouritesSlice';
import type { FavouriteArticle } from '@/features/favourites/types/favouriteTypes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export function useFavourites() {
  const dispatch = useAppDispatch();
  const { items: favourites, hydrated } = useAppSelector((state) => state.favourites);

  const favouriteIds = useMemo(
    () => new Set(favourites.map((item) => item.id)),
    [favourites]
  );

  const isFavourite = useCallback(
    (id: string): boolean => favouriteIds.has(id),
    [favouriteIds]
  );

  const addFavourite = useCallback(
    (article: FavouriteArticle) => {
      dispatch(addFavouriteAction(article));
    },
    [dispatch]
  );

  const removeFavourite = useCallback(
    (id: string) => {
      dispatch(removeFavouriteAction(id));
    },
    [dispatch]
  );

  const toggleFavourite = useCallback(
    (article: FavouriteArticle) => {
      dispatch(toggleFavouriteAction(article));
    },
    [dispatch]
  );

  const clearFavourites = useCallback(() => {
    dispatch(clearFavouritesAction());
  }, [dispatch]);

  return {
    favourites,
    hydrated,
    addFavourite,
    removeFavourite,
    toggleFavourite,
    clearFavourites,
    isFavourite,
  };
}

