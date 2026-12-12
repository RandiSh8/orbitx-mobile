import { createAsyncThunk } from '@reduxjs/toolkit';

import {
  AuthApiError,
  fetchCurrentUser,
  loginWithUsername,
  refreshAuthSession,
  registerDemoUser,
} from '@/features/auth/api/authApi';
import type {
  AuthUser,
  LoginCredentials,
  RegisterPayload,
  RegisterResult,
} from '@/features/auth/types/authTypes';
import {
  clearAuthTokens,
  getAuthTokens,
  saveAuthTokens,
} from '@/services/secureStorage';

function getFriendlyErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof AuthApiError) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export const loginUser = createAsyncThunk<
  AuthUser,
  LoginCredentials,
  { rejectValue: string }
>('auth/loginUser', async (credentials, { rejectWithValue }) => {
  try {
    const { user, tokens } = await loginWithUsername(credentials);
    await saveAuthTokens(tokens);
    return user;
  } catch (error) {
    return rejectWithValue(
      getFriendlyErrorMessage(error, 'Unable to sign in. Please try again.')
    );
  }
});

export const registerUser = createAsyncThunk<
  RegisterResult,
  RegisterPayload,
  { rejectValue: string }
>('auth/registerUser', async (payload, { rejectWithValue }) => {
  try {
    return await registerDemoUser(payload);
  } catch (error) {
    return rejectWithValue(
      getFriendlyErrorMessage(error, 'Unable to submit registration. Please try again.')
    );
  }
});

export const restoreSession = createAsyncThunk<AuthUser | null>(
  'auth/restoreSession',
  async () => {
    const tokens = await getAuthTokens();
    if (!tokens?.accessToken) {
      return null;
    }

    try {
      return await fetchCurrentUser(tokens.accessToken);
    } catch (error) {
      const isUnauthorized =
        error instanceof AuthApiError && error.code === 'UNAUTHORIZED';

      if (isUnauthorized && tokens.refreshToken) {
        try {
          const refreshedTokens = await refreshAuthSession(tokens.refreshToken);
          await saveAuthTokens({
            accessToken: refreshedTokens.accessToken,
            refreshToken: refreshedTokens.refreshToken ?? tokens.refreshToken,
          });
          return await fetchCurrentUser(refreshedTokens.accessToken);
        } catch {
          await clearAuthTokens();
          return null;
        }
      }

      if (isUnauthorized) {
        await clearAuthTokens();
      }
      return null;
    }
  }
);

export const logoutUser = createAsyncThunk<void>('auth/logoutUser', async () => {
  await clearAuthTokens();
});

