import type { DummyJsonUserSummary } from '@/features/auth/types/authTypes';

const DUMMYJSON_BASE_URL = 'https://dummyjson.com';
const PAGE_LIMIT = 100;
const MAX_PAGES = 20;
const REQUEST_TIMEOUT_MS = 10000;

export class AmbiguousEmailError extends Error {
  constructor() {
    super('Multiple accounts matched this email address.');
    this.name = 'AmbiguousEmailError';
  }
}

export class EmailLookupNetworkError extends Error {
  constructor(message = 'Unable to connect to the authentication service. Please check your internet connection.') {
    super(message);
    this.name = 'EmailLookupNetworkError';
  }
}

interface UsersResponse {
  users?: DummyJsonUserSummary[];
  total?: number;
  skip?: number;
  limit?: number;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function fetchJsonWithTimeout(
  url: string,
  fetchImpl: typeof fetch
): Promise<UsersResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new EmailLookupNetworkError('Authentication service is temporarily unavailable. Please try again.');
    }

    return (await response.json()) as UsersResponse;
  } catch (error) {
    if (error instanceof EmailLookupNetworkError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new EmailLookupNetworkError('Request timed out. Please try again.');
    }
    throw new EmailLookupNetworkError();
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Demo-only adapter that resolves an email address to an existing DummyJSON username.
 *
 * 1. Performs a targeted lookup via `/users/filter?key=email&value=...`.
 * 2. Falls back to a controlled paginated scan over `/users` for case-insensitive matching.
 * 3. Rejects ambiguous/duplicate email matches safely and never fabricates usernames.
 */
export async function resolveUsernameByEmail(
  email: string,
  fetchImpl: typeof fetch = fetch
): Promise<string | null> {
  const normalized = normalizeEmail(email);
  if (!normalized) {
    return null;
  }

  // Targeted lookup first
  const filterUrl =
    `${DUMMYJSON_BASE_URL}/users/filter?key=email&value=${encodeURIComponent(normalized)}` +
    `&select=id,email,username`;

  const filterData = await fetchJsonWithTimeout(filterUrl, fetchImpl);
  const directMatches = (filterData.users ?? []).filter(
    (user) => typeof user.email === 'string' && normalizeEmail(user.email) === normalized
  );

  if (directMatches.length === 1 && directMatches[0].username) {
    return directMatches[0].username;
  }
  if (directMatches.length > 1) {
    throw new AmbiguousEmailError();
  }

  // Controlled paginated fallback to handle case differences across the dataset
  const matches: DummyJsonUserSummary[] = [];
  let skip = 0;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const pageUrl =
      `${DUMMYJSON_BASE_URL}/users?limit=${PAGE_LIMIT}&skip=${skip}&select=id,email,username`;
    const pageData = await fetchJsonWithTimeout(pageUrl, fetchImpl);
    const users = pageData.users ?? [];

    for (const user of users) {
      if (typeof user.email === 'string' && normalizeEmail(user.email) === normalized) {
        matches.push(user);
      }
    }

    if (matches.length > 1) {
      throw new AmbiguousEmailError();
    }

    skip += users.length;
    const total = typeof pageData.total === 'number' ? pageData.total : skip;
    if (users.length === 0 || skip >= total) {
      break;
    }
  }

  if (matches.length === 1 && matches[0].username) {
    return matches[0].username;
  }

  return null;
}

