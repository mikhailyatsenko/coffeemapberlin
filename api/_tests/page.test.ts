// @vitest-environment node
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PUBLISHED_COLLECTIONS } from '../../src/shared/constants/collections.js';
import { AppRoutes, RoutePaths } from '../../src/shared/constants/routes.js';
import { PLAIN_PAGES } from '../_lib/pages.js';
import pageFunction from '../page.js';

// Only a build makes dist/index.html, so the source index.html stands in for it.
const { INDEX_HTML } = vi.hoisted(() => ({ INDEX_HTML: { text: '' } }));
vi.mock('node:fs/promises', () => ({ readFile: async () => INDEX_HTML.text }));
vi.mock('../../src/shared/constants/collections.js', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  PUBLISHED_COLLECTIONS: [
    { ortsteil: 'kreuzberg', theme: 'work' },
    { ortsteil: 'kreuzberg', theme: 'breakfast-brunch' },
    { ortsteil: 'kreuzberg', theme: 'dog-friendly' },
    { ortsteil: 'friedrichshain', theme: 'work' },
    { ortsteil: 'neukoelln', theme: 'work' },
  ],
}));
const SOURCE_HTML = readFileSync('index.html', 'utf8');

const PLACE_ID = '6b2d32a39bdf7b6e30163f55';

const EVERY_DAY = ['Tuesday', 'Monday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const properties = {
  name: 'Kaffee Kirsche',
  description: 'Roastery with a quiet yard.',
  address: 'Adalbertstraße 23, 10997',
  images: ['/places-main-img/6b2d/main.jpg', '/places-main-img/6b2d/place_img_2.jpg'],
  averageRating: 4.6,
  ratingCount: 12,
  neighborhood: 'Tempelhof-Schöneberg',
  phone: '+49 30 12345678',
  website: 'https://kaffeekirsche.test/',
  businessStatus: 'OPERATIONAL',
  openingHours: EVERY_DAY.map((day) => ({ day, hours: day === 'Saturday' ? '9 AM to 6 PM' : '8 AM to 5 PM' })),
  features: [
    { id: 'wifi', label: 'Wi-Fi' },
    { id: 'lunch', label: 'Lunch' },
    { id: 'vegan', label: 'Vegan options' },
    { id: 'restroom', label: 'Restroom' },
  ],
};

/** Longitude first, as in GeoJSON. */
const GEOMETRY = { coordinates: [13.42, 52.5] };

const fetchMock = vi.fn<typeof fetch>();

const apiAnswers = (body: unknown, status = 200) => {
  fetchMock.mockImplementation(async () => Response.json(body, { status }));
};
/** Answers the question about the Collections' counts apart from the one about the page itself. */
const apiAlsoAnswersCounts = (body: unknown) => {
  const answerPage = fetchMock.getMockImplementation() as typeof fetch;
  fetchMock.mockImplementation(async (url, init) =>
    JSON.stringify(init?.body).includes('collections {') ? Response.json(body) : await answerPage(url, init),
  );
};
const total = (ortsteil: string, theme: string, count: number) => ({ ortsteil: { id: ortsteil }, theme, total: count });
const COUNTS = {
  data: {
    collections: [
      total('friedrichshain', 'work', 19),
      total('kreuzberg', 'work', 26),
      total('kreuzberg', 'breakfastBrunch', 43),
      total('kreuzberg', 'dogFriendly', 7),
      total('kreuzberg', 'outdoorSeating', 40),
      total('neukoelln', 'work', 19),
    ],
  },
};
const FAILED_COUNTS = { errors: [{ message: 'Failed', extensions: { code: 'INTERNAL_SERVER_ERROR' } }], data: null };
const apiHasPlace = (overrides: Partial<Record<keyof typeof properties | 'ortsteil', unknown>> = {}) => {
  apiAnswers({ data: { place: { id: PLACE_ID, geometry: GEOMETRY, properties: { ...properties, ...overrides } } } });
};
const apiHasNeighborhood = (places: Array<{ id: string; properties: Record<string, unknown> }>) => {
  apiAnswers({ data: { filteredPlaces: { total: places.length, places } } });
};
const strapiHasArticles = (articles: unknown[]) => {
  apiAnswers({ data: { articles } });
};
const apiFails = (code: string) => {
  apiAnswers({ errors: [{ message: 'Failed', extensions: { code } }], data: null });
};

const open = async (path = `/place/${PLACE_ID}`, headers?: HeadersInit) => {
  const response = await pageFunction.fetch(new Request(`https://preview.example${path}`, { headers }));
  return { response, html: await response.text() };
};

/** What the API or Strapi was asked about. */
const askedAbout = () => {
  const body = fetchMock.mock.calls[0][1]?.body;
  return typeof body === 'string' ? JSON.parse(body).variables : undefined;
};
const askedId = () => askedAbout()?.placeId;

/** The page as it was before the function, for React to do all the work. */
const expectPlainPage = ({ response, html }: Awaited<ReturnType<typeof open>>) => {
  expect(response.status).toBe(200);
  expect(html).toBe(SOURCE_HTML);
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(response.headers.has('vercel-cdn-cache-control')).toBe(false);
};

