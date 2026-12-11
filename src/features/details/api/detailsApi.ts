import type {
  ArticleDetails,
  NasaDetailSearchResponseDto,
  SpaceflightArticleDetailDto,
} from '@/features/details/types/detailsTypes';

const SPACEFLIGHT_API_BASE_URL = 'https://api.spaceflightnewsapi.net/v4';
const NASA_IMAGES_API_BASE_URL = 'https://images-api.nasa.gov';
const NASA_ID_PREFIX = 'nasa-';
const REQUEST_TIMEOUT_MS = 10000;

export type DetailsApiErrorCode = 'NOT_FOUND' | 'NETWORK' | 'TIMEOUT' | 'API_ERROR';

export class DetailsApiError extends Error {
  readonly code: DetailsApiErrorCode;

  constructor(message: string, code: DetailsApiErrorCode) {
    super(message);
    this.name = 'DetailsApiError';
    this.code = code;
  }
}

function stripHtmlTags(text: string): string {
  return text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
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
      throw new DetailsApiError('Request cancelled.', 'TIMEOUT');
    }
    externalSignal.addEventListener('abort', onExternalAbort);
  }

  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (response.status === 404) {
      throw new DetailsApiError('This space story could not be found.', 'NOT_FOUND');
    }

    if (!response.ok) {
      throw new DetailsApiError(
        'Unable to load this space story right now. Please try again.',
        'API_ERROR'
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof DetailsApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new DetailsApiError('The request timed out. Please try again.', 'TIMEOUT');
    }
    throw new DetailsApiError(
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

function mapSpaceflightDetail(dto: SpaceflightArticleDetailDto): ArticleDetails {
  const primaryAuthor = dto.authors?.find((a) => Boolean(a?.name?.trim()))?.name?.trim();

  return {
    id: String(dto.id),
    source: 'snapi',
    title: dto.title.trim(),
    summary: dto.summary.trim() || 'No summary available for this spaceflight article.',
    imageUrl: dto.image_url ?? '',
    articleUrl: dto.url ?? '',
    sourceName: dto.news_site?.trim() || 'Spaceflight News',
    publishedAt: dto.published_at ?? '',
    author: primaryAuthor,
    mediaType: 'Article',
    badgeLabel: dto.news_site?.trim() || 'Space News',
  };
}

function mapNasaDetail(rawId: string, response: NasaDetailSearchResponseDto): ArticleDetails {
  const item = response.collection?.items?.[0];
  const meta = item?.data?.[0];

  if (!meta?.nasa_id || !meta.title) {
    throw new DetailsApiError('This NASA discovery could not be found.', 'NOT_FOUND');
  }

  const imageLink = item?.links?.find((link) => link.render === 'image' || Boolean(link.href));
  const rawDescription =
    meta.description ?? meta.description_508 ?? 'No description available for this NASA item.';
  const centerLabel = meta.center?.trim() ? `NASA ${meta.center.trim()}` : 'NASA';
  const author = meta.photographer?.trim() || meta.secondary_creator?.trim() || undefined;
  const mediaLabel = meta.media_type
    ? meta.media_type.charAt(0).toUpperCase() + meta.media_type.slice(1)
    : 'Image';

  return {
    id: rawId,
    source: 'nasa',
    title: meta.title.trim(),
    summary: stripHtmlTags(rawDescription),
    imageUrl: imageLink?.href ?? '',
    articleUrl: `https://images.nasa.gov/details/${encodeURIComponent(meta.nasa_id)}`,
    sourceName: centerLabel,
    publishedAt: meta.date_created ?? '',
    author,
    mediaType: mediaLabel,
    badgeLabel: centerLabel,
    keywords: meta.keywords?.filter((k) => Boolean(k?.trim())).slice(0, 6),
  };
}

/**
 * Fetches full details for an OrbitX item by dynamic route ID:
 * - IDs prefixed with `nasa-` query the NASA Image & Video Library (`GET /search?nasa_id=...`)
 * - Numeric IDs query Spaceflight News API v4 (`GET /v4/articles/{id}/`)
 */
export async function fetchArticleDetails(
  id: string,
  signal?: AbortSignal,
  fetchImpl: typeof fetch = fetch
): Promise<ArticleDetails> {
  const trimmedId = id.trim();
  if (!trimmedId) {
    throw new DetailsApiError('Invalid article identifier.', 'NOT_FOUND');
  }

  if (trimmedId.startsWith(NASA_ID_PREFIX)) {
    const nasaId = trimmedId.slice(NASA_ID_PREFIX.length).trim();
    if (!nasaId) {
      throw new DetailsApiError('Invalid NASA item identifier.', 'NOT_FOUND');
    }

    const url = `${NASA_IMAGES_API_BASE_URL}/search?nasa_id=${encodeURIComponent(nasaId)}`;
    const data = await fetchJsonWithTimeout<NasaDetailSearchResponseDto>(url, signal, fetchImpl);
    return mapNasaDetail(trimmedId, data);
  }

  const url = `${SPACEFLIGHT_API_BASE_URL}/articles/${encodeURIComponent(trimmedId)}/`;
  const data = await fetchJsonWithTimeout<Partial<SpaceflightArticleDetailDto>>(
    url,
    signal,
    fetchImpl
  );

  if (typeof data.id !== 'number' || typeof data.title !== 'string') {
    throw new DetailsApiError('Received an unexpected article response.', 'API_ERROR');
  }

  return mapSpaceflightDetail(data as SpaceflightArticleDetailDto);
}

