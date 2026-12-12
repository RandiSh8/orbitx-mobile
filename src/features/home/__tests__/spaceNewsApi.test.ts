/// <reference types="jest" />
import {
  fetchHomeFeedByCategory,
  fetchNasaSpaceMedia,
  fetchSpaceArticles,
  interleaveArticles,
  SpaceNewsApiError,
} from '@/features/home/api/spaceNewsApi';
import { formatPublishedDate } from '@/features/home/utils/dateUtils';

function createMockResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe('fetchSpaceArticles (Spaceflight News API v4)', () => {
  it('maps Spaceflight News API v4 articles and passes search query', async () => {
    const mockFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(
        createMockResponse({
          count: 1,
          next: null,
          previous: null,
          results: [
            {
              id: 42001,
              title: '  Artemis III Lunar Suit Update  ',
              url: 'https://example.com/artemis',
              image_url: 'https://example.com/artemis.jpg',
              news_site: 'SpaceNews',
              summary: '  NASA completed thermal testing for the lunar surface suit.  ',
              published_at: '2026-12-10T10:00:00Z',
              updated_at: '2026-12-10T10:05:00Z',
              featured: true,
            },
          ],
        })
      );

    const articles = await fetchSpaceArticles(
      { limit: 10, search: 'Artemis' },
      mockFetch as unknown as typeof fetch
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const calledUrl = String(mockFetch.mock.calls[0][0]);
    expect(calledUrl).toContain('https://api.spaceflightnewsapi.net/v4/articles/');
    expect(calledUrl).toContain('limit=10');
    expect(calledUrl).toContain('search=Artemis');

    expect(articles).toEqual([
      {
        id: '42001',
        title: 'Artemis III Lunar Suit Update',
        summary: 'NASA completed thermal testing for the lunar surface suit.',
        imageUrl: 'https://example.com/artemis.jpg',
        articleUrl: 'https://example.com/artemis',
        newsSite: 'SpaceNews',
        publishedAt: '2026-12-10T10:00:00Z',
        featured: true,
        source: 'snapi',
      },
    ]);
  });

  it('throws SpaceNewsApiError when API returns an HTTP error', async () => {
    const mockFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(createMockResponse({ detail: 'Server error' }, 503));

    await expect(
      fetchSpaceArticles({}, mockFetch as unknown as typeof fetch)
    ).rejects.toThrow(SpaceNewsApiError);
  });
});

describe('fetchNasaSpaceMedia & fetchHomeFeedByCategory', () => {
  it('fetches only category-related items when a specific category is selected', async () => {
    const mockFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(
        createMockResponse({
          collection: {
            items: [
              {
                href: 'https://images-api.nasa.gov/asset/PIA00001',
                data: [
                  {
                    nasa_id: 'PIA00001',
                    title: 'Andromeda Galaxy',
                    description: 'Closest major spiral galaxy to the Milky Way.',
                    date_created: '2026-11-10T00:00:00Z',
                    center: 'JPL',
                    media_type: 'image',
                  },
                ],
                links: [
                  {
                    href: 'https://images-assets.nasa.gov/image/PIA00001/PIA00001~thumb.jpg',
                    rel: 'preview',
                    render: 'image',
                  },
                ],
              },
            ],
          },
        })
      );

    const results = await fetchHomeFeedByCategory(
      { category: 'galaxies', limit: 5 },
      mockFetch as unknown as typeof fetch
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(String(mockFetch.mock.calls[0][0])).toContain('https://images-api.nasa.gov/search');
    expect(results[0]).toMatchObject({
      id: 'nasa-PIA00001',
      title: 'Andromeda Galaxy',
      newsSite: 'NASA JPL',
      source: 'nasa',
    });
  });

  it('interleaves mixed categories without duplicates', () => {
    const makeItem = (id: string) => ({
      id,
      title: id,
      summary: id,
      imageUrl: '',
      articleUrl: '',
      newsSite: 'NASA',
      publishedAt: '2026-12-11T08:00:00Z',
      featured: false,
      source: 'nasa' as const,
    });

    const mixed = interleaveArticles([
      [makeItem('p1'), makeItem('p2')],
      [makeItem('m1'), makeItem('p1')],
      [makeItem('g1')],
    ]);

    expect(mixed.map((item) => item.id)).toEqual(['p1', 'm1', 'g1', 'p2']);
  });

  it('throws SpaceNewsApiError when NASA Image Library returns invalid payload', async () => {
    const mockFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(createMockResponse({}));

    await expect(
      fetchNasaSpaceMedia({ query: 'saturn' }, mockFetch as unknown as typeof fetch)
    ).rejects.toThrow(SpaceNewsApiError);
  });
});

describe('formatPublishedDate', () => {
  it('formats relative and calendar published dates', () => {
    const now = new Date('2026-12-11T12:00:00Z');
    expect(formatPublishedDate('2026-12-11T10:00:00Z', now)).toBe('2h ago');
    expect(formatPublishedDate('2026-12-01T10:00:00Z', now)).toBe('Dec 1, 2026');
  });
});
