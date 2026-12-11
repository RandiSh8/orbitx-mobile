export type ArticleSource = 'snapi' | 'nasa';

export type HomeCategoryId = 'all' | 'planets' | 'galaxies' | 'missions' | 'discover';

export interface ArticleLaunchRef {
  launch_id: string;
  provider: string;
}

export interface ArticleEventRef {
  event_id: number;
  provider: string;
}

/** Raw article object returned by Spaceflight News API v4 (`GET /v4/articles/`). */
export interface SpaceflightArticleDto {
  id: number;
  title: string;
  url: string;
  image_url: string;
  news_site: string;
  summary: string;
  published_at: string;
  updated_at: string;
  featured: boolean;
  launches?: ArticleLaunchRef[];
  events?: ArticleEventRef[];
}

/** Raw paginated response returned by Spaceflight News API v4. */
export interface SpaceflightArticlesResponseDto {
  count: number;
  next: string | null;
  previous: string | null;
  results: SpaceflightArticleDto[];
}

/** Raw metadata entry returned by NASA Image and Video Library (`GET /search`). */
export interface NasaImageDataDto {
  nasa_id: string;
  title: string;
  description?: string;
  description_508?: string;
  date_created: string;
  center?: string;
  media_type: string;
}

export interface NasaImageLinkDto {
  href: string;
  rel?: string;
  render?: string;
}

export interface NasaImageItemDto {
  href: string;
  data?: NasaImageDataDto[];
  links?: NasaImageLinkDto[];
}

export interface NasaImageCollectionResponseDto {
  collection?: {
    items?: NasaImageItemDto[];
  };
}

/** Normalized domain model used across OrbitX Home UI components. */
export interface SpaceArticle {
  id: string;
  title: string;
  summary: string;
  imageUrl: string;
  articleUrl: string;
  newsSite: string;
  publishedAt: string;
  featured: boolean;
  source: ArticleSource;
}
