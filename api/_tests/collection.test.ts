// @vitest-environment node
import { readFileSync } from 'node:fs';
import { type FieldNode, Kind, type OperationDefinitionNode, parse, type SelectionSetNode } from 'graphql';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CollectionDocument } from '../../src/shared/generated/graphql.js';
import pageFunction from '../page.js';

// Only a build makes dist/index.html, so the source index.html stands in for it.
const SOURCE_HTML = readFileSync('index.html', 'utf8');
vi.mock('node:fs/promises', () => ({ readFile: async () => SOURCE_HTML }));

vi.mock('../../src/shared/constants/collections.js', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  PUBLISHED_COLLECTIONS: [
    { ortsteil: 'kreuzberg', theme: 'work' },
    { ortsteil: 'kreuzberg', theme: 'breakfast-brunch' },
    { ortsteil: 'kreuzberg', theme: 'dog-friendly' },
    { ortsteil: 'neukoelln', theme: 'work' },
    { ortsteil: 'schoeneberg', theme: 'work' },
  ],
}));
vi.mock('../../src/shared/constants/collectionIntros.js', () => ({
  COLLECTION_INTROS: {
    'kreuzberg/work': ['Start on Graefestraße & go to ', { placeId: 'p0', name: 'Q & <b>' }, ', by the canal.'],
  },
}));

const fetchMock = vi.fn<typeof fetch>();

const place = (id: string, overrides: Record<string, unknown> = {}) => ({
  id,
  properties: {
    name: `Place ${id}`,
    address: `Street ${id}, 10999`,
    features: [{ id: 'laptopFriendly' }],
    ...overrides,
  },
});
const placesOf = (count: number) => Array.from({ length: count }, (_, index) => place(`p${index}`));

const total = (ortsteil: string, theme: string, count: number) => ({ ortsteil: { id: ortsteil }, theme, total: count });
const TOTALS = [
  total('kreuzberg', 'work', 27),
  total('kreuzberg', 'breakfastBrunch', 44),
  total('kreuzberg', 'dogFriendly', 7),
  total('kreuzberg', 'outdoorSeating', 40),
  total('neukoelln', 'work', 19),
  total('schoeneberg', 'work', 7),
  total('mitte', 'work', 35),
];

const apiHasCollection = (places: Array<ReturnType<typeof place>>) => {
  fetchMock.mockImplementation(async () => Response.json({ data: { collection: { places }, collections: TOTALS } }));
};

const open = async (path = '/cafes/kreuzberg/work') => {
  const response = await pageFunction.fetch(new Request(`https://preview.example${path}`));
  return { response, html: await response.text() };
};

const rootOf = (html: string) => html.slice(html.indexOf('<div id="root">'), html.indexOf('</main>'));

/** What React reads: the text of the element, up to the first thing that ends a script. */
const embeddedDataOf = (html: string) =>
  JSON.parse(/<script type="application\/json" id="collection-data">(.*?)<\/script>/s.exec(html)?.[1] ?? 'null');

/** The paths of the fields asked for under `collection`, such as places.properties.name. */
const collectionFieldsOf = (document: ReturnType<typeof parse>) => {
  const fieldsOf = (selectionSet?: SelectionSetNode) =>
    (selectionSet?.selections ?? []).filter((selection): selection is FieldNode => selection.kind === Kind.FIELD);
  const pathsOf = (field: FieldNode, parent = ''): string[] => {
    const path = `${parent}${field.name.value}`;
    return field.selectionSet ? fieldsOf(field.selectionSet).flatMap((child) => pathsOf(child, `${path}.`)) : [path];
  };
  const operation = document.definitions[0] as OperationDefinitionNode;
  return fieldsOf(operation.selectionSet)
    .filter(({ name }) => name.value === 'collection')
    .flatMap((field) => pathsOf(field))
    .sort();
};

