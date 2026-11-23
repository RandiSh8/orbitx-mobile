import type {
  AuthTokens,
  AuthUser,
  LoginCredentials,
  RegisterPayload,
  RegisterResult,
} from '@/features/auth/types/authTypes';
import {
  AmbiguousEmailError,
  EmailLookupNetworkError,
  resolveUsernameByEmail,
} from '@/features/auth/utils/emailToUsername';

const DUMMYJSON_BASE_URL = 'https://dummyjson.com';
const REQUEST_TIMEOUT_MS = 10000;
const SESSION_EXPIRES_IN_MINS = 30;

export const DEMO_REGISTRATION_MESSAGE =
  'Your registration was submitted successfully in demo mode. DummyJSON does not permanently save new accounts. To explore OrbitX, please log in using an existing DummyJSON demo account.';

export type AuthApiErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'UNAUTHORIZED'
  | 'NETWORK'
  | 'TIMEOUT'
  | 'API_ERROR';

export class AuthApiError extends Error {
  readonly code: AuthApiErrorCode;

  constructor(message: string, code: AuthApiErrorCode) {
    super(message);
    this.name = 'AuthApiError';
    this.code = code;
  }
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  fetchImpl: typeof fetch = fetch
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetchImpl(url, { ...options, signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new AuthApiError('The request timed out. Please try again.', 'TIMEOUT');
    }
    throw new AuthApiError(
      'Unable to reach the server. Please check your internet connection.',
      'NETWORK'
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

function formatBirthDateForApi(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Authenticates a user by resolving their email to a DummyJSON demo username
 * and verifying credentials against `POST /auth/login`.
 */
export async function loginWithEmail(
  credentials: LoginCredentials,
  fetchImpl: typeof fetch = fetch
): Promise<{ user: AuthUser; tokens: AuthTokens }> {
  let username: string | null;

  try {
    username = await resolveUsernameByEmail(credentials.email, fetchImpl);
  } catch (error) {
    if (error instanceof AmbiguousEmailError) {
      throw new AuthApiError('Invalid email or password.', 'INVALID_CREDENTIALS');
    }
    if (error instanceof EmailLookupNetworkError) {
      throw new AuthApiError(error.message, 'NETWORK');
    }
    throw new AuthApiError('Unable to sign in right now. Please try again.', 'API_ERROR');
  }

  // Do not reveal whether an account exists for the entered email
  if (!username) {
    throw new AuthApiError('Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const response = await fetchWithTimeout(
    `${DUMMYJSON_BASE_URL}/auth/login`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        password: credentials.password,
        expiresInMins: SESSION_EXPIRES_IN_MINS,
      }),
    },
    fetchImpl
  );

  if (response.status === 400 || response.status === 401) {
    throw new AuthApiError('Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  if (!response.ok) {
    throw new AuthApiError('Authentication service returned an error. Please try again.', 'API_ERROR');
  }

  const data = (await response.json()) as Partial<AuthUser & AuthTokens>;

  if (typeof data.id !== 'number' || typeof data.accessToken !== 'string' || !data.accessToken) {
    throw new AuthApiError('Unexpected response from authentication service.', 'API_ERROR');
  }

  const user: AuthUser = {
    id: data.id,
    username: data.username ?? username,
    email: data.email ?? credentials.email.trim(),
    firstName: data.firstName ?? '',
    lastName: data.lastName ?? '',
    gender: data.gender,
    image: data.image,
  };

  const tokens: AuthTokens = {
    accessToken: data.accessToken,
    ...(typeof data.refreshToken === 'string' && data.refreshToken
      ? { refreshToken: data.refreshToken }
      : {}),
  };

  return { user, tokens };
}

/**
 * Submits simulated user registration to DummyJSON `POST /users/add`.
 * Does not send `confirmPassword` and does not create a persistent login account.
 */
export async function registerDemoUser(
  payload: RegisterPayload,
  fetchImpl: typeof fetch = fetch
): Promise<RegisterResult> {
  const response = await fetchWithTimeout(
    `${DUMMYJSON_BASE_URL}/users/add`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: payload.firstName.trim(),
        lastName: payload.lastName.trim(),
        email: payload.email.trim(),
        birthDate: formatBirthDateForApi(payload.dateOfBirth),
        address: {
          address: payload.address.trim(),
        },
        password: payload.password,
      }),
    },
    fetchImpl
  );

  if (!response.ok) {
    throw new AuthApiError('Could not submit registration. Please try again.', 'API_ERROR');
  }

  const data = (await response.json()) as Partial<RegisterResult>;

  if (typeof data.id !== 'number') {
    throw new AuthApiError('Unexpected response from registration service.', 'API_ERROR');
  }

  return {
    id: data.id,
    firstName: data.firstName ?? payload.firstName.trim(),
    lastName: data.lastName ?? payload.lastName.trim(),
    email: data.email ?? payload.email.trim(),
    message: DEMO_REGISTRATION_MESSAGE,
  };
}

/**
 * Validates the current access token and retrieves the authenticated user profile via `GET /auth/me`.
 */
export async function fetchCurrentUser(
  accessToken: string,
  fetchImpl: typeof fetch = fetch
): Promise<AuthUser> {
  const response = await fetchWithTimeout(
    `${DUMMYJSON_BASE_URL}/auth/me`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    fetchImpl
  );

  if (response.status === 401 || response.status === 403) {
    throw new AuthApiError('Your session has expired. Please log in again.', 'UNAUTHORIZED');
  }

  if (!response.ok) {
    throw new AuthApiError('Unable to verify your session.', 'API_ERROR');
  }

  const data = (await response.json()) as Partial<AuthUser>;

  if (typeof data.id !== 'number' || typeof data.username !== 'string') {
    throw new AuthApiError('Unexpected user profile response.', 'API_ERROR');
  }

  return {
    id: data.id,
    username: data.username,
    email: data.email ?? '',
    firstName: data.firstName ?? '',
    lastName: data.lastName ?? '',
    gender: data.gender,
    image: data.image,
  };
}

/**
 * Refreshes an expired access token using DummyJSON `POST /auth/refresh`.
 */
export async function refreshAuthSession(
  refreshToken: string,
  fetchImpl: typeof fetch = fetch
): Promise<AuthTokens> {
  const response = await fetchWithTimeout(
    `${DUMMYJSON_BASE_URL}/auth/refresh`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        refreshToken,
        expiresInMins: SESSION_EXPIRES_IN_MINS,
      }),
    },
    fetchImpl
  );

  if (response.status === 401 || response.status === 403) {
    throw new AuthApiError('Session refresh failed. Please log in again.', 'UNAUTHORIZED');
  }

  if (!response.ok) {
    throw new AuthApiError('Unable to refresh your session.', 'API_ERROR');
  }

  const data = (await response.json()) as Partial<AuthTokens>;

  if (typeof data.accessToken !== 'string' || !data.accessToken) {
    throw new AuthApiError('Invalid token refresh response.', 'API_ERROR');
  }

  return {
    accessToken: data.accessToken,
    ...(typeof data.refreshToken === 'string' && data.refreshToken
      ? { refreshToken: data.refreshToken }
      : {}),
  };
}

