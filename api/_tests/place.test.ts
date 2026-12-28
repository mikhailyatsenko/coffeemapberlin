// @vitest-environment node
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import placeFunction from '../place.js';

// Only a build makes dist/index.html, so the source index.html stands in for it.
const { INDEX_HTML } = vi.hoisted(() => ({ INDEX_HTML: { text: '' } }));
vi.mock('node:fs/promises', () => ({ readFile: async () => INDEX_HTML.text }));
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
  openingHours: EVERY_DAY.map((day) => ({ day, hours: day === 'Saturday' ? '9 AM to 6 PM' : '8 AM to 5 PM' })),
  features: [
    { id: 'wifi', label: 'Wi-Fi' },
    { id: 'lunch', label: 'Lunch' },
    { id: 'vegan', label: 'Vegan options' },
    { id: 'restroom', label: 'Restroom' },
  ],
};

const fetchMock = vi.fn<typeof fetch>();

const apiAnswers = (body: unknown, status = 200) => {
  fetchMock.mockImplementation(async () => Response.json(body, { status }));
};
const apiHasPlace = (overrides: Partial<Record<keyof typeof properties, unknown>> = {}) => {
  apiAnswers({ data: { place: { id: PLACE_ID, properties: { ...properties, ...overrides } } } });
};
const apiFails = (code: string) => {
  apiAnswers({ errors: [{ message: 'Failed', extensions: { code } }], data: null });
};

const open = async (path = `/place/${PLACE_ID}`, headers?: HeadersInit) => {
  const response = await placeFunction.fetch(new Request(`https://preview.example${path}`, { headers }));
  return { response, html: await response.text() };
};

/** The id the API was asked about. */
const askedId = () => {
  const body = fetchMock.mock.calls[0][1]?.body;
  return typeof body === 'string' ? JSON.parse(body).variables.placeId : undefined;
};

const count = (html: string, part: string | RegExp) => html.split(part).length - 1;

beforeEach(() => {
  INDEX_HTML.text = SOURCE_HTML;
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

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
    const root = html.slice(html.indexOf('<div id="root">'), html.indexOf('<script type="module"'));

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

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.3welle.com/coffee');
    expect([...new Headers(init?.headers).keys()]).toEqual(['content-type']);
    expect(askedId()).toBe(PLACE_ID);
    expect(response.headers.has('set-cookie')).toBe(false);
  });

  it.each([
    ['a trailing slash', `/place/${PLACE_ID}/`],
    ['a query string', `/place/${PLACE_ID}?utm_source=x&id=other`],
    ["the rewrite's own address", `/api/place?id=${PLACE_ID}`],
  ])('is found with %s', async (_, path) => {
    apiHasPlace();

    const { html } = await open(path);

    expect(askedId()).toBe(PLACE_ID);
    expect(html).toContain(`<link rel="canonical" href="https://3welle.com/place/${PLACE_ID}">`);
  });
});

describe('a Place that does not exist', () => {
  it.each([
    ['an unknown id', 'NOT_FOUND', `/place/${PLACE_ID}`],
    ['a malformed id', 'BAD_USER_INPUT', '/place/nope'],
  ])('answers 404 for %s, kept for a shorter time', async (_, code, path) => {
    apiFails(code);

    const { response, html } = await open(path);

    expect(response.status).toBe(404);
    expect(html).toContain('<title>404 — Page not found | Berlin Coffee Map</title>');
    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(html).toContain('<h1>Page not found</h1>');
    expect(html).not.toMatch(/rel="canonical"|og:|name="description"/);
    expect(html).toContain('<script type="module" src="/src/main.tsx"></script>');
    expect(response.headers.get('vercel-cdn-cache-control')).toBe('max-age=300');
    expect(response.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate');
  });

  it('answers 404 for an id that cannot be decoded', async () => {
    const { response } = await open('/place/%E0%A4%A');

    expect(response.status).toBe(404);
  });
});

describe('no answer about the Place', () => {
  const expectPlainPage = ({ response, html }: Awaited<ReturnType<typeof open>>) => {
    expect(response.status).toBe(200);
    expect(html).toBe(SOURCE_HTML);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.has('vercel-cdn-cache-control')).toBe(false);
  };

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
          data: { place: { id: PLACE_ID, properties: { ...properties, openingHours: null } } },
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

it('index.html has no canonical: it is also the main page and the fallback', () => {
  expect(SOURCE_HTML).not.toContain('canonical');
});
