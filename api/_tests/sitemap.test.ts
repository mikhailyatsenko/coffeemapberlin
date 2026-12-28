import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import sitemapFunction from '../sitemap.js';

vi.mock('../../src/shared/constants/collections.js', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  PUBLISHED_COLLECTIONS: [
    { ortsteil: 'neukoelln', theme: 'work' },
    { ortsteil: 'neukoelln', theme: 'dog-friendly' },
  ],
}));

const STRAPI = 'https://cms.3welle.com/graphql';
/** Strapi never gives more than this at once, whatever it is asked for. */
const STRAPI_PAGE_SIZE = 10;

type Source = () => Promise<Response>;

const fetchMock = vi.fn<typeof fetch>();

const places = (count: number, neighborhood: string | null, idPrefix = neighborhood ?? 'none') =>
  Array.from({ length: count }, (_, index) => ({ id: `${idPrefix}-${index}`, properties: { neighborhood } }));

const strapiPage = (slugs: string[], body: string) => {
  const { start = 0, limit = STRAPI_PAGE_SIZE } = (
    JSON.parse(body) as { variables: { start?: number; limit?: number } }
  ).variables;
  const articles = slugs.slice(start, start + Math.min(limit, STRAPI_PAGE_SIZE)).map((slug) => ({ slug }));
  return Response.json({ data: { articles } });
};

/** What the API and Strapi hold; `api` and `strapi` answer instead of them. */
const sourcesHave = (data: {
  places?: ReturnType<typeof places>;
  collections?: unknown;
  articles?: string[];
  api?: Source;
  strapi?: Source;
}) => {
  const allPlaces = data.places ?? places(1, null);
  fetchMock.mockImplementation(async (url, init) => {
    if (url === STRAPI) return (await data.strapi?.()) ?? strapiPage(data.articles ?? [], init?.body as string);
    return (
      (await data.api?.()) ??
      Response.json({
        data: {
          filteredPlaces: { total: allPlaces.length, places: allPlaces },
          collections: data.collections === undefined ? [] : data.collections,
        },
      })
    );
  });
};

const open = async (headers?: HeadersInit) => {
  const response = await sitemapFunction.fetch(new Request('https://preview.example/sitemap.xml', { headers }));
  return { response, xml: await response.text() };
};

