/// <reference types="jest" />
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ArticleDetails } from '@/features/details/types/detailsTypes';
import type { SpaceArticle } from '@/features/home/types/articleTypes';
import {
  ARTICLE_DETAILS_CACHE_KEY,
  HOME_FEED_CACHE_KEY,
  loadArticleCache,
  loadFeedCache,
  saveArticleCache,
  saveFeedCache,
} from '@/features/offline/storage/cacheStorage';
import {
  ARTICLE_CACHE_TTL_MS,
  FEED_CACHE_TTL_MS,
} from '@/features/offline/types/offlineTypes';

const mockStore = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string) => mockStore.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStore.set(key, value);
    }),
    removeItem: jest.fn(async (key: string) => {
      mockStore.delete(key);
    }),
  },
}));

const sampleArticle: SpaceArticle = {
  id: '42001',
  title: 'Europa Clipper Trajectory Update',
  summary: 'NASA completed a key trajectory maneuver on the way to Jupiter.',
  imageUrl: 'https://example.com/europa.jpg',
  articleUrl: 'https://example.com/europa',
  newsSite: 'SpaceNews',
  publishedAt: '2026-12-10T10:00:00Z',
  featured: false,
  source: 'snapi',
};

const sampleDetails: ArticleDetails = {
  id: 'nasa-PIA12345',
  source: 'nasa',
  title: 'Orion Nebula in Infrared',
  summary: 'A massive star-forming region 1,344 light-years away.',
  imageUrl: 'https://example.com/orion.jpg',
  articleUrl: 'https://images.nasa.gov/details/PIA12345',
  sourceName: 'NASA JPL',
  publishedAt: '2026-11-20T00:00:00Z',
  mediaType: 'Image',
  badgeLabel: 'NASA JPL',
};

describe('cacheStorage', () => {
  beforeEach(() => {
    mockStore.clear();
    jest.clearAllMocks();
  });

  it('saves and loads Home Feed cache with 24-hour expiration tracking', async () => {
    const savedAt = 1_700_000_000_000;
    await saveFeedCache([sampleArticle], savedAt);

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      HOME_FEED_CACHE_KEY,
      expect.any(String)
    );

    const fresh = await loadFeedCache(savedAt + 1000);
    expect(fresh).not.toBeNull();
    expect(fresh?.data).toEqual([sampleArticle]);
    expect(fresh?.isExpired).toBe(false);

    const expired = await loadFeedCache(savedAt + FEED_CACHE_TTL_MS + 1);
    expect(expired?.data).toEqual([sampleArticle]);
    expect(expired?.isExpired).toBe(true);
  });

  it('saves and loads Article Details cache with 7-day expiration tracking', async () => {
    const savedAt = 1_700_000_000_000;
    await saveArticleCache(sampleDetails, savedAt);

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      ARTICLE_DETAILS_CACHE_KEY,
      expect.any(String)
    );

    const fresh = await loadArticleCache(sampleDetails.id, savedAt + 1000);
    expect(fresh?.data).toEqual(sampleDetails);
    expect(fresh?.isExpired).toBe(false);

    const expired = await loadArticleCache(
      sampleDetails.id,
      savedAt + ARTICLE_CACHE_TTL_MS + 1
    );
    expect(expired?.data).toEqual(sampleDetails);
    expect(expired?.isExpired).toBe(true);
  });

  it('handles corrupted or missing cache safely without throwing', async () => {
    expect(await loadFeedCache()).toBeNull();
    expect(await loadArticleCache('missing-id')).toBeNull();

    mockStore.set(HOME_FEED_CACHE_KEY, '{corrupted-json');
    mockStore.set(ARTICLE_DETAILS_CACHE_KEY, 'not-an-object');

    expect(await loadFeedCache()).toBeNull();
    expect(await loadArticleCache(sampleDetails.id)).toBeNull();
  });
});