const expectNotFoundPage = ({ response, html }: Awaited<ReturnType<typeof open>>) => {
  expect(response.status).toBe(404);
  expect(html).toContain('<title>404 — Page not found | Berlin Coffee Map</title>');
  expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
  expect(html).toContain('<h1>Page not found</h1>');
  expect(html).not.toMatch(/rel="canonical"|og:|name="description"/);
  expect(html).toContain('<script type="module" src="/src/main.tsx"></script>');
  expect(response.headers.get('vercel-cdn-cache-control')).toBe('max-age=300');
  expect(response.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate');
};

/** What the HTML's JSON-LD scripts say, by type. Fails when a type comes twice or a script can't be parsed. */
const structuredDataOf = (html: string): Record<string, Record<string, unknown>> => {
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  const pieces = scripts.map(([, json]) => JSON.parse(json) as Record<string, unknown>);
  const types = pieces.map((piece) => piece['@type'] as string);
  expect(types).toEqual([...new Set(types)]);
  return Object.fromEntries(pieces.map((piece, index) => [types[index], piece]));
};

const breadcrumbs = (...steps: Array<[name: string, item: string]>) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: steps.map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item })),
});
const HOME: [string, string] = ['Berlin Coffee Map', 'https://3welle.com'];

const count = (html: string, part: string | RegExp) => html.split(part).length - 1;