const structuredDataOf = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(([, json]) => JSON.parse(json));

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe('a published Collection', () => {
  it('answers with its own head tags', async () => {
    apiHasCollection(placesOf(8));

    const { response, html } = await open();

    expect(response.status).toBe(200);
    expect(response.headers.get('vercel-cdn-cache-control')).toBe('max-age=3600, stale-while-revalidate=86400');
    expect(JSON.parse(fetchMock.mock.calls[0][1]?.body as string).variables).toEqual({
      ortsteil: 'kreuzberg',
      theme: 'work',
    });
    expect(html).toContain('<title>Laptop-friendly cafes in Kreuzberg, Berlin | Berlin Coffee Map</title>');
    expect(html).toContain(
      '<meta name="description" content="Laptop-friendly cafes in Kreuzberg, Berlin: 8 places rated 4.0 or higher, ' +
        'best rated first, with ratings, addresses and today’s opening hours.">',
    );
    expect(html).toContain('<link rel="canonical" href="https://3welle.com/cafes/kreuzberg/work">');
    expect(html).not.toContain('noindex');
  });

  it('has the heading, the facts, the intro and every Place as a link with its address, in the order given', async () => {
    const wifi = { features: [{ id: 'laptopFriendly' }, { id: 'wifi' }] };
    apiHasCollection([place('b', wifi), place('a', { name: 'Q & <b>', address: '' }), place('c', wifi)]);

    const { html } = await open();

    const root = rootOf(html);
    expect(root).toContain('<h1>Laptop-friendly cafes in Kreuzberg</h1>');
    expect(root).toContain('<p>3 places rated 4.0 or higher, 2 also have Wi-Fi</p>');
    expect(root).toContain(
      '<p>Start on Graefestraße &amp; go to <a href="/place/p0">Q &amp; &lt;b&gt;</a>, by the canal.</p>',
    );
    expect(root.match(/<li><a href="\/place.*?<\/li>/g)).toEqual([
      '<li><a href="/place/b">Place b</a>, Street b, 10999</li>',
      '<li><a href="/place/a">Q &amp; &lt;b&gt;</a></li>',
      '<li><a href="/place/c">Place c</a>, Street c, 10999</li>',
    ]);
    expect(html).not.toMatch(/no wi-fi|undefined|null/i);
  });

  it('links to its Neighborhood and to the published Collections with 8 or more Places', async () => {
    apiHasCollection(placesOf(8));

    const root = rootOf((await open()).html);

    expect(root).toContain('<a href="/neighborhood/friedrichshain-kreuzberg">');
    expect([...root.matchAll(/<a href="(\/cafes[^"]*)">(.*?)<\/a>/g)].map(([, href, text]) => [href, text])).toEqual([
      ['/cafes/kreuzberg/breakfast-brunch', 'Breakfast &amp; brunch in Kreuzberg'],
      ['/cafes/neukoelln/work', 'Laptop-friendly cafes in Neukölln'],
    ]);
  });

  it('has the links of the footer after its own', async () => {
    apiHasCollection(placesOf(8));

    const { html } = await open();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(html).toContain(
      '</main><footer><h2>Kreuzberg</h2><ul><li><a href="/cafes/kreuzberg/work">Laptop-friendly</a></li>' +
        '<li><a href="/cafes/kreuzberg/breakfast-brunch">Breakfast &amp; brunch</a></li></ul>' +
        '<h2>Neukölln</h2><ul><li><a href="/cafes/neukoelln/work">Laptop-friendly</a></li></ul></footer></div>',
    );
  });

  it('has breadcrumbs through its Neighborhood and lists its Places in its structured data', async () => {
    const name = 'Q </script><script>alert(1)</script>';
    apiHasCollection([place('b', { name }), place('a')]);

    const { html } = await open();

    const [breadcrumbs, list] = structuredDataOf(html);
    expect(breadcrumbs).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { position: 1, name: 'Berlin Coffee Map', item: 'https://3welle.com' },
        {
          position: 2,
          name: 'Friedrichshain-Kreuzberg',
          item: 'https://3welle.com/neighborhood/friedrichshain-kreuzberg',
        },
        { position: 3, name: 'Laptop-friendly cafes in Kreuzberg', item: 'https://3welle.com/cafes/kreuzberg/work' },
      ],
    });
    expect(list).toMatchObject({
      '@type': 'ItemList',
      numberOfItems: 2,
      itemListElement: [
        { position: 1, name, url: 'https://3welle.com/place/b' },
        { position: 2, name: 'Place a', url: 'https://3welle.com/place/a' },
      ],
    });
    expect(html).not.toContain('<script>alert');
  });

  it("gives no hours: the CDN would keep yesterday's", async () => {
    apiHasCollection([place('a', { openingHours: [{ day: 'Monday', hours: '9 AM to 6 PM' }] })]);

    expect(rootOf((await open()).html)).not.toMatch(/hours|9 AM|closed/i);
  });

  it.each([
    [7, true],
    [8, false],
  ])('with %i Places, noindex is %s', async (count, isHidden) => {
    apiHasCollection(placesOf(count));

    const { response, html } = await open();

    expect(response.status).toBe(200);
    expect(html.includes('<meta name="robots" content="noindex">')).toBe(isHidden);
  });

  it.each(['/cafes/Kreuzberg/WORK', '/cafes/kreuzberg/work/?utm_source=x'])('has one canonical at %s', async (path) => {
    apiHasCollection(placesOf(8));

    const { html } = await open(path);

    expect(html).toContain('<link rel="canonical" href="https://3welle.com/cafes/kreuzberg/work">');
  });
});

