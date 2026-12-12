/// <reference types="jest" />
import {
  addFavourite,
  clearFavourites,
  favouritesReducer,
  initialFavouritesState,
  removeFavourite,
  setFavourites,
  toggleFavourite,
} from '@/features/favourites/store/favouritesSlice';
import type { FavouriteArticle } from '@/features/favourites/types/favouriteTypes';

jest.mock('@/features/favourites/utils/favouritesStorage', () => ({
  loadFavourites: jest.fn().mockResolvedValue([]),
  saveFavourites: jest.fn().mockResolvedValue(undefined),
  clearStoredFavourites: jest.fn().mockResolvedValue(undefined),
}));

const sampleArticleA: FavouriteArticle = {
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

const sampleArticleB: FavouriteArticle = {
  id: 'nasa-PIA12345',
  title: 'Orion Nebula in Infrared',
  summary: 'A massive star-forming region 1,344 light-years away.',
  imageUrl: 'https://example.com/orion.jpg',
  articleUrl: 'https://images.nasa.gov/details/PIA12345',
  newsSite: 'NASA JPL',
  publishedAt: '2026-11-20T00:00:00Z',
  featured: false,
  source: 'nasa',
};

describe('favouritesSlice', () => {
  it('starts with an empty items array and hydrated = false', () => {
    const state = favouritesReducer(undefined, { type: 'unknown' });
    expect(state).toEqual(initialFavouritesState);
    expect(state.items).toEqual([]);
    expect(state.hydrated).toBe(false);
  });

  it('addFavourite adds an article correctly', () => {
    const state = favouritesReducer(initialFavouritesState, addFavourite(sampleArticleA));
    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toEqual(sampleArticleA);
  });

  it('addFavourite prevents duplicate entries for the same article id', () => {
    const afterFirst = favouritesReducer(initialFavouritesState, addFavourite(sampleArticleA));
    const afterDuplicate = favouritesReducer(afterFirst, addFavourite(sampleArticleA));

    expect(afterDuplicate.items).toHaveLength(1);
    expect(afterDuplicate.items[0].id).toBe(sampleArticleA.id);
  });

  it('removeFavourite removes an article by id', () => {
    const populated = {
      items: [sampleArticleA, sampleArticleB],
      hydrated: true,
    };
    const next = favouritesReducer(populated, removeFavourite(sampleArticleA.id));

    expect(next.items).toHaveLength(1);
    expect(next.items[0].id).toBe(sampleArticleB.id);
  });

  it('toggleFavourite adds on first call and removes on second call', () => {
    const added = favouritesReducer(initialFavouritesState, toggleFavourite(sampleArticleA));
    expect(added.items).toHaveLength(1);
    expect(added.items[0].id).toBe(sampleArticleA.id);

    const removed = favouritesReducer(added, toggleFavourite(sampleArticleA));
    expect(removed.items).toHaveLength(0);
  });

  it('setFavourites restores saved items and marks hydrated true', () => {
    const restored = favouritesReducer(
      initialFavouritesState,
      setFavourites([sampleArticleA, sampleArticleB])
    );

    expect(restored.items).toEqual([sampleArticleA, sampleArticleB]);
    expect(restored.hydrated).toBe(true);
  });

  it('clearFavourites empties all saved items', () => {
    const populated = {
      items: [sampleArticleA, sampleArticleB],
      hydrated: true,
    };
    const cleared = favouritesReducer(populated, clearFavourites());

    expect(cleared.items).toEqual([]);
  });
});