beforeEach(() => {
  INDEX_HTML.text = SOURCE_HTML;
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

/** The page's own content, where React will start. */
const rootOf = (html: string) => {
  const root = html.slice(html.indexOf('<div id="root">'), html.indexOf('<script type="module"'));
  return root.replace(/<footer>.*<\/footer>/s, '');
};
const footerOf = (html: string) => /<\/main>(<footer>.*<\/footer>)<\/div>/s.exec(html)?.[1];

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe('a Place that exists', () => {
  it("answers with the Place's own head tags, one of each", async () => {
    apiHasPlace();

    const { response, html } = await open();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('text/html; charset=utf-8');
    const description =
      'Kaffee Kirsche in Tempelhof-Schöneberg. Average rating 4.6 from 12 ratings. ' +
      'Wi-Fi, Lunch, Vegan options. Address: Adalbertstraße 23, 10997.';
    expect(html).toContain('<title>Kaffee Kirsche | Reviews, Photos, Contacts</title>');
    expect(html).toContain(`<meta name="description" content="${description}">`);
    expect(html).toContain(`<link rel="canonical" href="https://3welle.com/place/${PLACE_ID}">`);
    expect(html).toContain('<meta property="og:title" content="Kaffee Kirsche | Reviews, Photos, Contacts">');
    expect(html).toContain(`<meta property="og:description" content="${description}">`);
    expect(html).toContain(`<meta property="og:url" content="https://3welle.com/place/${PLACE_ID}">`);
    expect(html).toContain(
      '<meta property="og:image" content="https://ik.imagekit.io/bdga8gpws/places-main-img/6b2d/main.jpg">',
    );
    expect(count(html, '<title>')).toBe(1);
    expect(count(html, /<meta\s+name="description"/)).toBe(1);
    expect(html).not.toContain('noindex');
  });

  it('answers with the content React shows, before any script runs', async () => {
    apiHasPlace();

    const { html } = await open();
    const root = rootOf(html);

    expect(root).toContain('<h1>Kaffee Kirsche</h1>');
    expect(root).toContain('Adalbertstraße 23, 10997');
    expect(root).toContain('Average rating: 4.6/5 from 12 ratings');
    expect(root).toContain('Roastery with a quiet yard.');
    // All Features, not only the three in the description.
    expect(root.match(/<li>[^<]*<\/li>/g)).toEqual([
      '<li>Wi-Fi</li>',
      '<li>Lunch</li>',
      '<li>Vegan options</li>',
      '<li>Restroom</li>',
      '<li>Monday: 8 AM to 5 PM</li>',
      '<li>Tuesday: 8 AM to 5 PM</li>',
      '<li>Wednesday: 8 AM to 5 PM</li>',
      '<li>Thursday: 8 AM to 5 PM</li>',
      '<li>Friday: 8 AM to 5 PM</li>',
      '<li>Saturday: 9 AM to 6 PM</li>',
      '<li>Sunday: Closed</li>',
    ]);
    expect(root).toContain('<a href="/neighborhood/tempelhof-sch%C3%B6neberg">Tempelhof-Schöneberg</a>');
  });

  it('says nothing about what a Place lacks', async () => {
    apiHasPlace({
      description: '',
      images: [],
      averageRating: 0,
      ratingCount: 0,
      neighborhood: null,
      openingHours: [],
      features: null,
    });

    const { html } = await open();

    expect(html).toContain('<meta name="description" content="Kaffee Kirsche. Address: Adalbertstraße 23, 10997.">');
    expect(html).toContain('This place has not been rated yet');
    expect(html).not.toMatch(/og:image|<h2>|<li>|\/neighborhood\/|null|undefined/);
  });

  it('counts a single rating in the singular', async () => {
    apiHasPlace({ averageRating: 5, ratingCount: 1 });

    const { html } = await open();

    expect(html).toContain('Average rating 5 from 1 rating.');
    expect(html).toContain('Average rating: 5/5 from 1 rating<');
  });

  it('loads the scripts and styles of the index.html it was built with', async () => {
    INDEX_HTML.text = SOURCE_HTML.replace('/src/main.tsx', '/assets/index-abc123.js');
    apiHasPlace();

    const { html } = await open();

    expect(html).toContain('<script type="module" src="/assets/index-abc123.js"></script>');
  });

  it('escapes what comes from the database', async () => {
    apiHasPlace({ name: `"Q" & <b>'s $& $' </script><script>alert(1)</script>`, address: '"><img src=x>' });

    const { html } = await open();

    const name =
      '&quot;Q&quot; &amp; &lt;b&gt;&#39;s $&amp; $&#39; &lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;';
    expect(html).toContain(`<title>${name} | Reviews, Photos, Contacts</title>`);
    expect(html).toContain(`<meta property="og:title" content="${name} | Reviews, Photos, Contacts">`);
    expect(html).toContain(`<h1>${name}</h1>`);
    expect(html).not.toContain('<script>alert');
    expect(html).not.toContain('<img src=x');
    expect(count(html, '<title>')).toBe(1);
  });

  it('is kept by the CDN for an hour and refreshed in the background, but not by the browser', async () => {
    apiHasPlace();
    apiAlsoAnswersCounts(COUNTS);

    const { response } = await open();

    expect(response.headers.get('vercel-cdn-cache-control')).toBe('max-age=3600, stale-while-revalidate=86400');
    expect(response.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate');
  });

  it("asks the API without anyone's identity and sets no cookie", async () => {
    apiHasPlace();

    const { response } = await open(undefined, {
      cookie: 'token=secret',
      authorization: 'Bearer secret',
      'x-guest-id': 'guest',
      'x-guest-secret': 'secret',
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [url, init] of fetchMock.mock.calls) {
      expect(url).toBe('https://api.3welle.com/coffee');
      expect([...new Headers(init?.headers).keys()]).toEqual(['content-type']);
    }
    expect(askedId()).toBe(PLACE_ID);
    expect(response.headers.has('set-cookie')).toBe(false);
  });

  it.each([
    ['a trailing slash', `/place/${PLACE_ID}/`],
    ['a query string', `/place/${PLACE_ID}?utm_source=x&id=other`],
    ["the rewrite's own address", `/api/page?path=%2Fplace%2F${PLACE_ID}`],
  ])('is found with %s', async (_, path) => {
    apiHasPlace();

    const { html } = await open(path);

    expect(askedId()).toBe(PLACE_ID);
    expect(html).toContain(`<link rel="canonical" href="https://3welle.com/place/${PLACE_ID}">`);
  });
});

/** The links to Collections in the page's own content, with their text. */
const collectionLinksOf = (html: string) =>
  [...rootOf(html).matchAll(/<a href="(\/cafes[^"]*)">(.*?)<\/a>/g)].map(([, href, text]) => [href, text]);

describe('the links to Collections of a Place', () => {
  const inKreuzberg = {
    ortsteil: { id: 'kreuzberg' },
    neighborhood: 'Friedrichshain-Kreuzberg',
    features: ['laptopFriendly', 'dogsAllowed', 'outdoorSeating'].map((id) => ({ id, label: id })),
  };

  it('are the ones people see, under its Features', async () => {
    apiHasPlace(inKreuzberg);
    apiAlsoAnswersCounts(COUNTS);

    const { html } = await open();

    expect(rootOf(html)).toContain('</ul><h2>More like this in Kreuzberg</h2><ul>');
    expect(collectionLinksOf(html)).toEqual([['/cafes/kreuzberg/work', 'Laptop-friendly (26)']]);
    expect(html).not.toContain('More places in');
  });

  it('give way to its Neighborhood when there is no Collection to offer', async () => {
    apiHasPlace({ ...inKreuzberg, ortsteil: null });
    apiAlsoAnswersCounts(COUNTS);

    const { html } = await open();

    expect(collectionLinksOf(html)).toEqual([]);
    expect(html).not.toContain('More like this');
    expect(rootOf(html)).toContain(
      '<a href="/neighborhood/friedrichshain-kreuzberg">More places in Friedrichshain-Kreuzberg</a>',
    );
  });

  it.each([
    ['fail', FAILED_COUNTS],
    ['are missing', { data: { collections: null } }],
  ])('are left out when the counts %s, and the page is served', async (_, counts) => {
    apiHasPlace(inKreuzberg);
    apiAlsoAnswersCounts(counts);

    const { response, html } = await open();

    expect(response.status).toBe(200);
    // Not for an hour: the links are to come back soon.
    expect(response.headers.get('vercel-cdn-cache-control')).toBe('max-age=300');
    expect(rootOf(html)).toContain('<h1>Kaffee Kirsche</h1>');
    expect(rootOf(html)).toContain('<a href="/neighborhood/friedrichshain-kreuzberg">Friedrichshain-Kreuzberg</a>');
    expect(html).not.toMatch(/More like this|More places in|\/cafes\//);
  });
});

it("waits only a second for the Collections' counts", async () => {
  vi.useFakeTimers();
  apiHasPlace();
  const answerPage = fetchMock.getMockImplementation() as typeof fetch;
  fetchMock.mockImplementation(async (url, init) =>
    JSON.stringify(init?.body).includes('collections {')
      ? await new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new Error('aborted'));
          });
        })
      : await answerPage(url, init),
  );

  const page = open();
  await vi.advanceTimersByTimeAsync(1100);

  expect((await page).html).toContain('<h1>Kaffee Kirsche</h1>');
});

