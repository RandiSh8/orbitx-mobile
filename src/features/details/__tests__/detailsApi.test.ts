/// <reference types="jest" />
import { DetailsApiError, fetchArticleDetails } from '@/features/details/api/detailsApi';
import { formatDetailsDate } from '@/features/details/utils/formatDetailsDate';

function createMockResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe('fetchArticleDetails', () => {
  it('fetches and maps a Spaceflight News API v4 article by numeric id', async () => {
    const mockFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(
        createMockResponse({
          id: 42001,
          title: '  Europa Clipper Trajectory Update  ',
          url: 'https://spacenews.com/europa-clipper',
          image_url: 'https://spacenews.com/europa.jpg',
          news_site: 'SpaceNews',
          summary: '  NASA completed a key trajectory maneuver on the way to Jupiter.  ',
          published_at: '2026-12-10T10:00:00Z',
          authors: [{ name: 'Jeff Foust' }],
        })
      );

    const details = await fetchArticleDetails(
      '42001',
      undefined,
      mockFetch as unknown as typeof fetch
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(String(mockFetch.mock.calls[0][0])).toBe(
      'https://api.spaceflightnewsapi.net/v4/articles/42001/'
    );
    expect(details).toEqual({
      id: '42001',
      source: 'snapi',
      title: 'Europa Clipper Trajectory Update',
      summary: 'NASA completed a key trajectory maneuver on the way to Jupiter.',
      imageUrl: 'https://spacenews.com/europa.jpg',
      articleUrl: 'https://spacenews.com/europa-clipper',
      sourceName: 'SpaceNews',
      publishedAt: '2026-12-10T10:00:00Z',
      author: 'Jeff Foust',
      mediaType: 'Article',
      badgeLabel: 'SpaceNews',
    });
  });

  it('fetches and maps a NASA Image Library item by nasa- prefixed id', async () => {
    const mockFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(
        createMockResponse({
          collection: {
            items: [
              {
                href: 'https://images-api.nasa.gov/asset/PIA12345',
                data: [
                  {
                    nasa_id: 'PIA12345',
                    title: '  Orion Nebula in Infrared  ',
                    description: '<p>A massive star-forming region <b>1,344 light-years</b> away.</p>',
                    date_created: '2026-11-20T00:00:00Z',
                    center: 'JPL',
                    media_type: 'image',
                    keywords: ['Orion', 'Nebula', 'JWST'],
                  },
                ],
                links: [
                  {
                    href: 'https://images-assets.nasa.gov/image/PIA12345/PIA12345~thumb.jpg',
                    rel: 'preview',
                    render: 'image',
                  },
                ],
              },
            ],
          },
        })
      );

    const details = await fetchArticleDetails(
      'nasa-PIA12345',
      undefined,
      mockFetch as unknown as typeof fetch
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(String(mockFetch.mock.calls[0][0])).toBe(
      'https://images-api.nasa.gov/search?nasa_id=PIA12345'
    );
    expect(details).toEqual({
      id: 'nasa-PIA12345',
      source: 'nasa',
      title: 'Orion Nebula in Infrared',
      summary: 'A massive star-forming region 1,344 light-years away.',
      imageUrl: 'https://images-assets.nasa.gov/image/PIA12345/PIA12345~thumb.jpg',
      articleUrl: 'https://images.nasa.gov/details/PIA12345',
      sourceName: 'NASA JPL',
      publishedAt: '2026-11-20T00:00:00Z',
      author: undefined,
      mediaType: 'Image',
      badgeLabel: 'NASA JPL',
      keywords: ['Orion', 'Nebula', 'JWST'],
    });
  });

  it('handles 404 not found and server failures cleanly', async () => {
    const notFoundFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(createMockResponse({ detail: 'Not found' }, 404));

    await expect(
      fetchArticleDetails('999999', undefined, notFoundFetch as unknown as typeof fetch)
    ).rejects.toThrow(new DetailsApiError('This space story could not be found.', 'NOT_FOUND'));

    const serverErrorFetch = jest
      .fn<Promise<Response>, [RequestInfo | URL, RequestInit?]>()
      .mockResolvedValueOnce(createMockResponse({ detail: 'Server error' }, 503));

    await expect(
      fetchArticleDetails('42001', undefined, serverErrorFetch as unknown as typeof fetch)
    ).rejects.toThrow(DetailsApiError);
  });
});

describe('formatDetailsDate', () => {
  it('formats relative hours and full calendar dates', () => {
    const now = new Date('2026-12-11T15:00:00Z');
    expect(formatDetailsDate('2026-12-11T13:00:00Z', now)).toBe('2 hours ago');
    expect(formatDetailsDate('2026-12-10T10:00:00Z', now)).toBe('December 10, 2026');
  });
});