describe("the Collection's data for React", () => {
  it('holds every Place as the API gave it, and which Collection it is', async () => {
    const places = [place('b', { openingHours: [{ day: 'Monday', hours: '9 AM to 6 PM' }] }), place('a')];
    apiHasCollection(places);

    const { html } = await open('/cafes/Kreuzberg/WORK');

    expect(embeddedDataOf(html)).toEqual({ path: '/cafes/kreuzberg/work', places });
  });

  it("isn't ended or changed by what a name holds", async () => {
    const name = 'Q "$&" <!-- <script> </script><script>alert(1)</script>';
    apiHasCollection([place('a', { name })]);

    const { html } = await open();

    expect(embeddedDataOf(html).places[0].properties.name).toBe(name);
    expect(html).not.toContain('<script>alert');
    expect(html).not.toContain('<!-- <script>');
  });

  it("has all that React asks for, but for the visitor's own Favorites", async () => {
    apiHasCollection(placesOf(8));
    await open();

    const { query } = JSON.parse(fetchMock.mock.calls[0][1]?.body as string) as { query: string };

    const askedByReact = collectionFieldsOf(CollectionDocument);
    expect(askedByReact).toContain('collection.places.properties.isFavorite');
    expect(collectionFieldsOf(parse(query))).toEqual(
      askedByReact.filter((field) => field !== 'collection.places.properties.isFavorite'),
    );
  });
});

describe('no such Collection', () => {
  it.each([
    ['an unpublished one', '/cafes/mitte/work'],
    ['an unknown theme', '/cafes/kreuzberg/matcha'],
    ['an unknown Ortsteil', '/cafes/wedding/work'],
    ['an Ortsteil alone', '/cafes/kreuzberg'],
    ['a longer address', '/cafes/kreuzberg/work/more'],
  ])('answers 404 for %s without asking the API', async (_, path) => {
    const { response, html } = await open(path);

    expect(response.status).toBe(404);
    expect(html).toContain('<h1>Page not found</h1>');
    expect(embeddedDataOf(html)).toBeNull();
    expect(html).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('no answer about the Collection', () => {
  it.each([
    ['an error', { errors: [{ message: 'Failed', extensions: { code: 'BAD_USER_INPUT' } }], data: null }],
    ['no Collection', { data: { collection: null, collections: TOTALS } }],
    ['no totals', { data: { collection: { places: placesOf(8) }, collections: null } }],
  ])('gives the plain index.html, uncached, when the API answers with %s', async (_, body) => {
    fetchMock.mockImplementation(async () => Response.json(body));

    const { response, html } = await open();

    expect(response.status).toBe(200);
    expect(html).toBe(SOURCE_HTML);
    expect(response.headers.get('cache-control')).toBe('no-store');
  });
});