describe('the links to Collections of a Neighborhood', () => {
  const openNeighborhood = async (name: string, counts: unknown = COUNTS) => {
    const place = neighborhoodPlace('a', 'Good', 4, 1);
    apiHasNeighborhood([{ ...place, properties: { ...place.properties, neighborhood: name } }]);
    apiAlsoAnswersCounts(counts);
    return await open(`/neighborhood/${name.toLowerCase()}`);
  };

  it('are the ones people see, by theme', async () => {
    const { html } = await openNeighborhood('Friedrichshain-Kreuzberg');

    expect(collectionLinksOf(html)).toEqual([
      ['/cafes/kreuzberg/work', 'Kreuzberg (26)'],
      ['/cafes/friedrichshain/work', 'Friedrichshain (19)'],
      ['/cafes/kreuzberg/breakfast-brunch', 'Kreuzberg (43)'],
    ]);
    expect(rootOf(html)).toContain('<h2>Laptop-friendly</h2><p>Full lists: <a href="/cafes/kreuzberg/work">');
    expect(html.match(/Full lists/g)).toHaveLength(2);
  });

  it.each([
    ['there are none', 'Mitte', COUNTS, 'max-age=3600, stale-while-revalidate=86400'],
    ['the counts fail', 'Friedrichshain-Kreuzberg', FAILED_COUNTS, 'max-age=300'],
  ])('are left out when %s, and the page is served', async (_, name, counts, cdnCache) => {
    const { response, html } = await openNeighborhood(name, counts);

    expect(response.status).toBe(200);
    expect(response.headers.get('vercel-cdn-cache-control')).toBe(cdnCache);
    expect(rootOf(html)).toContain('<a href="/place/a">Good</a>');
    expect(rootOf(html)).not.toMatch(/Full lists|<h2>|\/cafes\//);
  });
});

describe('the footer', () => {
  const FOOTER =
    '<footer><h2>Kreuzberg</h2><ul><li><a href="/cafes/kreuzberg/work">Laptop-friendly</a></li>' +
    '<li><a href="/cafes/kreuzberg/breakfast-brunch">Breakfast &amp; brunch</a></li></ul>' +
    '<h2>Friedrichshain</h2><ul><li><a href="/cafes/friedrichshain/work">Laptop-friendly</a></li></ul>' +
    '<h2>Neukölln</h2><ul><li><a href="/cafes/neukoelln/work">Laptop-friendly</a></li></ul></footer>';

  const PAGES_WITH_FOOTER: Array<[string, () => void]> = [
    [`/place/${PLACE_ID}`, apiHasPlace],
    [
      '/neighborhood/tempelhof-sch%C3%B6neberg',
      () => {
        apiHasNeighborhood([neighborhoodPlace('a', 'Good', 4, 1)]);
      },
    ],
    [
      '/journal',
      () => {
        strapiHasArticles([article]);
      },
    ],
    [
      '/journal/arabica-robusta',
      () => {
        strapiHasArticles([article]);
      },
    ],
    ['/about', () => {}],
  ];

  it.each(PAGES_WITH_FOOTER)('of %s has the links people see', async (path, arrange) => {
    arrange();
    apiAlsoAnswersCounts(COUNTS);

    const { response, html } = await open(path);

    expect(footerOf(html)).toBe(FOOTER);
    expect(response.headers.get('vercel-cdn-cache-control')).toBe('max-age=3600, stale-while-revalidate=86400');
  });

  it.each(PAGES_WITH_FOOTER)(
    'of %s is left out when the counts fail, and the page is served',
    async (path, arrange) => {
      arrange();
      apiAlsoAnswersCounts(FAILED_COUNTS);

      const { response, html } = await open(path);

      expect(response.status).toBe(200);
      expect(rootOf(html)).toContain('<h1>');
      expect(html).not.toContain('<footer>');
      expect(response.headers.get('vercel-cdn-cache-control')).toBe('max-age=300');
    },
  );

  it('is left out when there is no Collection to show', async () => {
    apiAnswers({ data: { collections: [] } });

    expect((await open('/about')).html).not.toContain('<footer>');
  });

  it("doesn't wait for the counts while no Collection is published", async () => {
    const published = PUBLISHED_COLLECTIONS.splice(0);

    const { response, html } = await open('/about');
    PUBLISHED_COLLECTIONS.push(...published);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(html).not.toContain('<footer>');
    expect(response.headers.get('vercel-cdn-cache-control')).toBe('max-age=3600, stale-while-revalidate=86400');
  });
});

describe('a closed Place', () => {
  it('says that it closed for good, stays out of the index and is no business any more', async () => {
    apiHasPlace({ businessStatus: 'CLOSED_PERMANENTLY' });

    const { response, html } = await open();

    expect(response.status).toBe(200);
    expect(html).toContain('<title>Kaffee Kirsche | Reviews, Photos, Contacts</title>');
    expect(html).toContain(
      '<meta name="description" content="Permanently closed. Kaffee Kirsche in Tempelhof-Schöneberg. ',
    );
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(Object.keys(structuredDataOf(html))).toEqual(['BreadcrumbList']);
    expect(rootOf(html)).toContain('<h1>Kaffee Kirsche <small>Permanently closed</small></h1>');
    expect(rootOf(html)).toContain('<a href="/neighborhood/tempelhof-sch%C3%B6neberg">Tempelhof-Schöneberg</a>');
  });

  it('says that it is closed for now and stays in the index', async () => {
    apiHasPlace({ businessStatus: 'CLOSED_TEMPORARILY' });

    const { response, html } = await open();

    expect(response.status).toBe(200);
    expect(html).toContain('<meta name="description" content="Kaffee Kirsche in Tempelhof-Schöneberg. ');
    expect(html).not.toContain('noindex');
    expect(Object.keys(structuredDataOf(html))).toEqual(['BreadcrumbList', 'CafeOrCoffeeShop']);
    expect(rootOf(html)).toContain('<h1>Kaffee Kirsche <small>Temporarily closed</small></h1>');
  });

  it.each(['CLOSED_PERMANENTLY', 'CLOSED_TEMPORARILY'])('gives no hours to come by: %s', async (businessStatus) => {
    apiHasPlace({ businessStatus });

    const { html } = await open();

    expect(html).not.toMatch(/Opening hours|8 AM|openingHoursSpecification/);
  });

  it('reads as open when the API knows no status', async () => {
    apiHasPlace({ businessStatus: null });

    const { html } = await open();

    expect(html).toContain('<h1>Kaffee Kirsche</h1>');
    expect(html).toContain('Opening hours');
    expect(html).not.toMatch(/closed<|noindex/);
  });
});

describe("a Place's structured data", () => {
  const openPlace = async (overrides?: Parameters<typeof apiHasPlace>[0]) => {
    apiHasPlace(overrides);
    const { html } = await open();
    return { html, data: structuredDataOf(html) };
  };

  it('says what a search engine needs to know, without a rating', async () => {
    const { html, data } = await openPlace({
      openingHours: [
        { day: 'Monday', hours: '9 AM to 12 PM, 1 to 6 PM' },
        { day: 'Tuesday', hours: 'Closed' },
        { day: 'Wednesday', hours: 'By appointment' },
      ],
    });

    expect(data.CafeOrCoffeeShop).toEqual({
      '@context': 'https://schema.org',
      '@type': 'CafeOrCoffeeShop',
      '@id': `https://3welle.com/place/${PLACE_ID}`,
      name: 'Kaffee Kirsche',
      url: `https://3welle.com/place/${PLACE_ID}`,
      image: 'https://ik.imagekit.io/bdga8gpws/places-main-img/6b2d/main.jpg',
      telephone: '+49 30 12345678',
      sameAs: 'https://kaffeekirsche.test/',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Adalbertstraße 23',
        postalCode: '10997',
        addressLocality: 'Berlin',
        addressCountry: 'DE',
      },
      geo: { '@type': 'GeoCoordinates', latitude: 52.5, longitude: 13.42 },
      openingHoursSpecification: [
        { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Monday', opens: '09:00', closes: '12:00' },
        { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Monday', opens: '13:00', closes: '18:00' },
        // Google's way to say "closed all day".
        { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Tuesday', opens: '00:00', closes: '00:00' },
      ],
    });
    expect(html).not.toContain('aggregateRating');
  });

  it('leaves out what the Place lacks', async () => {
    const { data } = await openPlace({ address: '', images: [], phone: null, website: '', openingHours: [] });

    expect(Object.keys(data.CafeOrCoffeeShop)).toEqual(['@context', '@type', '@id', 'name', 'url', 'geo']);
  });

  it('leaves the hours out when no day can be read', async () => {
    const { data } = await openPlace({ openingHours: [{ day: 'Monday', hours: 'Ask us' }] });

    expect(data.CafeOrCoffeeShop).not.toHaveProperty('openingHoursSpecification');
  });

  it('leaves out a website that is no web address', async () => {
    const { data } = await openPlace({ website: 'javascript:alert(1)' });

    expect(data.CafeOrCoffeeShop).not.toHaveProperty('sameAs');
  });

  it.each([
    [
      'c/o St. Agnes, Alexandrinenstraße 118-121, 10969',
      {
        streetAddress: 'c/o St. Agnes, Alexandrinenstraße 118-121',
        postalCode: '10969',
        addressLocality: 'Berlin',
      },
    ],
    [
      'Waldstraße 10, 15366 Hoppegarten, Germany',
      { streetAddress: 'Waldstraße 10', postalCode: '15366', addressLocality: 'Hoppegarten' },
    ],
    ['Teststr. 1, Berlin', { streetAddress: 'Teststr. 1, Berlin' }],
  ])('reads the address "%s"', async (address, expected) => {
    const { data } = await openPlace({ address });

    expect(data.CafeOrCoffeeShop.address).toEqual({ '@type': 'PostalAddress', ...expected, addressCountry: 'DE' });
  });

  it('has breadcrumbs through the Neighborhood', async () => {
    const { data } = await openPlace();

    expect(data.BreadcrumbList).toEqual(
      breadcrumbs(
        HOME,
        ['Tempelhof-Schöneberg', 'https://3welle.com/neighborhood/tempelhof-sch%C3%B6neberg'],
        ['Kaffee Kirsche', `https://3welle.com/place/${PLACE_ID}`],
      ),
    );
  });

  it('has breadcrumbs without that step when the Place has no Neighborhood', async () => {
    const { data } = await openPlace({ neighborhood: null });

    expect(data.BreadcrumbList).toEqual(breadcrumbs(HOME, ['Kaffee Kirsche', `https://3welle.com/place/${PLACE_ID}`]));
  });

  it('keeps a name that would end the script as it is, harmless', async () => {
    const name = `"Q" & <b>'s $& $' </script><script>alert(1)</script><!--`;

    const { html, data } = await openPlace({ name });

    expect(data.CafeOrCoffeeShop.name).toBe(name);
    expect(count(html, '</script>')).toBe(count(SOURCE_HTML, '</script>') + 2);
    expect(html).not.toContain('<script>alert');
  });
});

describe('a Place that does not exist', () => {
  it.each([
    ['an unknown id', 'NOT_FOUND', `/place/${PLACE_ID}`],
    ['a malformed id', 'BAD_USER_INPUT', '/place/nope'],
  ])('answers 404 for %s, kept for a shorter time', async (_, code, path) => {
    apiFails(code);

    expectNotFoundPage(await open(path));
  });

  it('answers 404 for an id that cannot be decoded', async () => {
    const { response } = await open('/place/%E0%A4%A');

    expect(response.status).toBe(404);
  });
});

describe('no answer about the Place', () => {
  it.each([
    [
      'the API reports another error',
      () => {
        apiFails('INTERNAL_SERVER_ERROR');
      },
    ],
    [
      'the API answers with an error page',
      () => {
        fetchMock.mockResolvedValue(new Response('<h1>Bad gateway</h1>', { status: 502 }));
      },
    ],
    [
      'the API answers without a Place or an error',
      () => {
        apiAnswers({ data: { place: null } });
      },
    ],
    [
      'the API answers with only a part of the Place',
      () => {
        apiAnswers({
          data: { place: { id: PLACE_ID, geometry: GEOMETRY, properties: { ...properties, openingHours: null } } },
          errors: [{ message: 'Failed', extensions: { code: 'INTERNAL_SERVER_ERROR' } }],
        });
      },
    ],
    [
      'the API cannot be reached',
      () => {
        fetchMock.mockRejectedValue(new TypeError('fetch failed'));
      },
    ],
  ])('gives the plain index.html, uncached, when %s', async (_, arrange) => {
    arrange();

    expectPlainPage(await open());
  });

  it('gives the plain index.html, uncached, after 3 seconds of silence', async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation(
      async (_, init) =>
        await new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new Error('aborted'));
          });
        }),
    );
    let answered = false;

    const page = open().finally(() => {
      answered = true;
    });
    await vi.advanceTimersByTimeAsync(2900);
    expect(answered).toBe(false);
    await vi.advanceTimersByTimeAsync(200);

    expectPlainPage(await page);
  });
});

