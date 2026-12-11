import AsyncStorage from '@react-native-async-storage/async-storage';

import type { FavouriteArticle } from '@/features/favourites/types/favouriteTypes';

export const FAVOURITES_STORAGE_KEY = '@orbitx/favourites';

function isValidFavouriteArticle(value: unknown): value is FavouriteArticle {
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

export async function saveFavourites(items: FavouriteArticle[]): Promise<void> {
  try {
    await AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Never crash the app if AsyncStorage fails
  }
}

export async function loadFavourites(): Promise<FavouriteArticle[]> {
  try {
    const raw = await AsyncStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidFavouriteArticle);
  } catch {
    // Handle corrupted JSON or storage errors safely
    return [];
  }
}

export async function clearStoredFavourites(): Promise<void> {
  try {
    await AsyncStorage.removeItem(FAVOURITES_STORAGE_KEY);
  } catch {
    // Ignore storage deletion failures
  }
}

