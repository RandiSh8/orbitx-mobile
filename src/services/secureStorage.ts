import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { AuthTokens } from '@/features/auth/types/authTypes';

const ACCESS_TOKEN_KEY = 'orbitx_auth_access_token';
const REFRESH_TOKEN_KEY = 'orbitx_auth_refresh_token';

/**
 * In-memory fallback used only on platforms where expo-secure-store is unavailable (e.g. web).
 * Tokens are never written to AsyncStorage or localStorage.
 */
let memoryTokens: AuthTokens | null = null;

async function isSecureStoreAvailable(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
}

export async function saveAuthTokens(tokens: AuthTokens): Promise<void> {
  if (!(await isSecureStoreAvailable())) {
    memoryTokens = { ...tokens };
    return;
  }

  try {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken);
    if (tokens.refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
    } else {
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    }
  } catch {
    throw new Error('Unable to securely store authentication session on this device.');
  }
}

export async function getAuthTokens(): Promise<AuthTokens | null> {
  if (!(await isSecureStoreAvailable())) {
    return memoryTokens ? { ...memoryTokens } : null;
  }

  try {
    const accessToken = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    if (!accessToken) {
      return null;
    }

    const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    return {
      accessToken,
      ...(refreshToken ? { refreshToken } : {}),
    };
  } catch {
    return null;
  }
}

export async function clearAuthTokens(): Promise<void> {
  memoryTokens = null;

  if (!(await isSecureStoreAvailable())) {
    return;
  }

  try {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    ]);
  } catch {
    // Ignore deletion errors during logout so local Redux state still clears cleanly
  }
}