const neighborhoodPlace = (id: string, name: string, averageRating: number, ratingCount: number) => ({
  id,
  properties: {
    name,
    address: `Street ${id}, 10823`,
    neighborhood: 'Tempelhof-Schöneberg',
    averageRating,
    ratingCount,
  },
});

describe('a Neighborhood', () => {
  it('answers with its own head tags and every Place as a link with its address, best rated first', async () => {
    apiHasNeighborhood([
      neighborhoodPlace('a', 'Unrated', 0, 0),
      neighborhoodPlace('b', 'Good', 4.2, 9),
      neighborhoodPlace('c', 'Best & <b>', 4.9, 3),
    ]);
    apiAlsoAnswersCounts({ data: { collections: [] } });

    const { response, html } = await open('/neighborhood/tempelhof-sch%C3%B6neberg');

    expect(response.status).toBe(200);
    expect(response.headers.get('vercel-cdn-cache-control')).toBe('max-age=3600, stale-while-revalidate=86400');
    expect(askedAbout()).toEqual({ neighborhood: 'tempelhof-schöneberg' });
    expect(html).toContain('<title>Best Coffee Places in Tempelhof-Schöneberg | Berlin Coffee Map</title>');
    expect(html).toContain('<meta name="description" content="3 coffee places in Tempelhof-Schöneberg, best rated');
    expect(html).toContain('<link rel="canonical" href="https://3welle.com/neighborhood/tempelhof-sch%C3%B6neberg">');
    const root = rootOf(html);
    expect(root).toContain('<h1>Best Coffee Places in Tempelhof-Schöneberg</h1>');
    expect(root.match(/<li>.*?<\/li>/g)).toEqual([
      '<li><a href="/place/c">Best &amp; &lt;b&gt;</a>, Street c, 10823</li>',
      '<li><a href="/place/b">Good</a>, Street b, 10823</li>',
      '<li><a href="/place/a">Unrated</a>, Street a, 10823</li>',
    ]);
  });

  it('lists every Place in its structured data in the same order, after its breadcrumbs', async () => {
    apiHasNeighborhood([
      neighborhoodPlace('b', 'Good', 4.2, 9),
      neighborhoodPlace('c', 'Best </script><script>alert(1)</script>', 4.9, 3),
    ]);

    const { html } = await open('/neighborhood/TEMPELHOF-sch%C3%B6neberg');

    expect(structuredDataOf(html)).toEqual({
      BreadcrumbList: breadcrumbs(HOME, [
        'Tempelhof-Schöneberg',
        'https://3welle.com/neighborhood/tempelhof-sch%C3%B6neberg',
      ]),
      ItemList: {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Best Coffee Places in Tempelhof-Schöneberg',
        numberOfItems: 2,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Best </script><script>alert(1)</script>',
            url: 'https://3welle.com/place/c',
          },
          { '@type': 'ListItem', position: 2, name: 'Good', url: 'https://3welle.com/place/b' },
        ],
      },
    });
    expect(html).not.toContain('<script>alert');
  });

  it.each(['/neighborhood/Tempelhof-SCH%C3%96NEBERG', '/Neighborhood/tempelhof-sch%C3%B6neberg/?sort=x'])(
    'has one lowercase canonical at %s',
    async (path) => {
      apiHasNeighborhood([neighborhoodPlace('a', 'Good', 4, 1)]);

      const { html } = await open(path);

      expect(html).toContain('<link rel="canonical" href="https://3welle.com/neighborhood/tempelhof-sch%C3%B6neberg">');
    },
  );

  it('answers 404 when it has no Places', async () => {
    apiHasNeighborhood([]);

    expectNotFoundPage(await open('/neighborhood/atlantis'));
  });

  it.each([
    ['an error', { errors: [{ message: 'Failed' }], data: null }],
    ['a list with an error', { errors: [{ message: 'Failed' }], data: { filteredPlaces: { total: 0, places: [] } } }],
    ['nothing', { data: null }],
  ])('gives the plain index.html, never a 404, when the API answers with %s', async (_, body) => {
    apiAnswers(body);

    expectPlainPage(await open('/neighborhood/mitte'));
  });
});

