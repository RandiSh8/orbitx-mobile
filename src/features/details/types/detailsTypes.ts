import type { ArticleSource } from '@/features/home/types/articleTypes';

export interface SpaceflightAuthorDto {
  name: string;
}

export interface SpaceflightArticleDetailDto {
  id: number;
  title: string;
  url: string;
  image_url: string;
  news_site: string;
  summary: string;
  published_at: string;
  updated_at?: string;
  featured?: boolean;
  authors?: SpaceflightAuthorDto[];
}

export interface NasaDetailDataDto {
  nasa_id: string;
  title: string;
  description?: string;
  description_508?: string;
  date_created: string;
  center?: string;
  media_type?: string;
  photographer?: string;
  secondary_creator?: string;
  keywords?: string[];
}

export interface NasaDetailLinkDto {
  href: string;
  rel?: string;
  render?: string;
}

export interface NasaDetailItemDto {
  href: string;
  data?: NasaDetailDataDto[];
  links?: NasaDetailLinkDto[];
}

export interface NasaDetailSearchResponseDto {
  collection?: {
    items?: NasaDetailItemDto[];
  };
}

/** Unified details model supporting both Spaceflight News API v4 and NASA Image Library items. */
export interface ArticleDetails {
  id: string;
  source: ArticleSource;
  title: string;
  summary: string;
  imageUrl: string;
  articleUrl: string;
  sourceName: string;
  publishedAt: string;
  author?: string;
  mediaType: string;
  badgeLabel: string;
  keywords?: string[];
}

