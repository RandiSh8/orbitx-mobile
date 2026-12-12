import type {
  HomeCategoryId,
  NasaImageCollectionResponseDto,
  NasaImageItemDto,
  SpaceArticle,
  SpaceflightArticleDto,
  SpaceflightArticlesResponseDto,
} from '@/features/home/types/articleTypes';

const SPACEFLIGHT_API_BASE_URL = 'https://api.spaceflightnewsapi.net/v4';
const NASA_IMAGES_API_BASE_URL = 'https://images-api.nasa.gov';
const DEFAULT_LIMIT = 20;
const REQUEST_TIMEOUT_MS = 10000;

export type SpaceNewsApiErrorCode = 'NETWORK' | 'TIMEOUT' | 'API_ERROR';

export class SpaceNewsApiError extends Error {
  readonly code: SpaceNewsApiErrorCode;

  constructor(message: string, code: SpaceNewsApiErrorCode) {
    super(message);
    this.name = 'SpaceNewsApiError';
    this.code = code;
  }
}

export interface FetchSpaceArticlesOptions {
  limit?: number;
  search?: string;
  signal?: AbortSignal;
}

export interface FetchNasaMediaOptions {
  query: string;
  limit?: number;
  signal?: AbortSignal;
}

export interface FetchHomeFeedOptions {
  category: HomeCategoryId;
  search?: string;
  limit?: number;
  signal?: AbortSignal;
}

async function fetchJsonWithTimeout<T>(
  url: string,
  externalSignal: AbortSignal | undefined,
  fetchImpl: typeof fetch
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId);
      throw new SpaceNewsApiError('Request cancelled.', 'TIMEOUT');
    }
    externalSignal.addEventListener('abort', onExternalAbort);
  }

  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new SpaceNewsApiError(
        'Unable to load space articles right now. Please try again.',
        'API_ERROR'
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof SpaceNewsApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new SpaceNewsApiError('The request timed out. Please try again.', 'TIMEOUT');
    }
    throw new SpaceNewsApiError(
      'Unable to connect to the space discovery service. Check your internet connection and try again.',
      'NETWORK'
    );
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

function mapDtoToSpaceArticle(dto: SpaceflightArticleDto): SpaceArticle {
  return {
    id: String(dto.id),
    title: dto.title.trim(),
    summary: dto.summary.trim(),
    imageUrl: dto.image_url,
    articleUrl: dto.url,
    newsSite: dto.news_site,
    publishedAt: dto.published_at,
    featured: Boolean(dto.featured),
    source: 'snapi',
  };
}

function stripHtmlTags(text: string): string {
  return text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function mapNasaItemToSpaceArticle(item: NasaImageItemDto): SpaceArticle | null {
  const meta = item.data?.[0];
  const imageLink = item.links?.find((link) => link.render === 'image' || link.href);

  if (!meta?.nasa_id || !meta.title || !imageLink?.href) {
    return null;
  }

  const rawSummary = meta.description ?? meta.description_508 ?? 'Explore this NASA space discovery.';

  return {
    id: `nasa-${meta.nasa_id}`,
    title: meta.title.trim(),
    summary: stripHtmlTags(rawSummary),
    imageUrl: imageLink.href,
    articleUrl: `https://images.nasa.gov/details/${encodeURIComponent(meta.nasa_id)}`,
    newsSite: meta.center ? `NASA ${meta.center}` : 'NASA',
    publishedAt: meta.date_created,
    featured: false,
    source: 'nasa',
  };
}

export function sortArticlesByNewest(articles: SpaceArticle[]): SpaceArticle[] {
  return [...articles].sort((a, b) => {
    const timeA = Date.parse(a.publishedAt);
    const timeB = Date.parse(b.publishedAt);
    const safeA = Number.isNaN(timeA) ? 0 : timeA;
    const safeB = Number.isNaN(timeB) ? 0 : timeB;
    return safeB - safeA;
  });
}

/**
 * Interleaves multiple category arrays in round-robin order while removing duplicates by `id`.
 */
export function interleaveArticles(groups: SpaceArticle[][]): SpaceArticle[] {
  const seen = new Set<string>();
  const mixed: SpaceArticle[] = [];
  const maxLength = groups.reduce((max, group) => Math.max(max, group.length), 0);

  for (let i = 0; i < maxLength; i += 1) {
    for (const group of groups) {
      const item = group[i];
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        mixed.push(item);
      }
    }
  }

  return mixed;
}

/**
 * Fetches live spaceflight news articles from Spaceflight News API v4 (`GET /v4/articles/`).
 */