const article = {
  title: 'Arabica & Robusta',
  slug: 'arabica-robusta',
  description: 'Why one stays in the shadow.',
  content:
    '## Taste\n\nA **bold** [link](https://example.com/a) and <script>alert(1)</script> [bad](javascript:alert(1)).\n\n' +
    '| Bean | Caffeine |\n| --- | --- |\n| Robusta | 2.5% |\n\n![A cup](https://images.test/cup.webp)',
  coverImage: { url: 'https://images.test/cover.webp' },
  publishedAt: '2026-01-02T10:00:00.000Z',
  seo: null,
};

describe('an Article', () => {
  it('answers with its title and text', async () => {
    strapiHasArticles([article]);
    apiAlsoAnswersCounts(COUNTS);

    const { response, html } = await open('/journal/arabica-robusta');

    expect(response.status).toBe(200);
    expect(response.headers.get('vercel-cdn-cache-control')).toBe('max-age=3600, stale-while-revalidate=86400');
    expect(fetchMock.mock.calls[0][0]).toBe('https://cms.3welle.com/graphql');
    expect(askedAbout()).toEqual({ slug: 'arabica-robusta' });
    expect(html).toContain('<title>Arabica &amp; Robusta | Journal | Berlin Coffee Map</title>');
    expect(html).toContain('<meta name="description" content="Why one stays in the shadow.">');
    expect(html).toContain('<link rel="canonical" href="https://3welle.com/journal/arabica-robusta">');
    expect(html).toContain('<meta property="og:image" content="https://images.test/cover.webp">');
    const root = rootOf(html);
    expect(root).toContain('<h1>Arabica &amp; Robusta</h1>');
    expect(root).toContain('<h2>Taste</h2>');
    expect(root).toContain('<strong>bold</strong> <a href="https://example.com/a">link</a>');
    expect(root).toContain('<td>Robusta</td>');
    expect(root).toContain('<a href="/journal">');
    expect(root).not.toMatch(/<script|javascript:|<img/);
  });

  it('prefers its SEO fields, its own canonical address included', async () => {
    strapiHasArticles([
      {
        ...article,
        seo: {
          metaTitle: 'Two varieties',
          metaDescription: 'Origins and taste.',
          canonicalURL: 'https://elsewhere.test/original',
          metaImage: { url: 'https://images.test/seo.webp' },
        },
      },
    ]);

    const { html } = await open('/journal/arabica-robusta');

    expect(html).toContain('<title>Two varieties</title>');
    expect(html).toContain('<meta name="description" content="Origins and taste.">');
    expect(html).toContain('<link rel="canonical" href="https://elsewhere.test/original">');
    expect(html).toContain('<meta property="og:image" content="https://images.test/seo.webp">');
  });

  it('describes itself in its structured data, on this site even when its canonical address is elsewhere', async () => {
    strapiHasArticles([{ ...article, seo: { canonicalURL: 'https://elsewhere.test/original' } }]);

    const { html } = await open('/journal/arabica-robusta');

    const url = 'https://3welle.com/journal/arabica-robusta';
    expect(structuredDataOf(html)).toEqual({
      BreadcrumbList: breadcrumbs(HOME, ['Journal', 'https://3welle.com/journal'], ['Arabica & Robusta', url]),
      Article: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: 'Arabica & Robusta',
        description: 'Why one stays in the shadow.',
        image: 'https://images.test/cover.webp',
        datePublished: '2026-01-02T10:00:00.000Z',
        mainEntityOfPage: url,
        publisher: { '@type': 'Organization', name: 'Berlin Coffee Map', url: 'https://3welle.com' },
      },
    });
  });

  it('leaves out of its structured data what it lacks', async () => {
    strapiHasArticles([{ ...article, description: '', coverImage: null, publishedAt: null }]);

    const { html } = await open('/journal/arabica-robusta');

    expect(Object.keys(structuredDataOf(html).Article)).toEqual([
      '@context',
      '@type',
      'headline',
      'mainEntityOfPage',
      'publisher',
    ]);
  });

  it('answers 404 when there is none', async () => {
    strapiHasArticles([]);

    expectNotFoundPage(await open('/journal/nope'));
  });
});

