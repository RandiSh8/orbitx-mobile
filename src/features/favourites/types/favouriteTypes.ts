import type { ArticleDetails } from '@/features/details/types/detailsTypes';
import type { SpaceArticle } from '@/features/home/types/articleTypes';

export type FavouriteArticle = SpaceArticle;

export interface FavouritesState {
  items: FavouriteArticle[];
  hydrated: boolean;
}

/** Converts an `ArticleDetails` object into the unified `FavouriteArticle` shape. */
export function articleDetailsToFavourite(details: ArticleDetails): FavouriteArticle {
  return {
    id: details.id,
    title: details.title,
    summary: details.summary,
    imageUrl: details.imageUrl,
    articleUrl: details.articleUrl,
    newsSite: details.sourceName,
    publishedAt: details.publishedAt,
    featured: false,
    source: details.source,
  };
}

