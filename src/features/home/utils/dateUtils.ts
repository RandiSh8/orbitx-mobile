import type { SpaceArticle } from '@/features/home/types/articleTypes';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function getTimeGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function formatPublishedDate(isoDate: string, now: Date = new Date()): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  const diffMs = now.getTime() - parsed.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);

  if (diffMs >= 0 && diffMins < 60) {
    return diffMins <= 1 ? 'Just now' : `${diffMins}m ago`;
  }
  if (diffMs >= 0 && diffHours < 24) {
    return `${diffHours}h ago`;
  }

  const month = MONTHS[parsed.getMonth()];
  const day = parsed.getDate();
  const year = parsed.getFullYear();
  return `${month} ${day}, ${year}`;
}

/**
 * Selects one featured article (preferring `featured: true`, falling back to the first item)
 * and returns the remaining articles for the Latest Articles list without duplication.
 */
export function splitFeaturedArticle(articles: SpaceArticle[]): {
  featured: SpaceArticle | null;
  latest: SpaceArticle[];
} {
  if (articles.length === 0) {
    return { featured: null, latest: [] };
  }

  const featuredIndex = articles.findIndex((item) => item.featured);
  const targetIndex = featuredIndex >= 0 ? featuredIndex : 0;
  const featured = articles[targetIndex];
  const latest = articles.filter((_, index) => index !== targetIndex);

  return { featured, latest };
}