describe('the Journal', () => {
  it('answers with its own tags and a link to every Article', async () => {
    strapiHasArticles([article, { ...article, title: 'Water', slug: 'water', description: 'Hard or soft.' }]);

    const { html } = await open('/journal');

    expect(html).toContain('<title>Journal | Berlin Coffee Map</title>');
    expect(html).toContain('<link rel="canonical" href="https://3welle.com/journal">');
    expect(rootOf(html)).toContain('<h1>Journal</h1>');
    expect(rootOf(html).match(/<li>.*?<\/li>/g)).toEqual([
      '<li><a href="/journal/arabica-robusta">Arabica &amp; Robusta</a><p>Why one stays in the shadow.</p></li>',
      '<li><a href="/journal/water">Water</a><p>Hard or soft.</p></li>',
    ]);
  });
});

describe('no answer from Strapi', () => {
  it.each(['/journal', '/journal/arabica-robusta'])('gives the plain index.html at %s, never a 404', async (path) => {
    apiAnswers({ errors: [{ message: 'Forbidden access' }], data: null });
    expectPlainPage(await open(path));

    apiAnswers({ data: { articles: null } });
    expectPlainPage(await open(path));

    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    expectPlainPage(await open(path));
  });
});

describe('a page of fixed text', () => {
  beforeEach(() => {
    apiAnswers(COUNTS);
  });

  it.each([
    ['/about', 'About | Berlin Coffee Map', 'About'],
    ['/contacts', 'Contact | Berlin Coffee Map', 'Let’s get in touch!'],
    ['/suggest', 'Suggest a Place | Berlin Coffee Map', 'Suggest a Place'],
    ['/privacy-policy', 'Privacy Policy | Berlin Coffee Map', 'Privacy Policy'],
    ['/disclaimer', 'Disclaimer | Berlin Coffee Map', 'Disclaimer'],
  ])('%s has its own title, description, canonical and heading', async (path, title, heading) => {
    const { response, html } = await open(`${path}/?utm_source=x`);

    expect(response.status).toBe(200);
    expect(response.headers.get('vercel-cdn-cache-control')).toBe('max-age=3600, stale-while-revalidate=86400');
    expect(html).toContain(`<title>${title}</title>`);
    expect(html).toMatch(/<meta name="description" content="(?!Discover top)[^"]{40,}">/);
    expect(html).toContain(`<link rel="canonical" href="https://3welle.com${path}">`);
    expect(rootOf(html)).toContain(`<h1>${heading}</h1>`);
    expect(structuredDataOf(html)).toEqual({});
  });

  it('is found whatever the case of its address, as in React Router', async () => {
    const { html } = await open('/About');

    expect(html).toContain('<link rel="canonical" href="https://3welle.com/about">');
  });
});