export async function fetchSpaceArticles(
  options: FetchSpaceArticlesOptions = {},
  fetchImpl: typeof fetch = fetch
): Promise<SpaceArticle[]> {
  const { limit = DEFAULT_LIMIT, search = '', signal } = options;

  const trimmedSearch = search.trim();
  const queryParts = [`limit=${encodeURIComponent(String(limit))}`];
  if (trimmedSearch) {
    queryParts.push(`search=${encodeURIComponent(trimmedSearch)}`);
  }

  const url = `${SPACEFLIGHT_API_BASE_URL}/articles/?${queryParts.join('&')}`;
  const data = await fetchJsonWithTimeout<Partial<SpaceflightArticlesResponseDto>>(
    url,
    signal,
    fetchImpl
  );

  if (!Array.isArray(data.results)) {
    throw new SpaceNewsApiError('Received an unexpected response from the news feed.', 'API_ERROR');
  }

  return data.results
    .filter(
      (item): item is SpaceflightArticleDto =>
        typeof item?.id === 'number' && typeof item?.title === 'string'
    )
    .map(mapDtoToSpaceArticle);
}

/**
 * Fetches space photography and discovery items from the keyless NASA Image Library API.
 */
export async function fetchNasaSpaceMedia(
  options: FetchNasaMediaOptions,
  fetchImpl: typeof fetch = fetch
): Promise<SpaceArticle[]> {
  const { query, limit = DEFAULT_LIMIT, signal } = options;
  const url =
    `${NASA_IMAGES_API_BASE_URL}/search` +
    `?q=${encodeURIComponent(query)}` +
    `&media_type=image` +
    `&year_start=2024` +
    `&page_size=${encodeURIComponent(String(limit))}`;
  const data = await fetchJsonWithTimeout<NasaImageCollectionResponseDto>(url, signal, fetchImpl);
  const items = data.collection?.items;

  if (!Array.isArray(items)) {
    throw new SpaceNewsApiError(
      'Received an unexpected response from NASA Image Library.',
      'API_ERROR'
    );
  }

  return items
    .map((item) => mapNasaItemToSpaceArticle(item))
    .filter((article): article is SpaceArticle => article !== null);
}

/**
 * Fetches live space articles tailored to the active OrbitX category or search query:
 * - 'all' (default) -> Interleaved mix of Planets, Missions, Galaxies, and Discoveries
 * - 'planets'       -> NASA Image Library planetary photography & articles
 * - 'galaxies'      -> NASA Image Library galaxies & nebulae
 * - 'missions'      -> Spaceflight News API v4 mission articles
 * - 'discover'      -> NASA Image Library deep-space discoveries
 */
export async function fetchHomeFeedByCategory(
  options: FetchHomeFeedOptions,
  fetchImpl: typeof fetch = fetch
): Promise<SpaceArticle[]> {
  const { category, search = '', limit = DEFAULT_LIMIT, signal } = options;
  const trimmedSearch = search.trim();

  if (trimmedSearch) {
    const [snapiRes, nasaRes] = await Promise.allSettled([
      fetchSpaceArticles({ limit: 10, search: trimmedSearch, signal }, fetchImpl),
      fetchNasaSpaceMedia({ query: trimmedSearch, limit: 10, signal }, fetchImpl),
    ]);

    const snapiItems = snapiRes.status === 'fulfilled' ? snapiRes.value : [];
    const nasaItems = nasaRes.status === 'fulfilled' ? nasaRes.value : [];

    if (snapiItems.length === 0 && nasaItems.length === 0) {
      if (snapiRes.status === 'rejected' && nasaRes.status === 'rejected') {
        throw snapiRes.reason;
      }
      return [];
    }

    return sortArticlesByNewest(interleaveArticles([snapiItems, nasaItems]));
  }

  switch (category) {
    case 'planets':
      return sortArticlesByNewest(
        await fetchNasaSpaceMedia({ query: 'planet', limit, signal }, fetchImpl)
      );
    case 'galaxies':
      return sortArticlesByNewest(
        await fetchNasaSpaceMedia({ query: 'galaxy', limit, signal }, fetchImpl)
      );
    case 'discover':
      return sortArticlesByNewest(
        await fetchNasaSpaceMedia({ query: 'nebula', limit, signal }, fetchImpl)
      );
    case 'missions':
      return sortArticlesByNewest(await fetchSpaceArticles({ limit, signal }, fetchImpl));
    case 'all':
    default: {
      const perBucket = 6;
      const results = await Promise.allSettled([
        fetchSpaceArticles({ limit: perBucket, signal }, fetchImpl),
        fetchNasaSpaceMedia({ query: 'planet', limit: perBucket, signal }, fetchImpl),
        fetchNasaSpaceMedia({ query: 'galaxy', limit: perBucket, signal }, fetchImpl),
        fetchNasaSpaceMedia({ query: 'nebula', limit: perBucket, signal }, fetchImpl),
      ]);

      const groups = results.map((res) => (res.status === 'fulfilled' ? res.value : []));
      const mixed = sortArticlesByNewest(interleaveArticles(groups));

      if (mixed.length === 0) {
        const firstRejected = results.find(
          (res): res is PromiseRejectedResult => res.status === 'rejected'
        );
        if (firstRejected) {
          throw firstRejected.reason;
        }
      }

      return mixed;
    }
  }
}