const addressesOf = (xml: string) => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, address]) => address);

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe('the sitemap', () => {
  it('lists the public pages, Articles, Neighborhoods and Places, and nothing but their addresses', async () => {
    sourcesHave({ places: places(8, 'Mitte', 'p'), articles: ['arabica-or-robusta'] });

    const { response, xml } = await open();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/xml; charset=utf-8');
    expect(xml).toMatch(
      /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/,
    );
    expect(xml.trimEnd()).toMatch(/<\/urlset>$/);
    expect(addressesOf(xml)).toEqual([
      'https://3welle.com',
      'https://3welle.com/about',
      'https://3welle.com/contacts',
      'https://3welle.com/journal',
      'https://3welle.com/journal/arabica-or-robusta',
      'https://3welle.com/neighborhood/mitte',
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((index) => `https://3welle.com/place/p-${index}`),
    ]);
    expect(xml).not.toMatch(/priority|changefreq|lastmod/);
  });

  it('leaves out a Neighborhood with 7 Places, but not its Places, and lists one with 8', async () => {
    sourcesHave({ places: [...places(7, 'Seven'), ...places(8, 'Eight'), ...places(9, null)] });

    const addresses = addressesOf((await open()).xml);

    expect(addresses.filter((address) => address.includes('/neighborhood/'))).toEqual([
      'https://3welle.com/neighborhood/eight',
    ]);
    expect(addresses.filter((address) => address.includes('/place/'))).toHaveLength(24);
  });

  it('lists a published Collection with 8 Places, but not one with 7 or an unpublished one', async () => {
    const total = (ortsteil: string, theme: string, count: number) => ({
      ortsteil: { id: ortsteil },
      theme,
      total: count,
    });
    sourcesHave({
      collections: [
        total('neukoelln', 'work', 8),
        total('neukoelln', 'dogFriendly', 7),
        total('neukoelln', 'outdoorSeating', 26),
      ],
    });

    const addresses = addressesOf((await open()).xml);

    expect(addresses.filter((address) => address.includes('/cafes/'))).toEqual([
      'https://3welle.com/cafes/neukoelln/work',
    ]);
  });

  it('lists every Article when Strapi gives them in several pages', async () => {
    const slugs = Array.from({ length: 23 }, (_, index) => `article-${index}`);
    sourcesHave({ articles: slugs });

    const addresses = addressesOf((await open()).xml);

    expect(addresses.filter((address) => address.includes('/journal/'))).toEqual(
      slugs.map((slug) => `https://3welle.com/journal/${slug}`),
    );
  });

  it('stays valid XML with special characters', async () => {
    sourcesHave({ places: places(8, `Köpenick & <b>'s "Q"`, `<&'">`), articles: [`q&a-<b>-"it's"`] });

    const { xml } = await open();

    // On invalid XML the document is a <parsererror>, without the addresses.
    const document = new DOMParser().parseFromString(xml, 'application/xml');
    const locations = [...document.getElementsByTagName('loc')].map(({ textContent }) => textContent);
    expect(locations).toContain(`https://3welle.com/journal/q%26a-%3Cb%3E-%22it's%22`);
    expect(locations).toContain(`https://3welle.com/neighborhood/k%C3%B6penick%20%26%20%3Cb%3E's%20%22q%22`);
    expect(locations).toContain(`https://3welle.com/place/<&'">-0`);
    expect(locations).toHaveLength(4 + 1 + 1 + 8);
  });

  it('is kept by the CDN for an hour and refreshed in the background, like the pages', async () => {
    sourcesHave({});

    const { response } = await open();

    expect(response.headers.get('vercel-cdn-cache-control')).toBe('max-age=3600, stale-while-revalidate=86400');
    expect(response.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate');
  });

  it("asks both sources without anyone's identity", async () => {
    sourcesHave({});

    await open({ cookie: 'token=secret', authorization: 'Bearer secret', 'x-guest-id': 'guest' });

    expect(new Set(fetchMock.mock.calls.map(([url]) => url))).toEqual(
      new Set(['https://api.3welle.com/coffee', STRAPI]),
    );
    fetchMock.mock.calls.forEach(([, init]) => {
      expect([...new Headers(init?.headers).keys()]).toEqual(['content-type']);
    });
  });
});

describe('no answer from a source', () => {
  const failure: Source = async () => Response.json({ data: null, errors: [{ message: 'Failed' }] });
  const unreachable: Source = async () => await Promise.reject(new TypeError('fetch failed'));

  it.each<[string, Parameters<typeof sourcesHave>[0]]>([
    ['the API reports an error', { api: failure }],
    ['the API cannot be reached', { api: unreachable }],
    ['the API has no Places at all', { places: [] }],
    ['the API does not say how many Places the Collections have', { collections: null }],
    ['Strapi reports an error', { strapi: failure }],
    ['Strapi cannot be reached', { strapi: unreachable }],
  ])('answers 503, uncached, when %s', async (_, sources) => {
    sourcesHave(sources);

    const { response, xml } = await open();

    expect(response.status).toBe(503);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.has('vercel-cdn-cache-control')).toBe(false);
    expect(xml).not.toContain('<urlset');
  });

  it.each(['api', 'strapi'])('answers 503 after 10 seconds of silence from: %s', async (source) => {
    vi.useFakeTimers();
    sourcesHave({});
    const answer = fetchMock.getMockImplementation();
    fetchMock.mockImplementation(async (url, init) => {
      if (answer && (url === STRAPI) !== (source === 'strapi')) return await answer(url, init);
      return await new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new Error('aborted'));
        });
      });
    });
    let answered = false;

    const sitemap = open().finally(() => {
      answered = true;
    });
    await vi.advanceTimersByTimeAsync(9900);
    expect(answered).toBe(false);
    await vi.advanceTimersByTimeAsync(200);

    expect((await sitemap).response.status).toBe(503);
  });

  it('answers 503 rather than a part of the Articles when a later page fails', async () => {
    let asked = 0;
    sourcesHave({
      strapi: async () => {
        asked += 1;
        return asked === 1 ? Response.json({ data: { articles: [{ slug: 'first' }] } }) : await failure();
      },
    });

    expect((await open()).response.status).toBe(503);
  });
});