describe('an unknown address', () => {
  it.each([
    '/nowhere',
    '/about/us',
    '/place',
    '/neighborhood/',
    '/journal/a/b',
    '/details',
    '/suggestions/1',
    '/assets/index-old.js',
    '/neighborhood/%E0%A4%A',
    '/api/page',
  ])('answers 404 for %s without asking anyone', async (path) => {
    expectNotFoundPage(await open(path));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('an app page', () => {
  // Every plain page but the main one, which is a file.
  const APP_PAGES = PLAIN_PAGES.filter((route) => route !== AppRoutes.MAIN).map(
    (route) => `/${RoutePaths[route].replace(':id', '6b2d')}`,
  );
  const { rewrites } = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
    rewrites: Array<{ source: string; destination: string; has?: Array<{ key: string }> }>;
  };
  /** Where vercel.json sends an address that is no file. */
  const destinationOf = (address: string) => {
    const { pathname, searchParams } = new URL(address, 'https://preview.example');
    return rewrites.find(
      ({ source, has = [] }) =>
        has.every(({ key }) => searchParams.has(key)) &&
        new RegExp(`^${source.replace('{/}?', '/?').replace(/:\w+/g, '[^/]+')}$`).test(pathname),
    )?.destination;
  };

  it('is any page for signing in, an account or a review of a suggestion', () => {
    expect(APP_PAGES).toEqual([
      '/login',
      '/confirm-email',
      '/reset-password',
      '/profile',
      '/my-reviews',
      '/suggestions/6b2d/review',
    ]);
  });

  it.each(['/Reset-Password?token=secret', '/reset-password//?email=e&token=secret'])(
    '%s goes past the function too, whatever its spelling',
    (path) => {
      expect(destinationOf(path)).toBe('/index.html');
    },
  );

  it.each(APP_PAGES)('%s goes to the static index.html, past the function: it may carry a token', (path) => {
    expect(destinationOf(path)).toBe('/index.html');
    expect(destinationOf(`${path}/`)).toBe('/index.html');
  });

  it.each(['/about', '/place/6b2d', '/journal/a/b', '/nowhere'])('%s goes to the function', (path) => {
    expect(destinationOf(path)).toBe('/api/page?path=/$1');
  });

  it('gives the plain index.html should an odd spelling of its address reach the function', async () => {
    expectPlainPage(await open('/Login'));
    expect(console.error).not.toHaveBeenCalled();
  });
});

it('index.html has no canonical: it is also the main page and the fallback', () => {
  expect(SOURCE_HTML).not.toContain('canonical');
});
