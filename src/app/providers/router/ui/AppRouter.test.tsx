import { ApolloProvider, ApolloClient, createHttpLink, InMemoryCache } from '@apollo/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { type NavigateFunction, MemoryRouter, useNavigate } from 'react-router-dom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { strapiClient } from 'shared/config/strapiClient';
import { markHtmlTags } from 'shared/lib/htmlTags';
import { setUser } from 'shared/stores/auth';
import { usePlacesStore } from 'shared/stores/places';
import { preloadPage } from '../lib/preloadPage/preloadPage';
import { AppRouter } from './AppRouter';

vi.mock('widgets/Map', () => ({ MainMapLazy: () => null }));
vi.mock('widgets/PlacesList', () => ({ PlacesList: () => null }));
vi.mock('shared/constants/collections', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  PUBLISHED_COLLECTIONS: [{ ortsteil: 'kreuzberg', theme: 'work' }],
}));

type Answer = { data: unknown; errors?: unknown[] } | 'fails' | 'hangs';

/** What the API and Strapi answer, by operation and what it asks about: a Place's id, an Article's or a Neighborhood's slug. */
let answers: Record<string, Answer> = {};

const fakeFetch = async (_url: unknown, init?: RequestInit): Promise<Response> => {
  const { operationName, variables } = JSON.parse(init?.body as string);
  const answer =
    answers[[operationName, variables.placeId ?? variables.slug ?? variables.neighborhood].filter(Boolean).join(' ')];
  if (answer === 'hangs') return await new Promise(() => {});
  if (!answer || answer === 'fails') throw new TypeError('fetch failed');
  return Response.json(answer);
};

const placeAnswer = (id: string, name: string, businessStatus = 'OPERATIONAL'): Answer => ({
  data: {
    place: {
      __typename: 'Place',
      id,
      geometry: { __typename: 'Geometry', type: 'Point', coordinates: [13.4, 52.5] },
      properties: {
        __typename: 'PlaceProperties',
        id,
        name,
        description: '',
        address: 'Weserstraße 1, 12047',
        images: ['/places-main-img/main.jpg'],
        instagram: null,
        averageRating: 4.6,
        isFavorite: false,
        neighborhood: 'Neukölln',
        ratingCount: 12,
        googleId: null,
        businessStatus,
        openingHours: [],
        additionalInfo: null,
        features: [{ __typename: 'Feature', id: 'wifi', label: 'Wi-Fi' }],
        phone: null,
        website: null,
        characteristicCounts: null,
      },
    },
  },
});

const neighborhoodAnswers = (slug: string, name: string): Record<string, Answer> => {
  const places = [
    {
      __typename: 'Place',
      id: 'a',
      type: 'Feature',
      geometry: { __typename: 'Geometry', type: 'Point', coordinates: [13.4, 52.5] },
      properties: {
        __typename: 'PlaceProperties',
        id: 'a',
        name: 'Bonanza',
        description: '',
        address: 'Weserstraße 1, 12047',
        image: '',
        instagram: '',
        averageRating: 4.6,
        ratingCount: 12,
        favoriteCount: 0,
        isFavorite: false,
        ownRating: null,
        googleId: null,
        openingHours: [],
        neighborhood: name,
        shortlistIds: [],
      },
    },
  ];
  return {
    [`FilteredPlaces ${slug}`]: {
      data: { filteredPlaces: { __typename: 'FilteredPlacesResult', places, total: places.length } },
    },
    [`NeighborhoodShortlists ${slug}`]: { data: { neighborhoodShortlists: [] } },
  };
};

const articleAnswer = (seo: Record<string, unknown> | null): Answer => ({
  data: {
    articles: [
      {
        __typename: 'Article',
        documentId: 'doc-1',
        title: 'Arabica vs Robusta',
        slug: 'arabica-vs-robusta',
        description: 'Why one variety stays in the shadow.',
        content: 'Text',
        author: null,
        featured: false,
        tags: null,
        viewCount: 0,
        publishedAt: '2026-01-02T00:00:00.000Z',
        createdAt: '2026-01-02T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
        coverImage: {
          __typename: 'UploadFile',
          url: 'https://images.test/cover.webp',
          formats: null,
          width: 1,
          height: 1,
          alternativeText: null,
        },
        gallery: [],
        seo: seo && {
          __typename: 'ComponentSharedSeo',
          metaTitle: null,
          metaDescription: null,
          canonicalURL: null,
          metaImage: null,
          ...seo,
        },
      },
    ],
  },
});

const mainPageAnswers: Record<string, Answer> = {
  GetPlaces: {
    data: {
      places: {
        __typename: 'PlacesResult',
        total: 2,
        places: [
          ['a', 'Bonanza'],
          ['b', 'Five Elephant'],
        ].map(([id, name]) => ({
          __typename: 'Place',
          id,
          type: 'Feature',
          geometry: { __typename: 'Geometry', type: 'Point', coordinates: [13.4, 52.5] },
          properties: {
            __typename: 'PlaceProperties',
            id,
            name,
            description: '',
            address: '',
            image: '',
            instagram: '',
            averageRating: 4.6,
            ratingCount: 12,
            isFavorite: false,
            neighborhood: 'Neukölln',
            googleId: null,
            shortlistIds: [],
            openingHours: [],
          },
        })),
      },
    },
  },
};

/** The head a page arrives with: the function's tags on a Place's address, else those of index.html. */
const arriveWith = (path: string, tags: string) => {
  document.head.innerHTML = tags;
  markHtmlTags(path);
};
const PLAIN_TAGS = '<title>Berlin Coffee Map</title><meta name="description" content="From index.html">';
const PLACE_TAGS =
  '<title>From the function</title><meta name="description" content="From the function">' +
  '<link rel="canonical" href="https://3welle.com/place/a"><meta property="og:title" content="From the function">' +
  '<script type="application/ld+json">{"@type":"BreadcrumbList","name":"From the function"}</script>';

let navigate: NavigateFunction;
const CaptureNavigate = () => {
  navigate = useNavigate();
  return null;
};

const open = (path: string, tags = PLAIN_TAGS) => {
  arriveWith(path, tags);
  const client = new ApolloClient({ link: createHttpLink({ uri: 'https://api.test' }), cache: new InMemoryCache() });
  render(
    <ApolloProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <CaptureNavigate />
        <GoogleOAuthProvider clientId="test">
          <AppRouter />
        </GoogleOAuthProvider>
      </MemoryRouter>
    </ApolloProvider>,
  );
};

const goTo = (path: string) => {
  act(() => {
    navigate(path);
  });
};

const all = (selector: string, attribute: string) =>
  [...document.head.querySelectorAll(selector)].map((element) => element.getAttribute(attribute));

/** Every tag in the head, so that a second copy of one shows. */
const head = () => ({
  titles: [...document.head.querySelectorAll('title')].map((title) => title.textContent),
  descriptions: all('meta[name="description"]', 'content'),
  canonicals: all('link[rel="canonical"]', 'href'),
  robots: all('meta[name="robots"]', 'content'),
});

/** The page's structured data, wherever it stands, so that a second copy of a piece shows. */
const structuredData = () =>
  [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) =>
    JSON.parse(script.textContent ?? ''),
  );
const structuredTypes = () => structuredData().map((piece) => piece['@type']);

const HEAD_OF_PLACE = (id: string, name: string) => ({
  titles: [`${name} | Reviews, Photos, Contacts`],
  descriptions: [`${name} in Neukölln. Average rating 4.6 from 12 ratings. Wi-Fi. Address: Weserstraße 1, 12047.`],
  canonicals: [`https://3welle.com/place/${id}`],
  robots: [],
});

const HEAD_FROM_FUNCTION = {
  titles: ['From the function'],
  descriptions: ['From the function'],
  canonicals: ['https://3welle.com/place/a'],
  robots: [],
};

const DEFAULT_HEAD = { titles: ['Berlin Coffee Map'], descriptions: [], canonicals: [], robots: [] };

beforeEach(() => {
  answers = {};
  vi.stubGlobal('fetch', fakeFetch);
  vi.stubGlobal('scrollTo', () => {});
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(async () => {
  cleanup();
  vi.unstubAllGlobals();
  setUser(null);
  usePlacesStore.setState({ places: [], hasInitialBatchLoaded: false, hasMoreBatchLoaded: false });
  await strapiClient.clearStore();
  document.head.innerHTML = '';
});

// First in the file: a page's code loads once, and the later tests open this page too.
it("takes the last page's tags away while the next page's code loads", async () => {
  open('/about');

  goTo('/suggest');
  expect(head()).toEqual(DEFAULT_HEAD);

  await screen.findByRole('heading', { level: 1, name: 'Suggest a Place' });
  expect(head().titles).toEqual(['Suggest a Place | Berlin Coffee Map']);
});

// Before any other test opens a Collection's address and so loads its code.
it('has a Collection on the first render when its code is loaded ahead', async () => {
  const place = {
    id: 'a',
    geometry: { type: 'Point', coordinates: [13.4, 52.5] },
    properties: { id: 'a', name: 'Bonanza', averageRating: 4.6, ratingCount: 12 },
  };
  const data = document.createElement('script');
  data.type = 'application/json';
  data.id = 'collection-data';
  data.textContent = JSON.stringify({ path: '/cafes/kreuzberg/work', places: [place] });
  document.body.append(data);

  await preloadPage('/Cafes/kreuzberg/work/');
  open('/Cafes/kreuzberg/work/');

  // Nothing is awaited: this is the first render.
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Laptop-friendly cafes in Kreuzberg');
  expect(screen.getByRole('article', { name: 'Bonanza' })).toBeInTheDocument();
});

describe('head tags of a Place page', () => {
  // The page's code is loaded lazily, and on a busy machine the first load outlasts the wait for what the page shows.
  beforeAll(async () => {
    await import('pages/PlacePage/ui/PlacePage');
  }, 30_000);

  it("replaces the tags that came with the HTML with the Place's own", async () => {
    answers = { 'Place a': placeAnswer('a', 'Bonanza') };
    open('/place/a', PLACE_TAGS);

    await screen.findByRole('heading', { level: 1, name: 'Bonanza' });

    expect(head()).toEqual(HEAD_OF_PLACE('a', 'Bonanza'));
    expect(all('meta[property="og:title"]', 'content')).toEqual(['Bonanza | Reviews, Photos, Contacts']);
    expect(all('meta[property="og:image"]', 'content')).toEqual([
      'https://ik.imagekit.io/bdga8gpws/places-main-img/main.jpg',
    ]);
    expect(structuredTypes()).toEqual(['BreadcrumbList', 'CafeOrCoffeeShop']);
    expect(structuredData()[1]).toMatchObject({
      name: 'Bonanza',
      geo: { latitude: 52.5, longitude: 13.4 },
    });
    expect(document.documentElement.innerHTML).not.toContain('aggregateRating');
  });

  it('keeps the tags that came with the HTML while the Place loads', async () => {
    answers = { 'Place a': 'hangs' };
    open('/place/a', PLACE_TAGS);

    await waitFor(() => {
      expect(document.querySelector('.skeletonPage')).toBeInTheDocument();
    });

    expect(head()).toEqual(HEAD_FROM_FUNCTION);
    expect(structuredData()).toEqual([{ '@type': 'BreadcrumbList', name: 'From the function' }]);
  });

  it('keeps them when the request fails', async () => {
    answers = { 'Place a': 'fails' };
    open('/place/a', PLACE_TAGS);

    await screen.findByRole('heading', { name: 'Something went wrong' });

    expect(head()).toEqual(HEAD_FROM_FUNCTION);
    expect(structuredTypes()).toEqual(['BreadcrumbList']);
  });

  it("isn't broken by a name that would end a script", async () => {
    const name = 'Q </script><script>alert(1)</script>';
    answers = { 'Place a': placeAnswer('a', name) };
    open('/place/a', PLACE_TAGS);

    await screen.findByRole('heading', { level: 1, name });

    expect(structuredTypes()).toEqual(['BreadcrumbList', 'CafeOrCoffeeShop']);
    expect(structuredData()[1].name).toBe(name);
  });

  it('follows people from Place to Place', async () => {
    answers = { 'Place a': placeAnswer('a', 'Bonanza'), 'Place b': placeAnswer('b', 'Five Elephant') };
    open('/place/a', PLACE_TAGS);
    await screen.findByRole('heading', { level: 1, name: 'Bonanza' });

    goTo('/place/b');
    expect(head()).toEqual(DEFAULT_HEAD);
    expect(structuredTypes()).toEqual([]);
    await screen.findByRole('heading', { level: 1, name: 'Five Elephant' });

    expect(head()).toEqual(HEAD_OF_PLACE('b', 'Five Elephant'));
    expect(structuredTypes()).toEqual(['BreadcrumbList', 'CafeOrCoffeeShop']);
    expect(structuredData()[1].name).toBe('Five Elephant');

    // Loaded already, so its data takes the other's place at once.
    goTo('/place/a');
    await screen.findByRole('heading', { level: 1, name: 'Bonanza' });
    expect(structuredTypes()).toEqual(['BreadcrumbList', 'CafeOrCoffeeShop']);
    expect(structuredData()[1].name).toBe('Bonanza');
  });

  it("doesn't leave one Place's tags on another when neither loads", async () => {
    answers = { 'Place a': 'fails', 'Place b': 'fails' };
    open('/place/a', PLACE_TAGS);
    await screen.findByRole('heading', { name: 'Something went wrong' });

    goTo('/place/b');
    await screen.findByRole('heading', { name: 'Something went wrong' });
    expect(head()).toEqual(DEFAULT_HEAD);

    goTo('/place/a');
    expect(head()).toEqual(DEFAULT_HEAD);
  });
});

describe('head tags of a closed Place', () => {
  it('keep one closed for good out of the index', async () => {
    answers = { 'Place a': placeAnswer('a', 'Bonanza', 'CLOSED_PERMANENTLY') };
    open('/place/a', PLACE_TAGS);

    await screen.findByRole('heading', { level: 1, name: 'Bonanza Permanently closed' });

    const openHead = HEAD_OF_PLACE('a', 'Bonanza');
    expect(head()).toEqual({
      ...openHead,
      descriptions: [`Permanently closed. ${openHead.descriptions[0]}`],
      robots: ['noindex'],
    });
    expect(structuredTypes()).toEqual(['BreadcrumbList']);
  });

  it('are the usual ones when it is closed for now', async () => {
    answers = { 'Place a': placeAnswer('a', 'Bonanza', 'CLOSED_TEMPORARILY') };
    open('/place/a', PLACE_TAGS);

    await screen.findByRole('heading', { level: 1, name: 'Bonanza Temporarily closed' });

    expect(head()).toEqual(HEAD_OF_PLACE('a', 'Bonanza'));
    expect(structuredTypes()).toEqual(['BreadcrumbList', 'CafeOrCoffeeShop']);
  });
});

describe('head tags of a Neighborhood page', () => {
  it('says how many Places it has and what the page offers', async () => {
    answers = neighborhoodAnswers('Mitte', 'Mitte');
    open('/neighborhood/Mitte');

    await screen.findByRole('heading', { name: /^All 1 Places? in Mitte$/ });

    expect(head()).toEqual({
      titles: ['Best Coffee Places in Mitte | Berlin Coffee Map'],
      descriptions: [
        '1 coffee place in Mitte, best rated first. See their ratings and addresses, rate the ones you know ' +
          'or open them all on the map.',
      ],
      // Lowercase whatever the address.
      canonicals: ['https://3welle.com/neighborhood/mitte'],
      robots: [],
    });
  });

  it('keeps the tags from the HTML when the request fails', async () => {
    open('/neighborhood/mitte');

    await screen.findByText('Couldn’t load the Places. Please try again later.');

    expect(head()).toEqual({ ...DEFAULT_HEAD, descriptions: ['From index.html'] });
  });

  it('names the Neighborhood in the tab at once after a move from another page', async () => {
    answers = { 'FilteredPlaces mitte': 'hangs', 'NeighborhoodShortlists mitte': 'hangs' };
    open('/about');

    goTo('/neighborhood/mitte');

    expect(head()).toEqual({ ...DEFAULT_HEAD, titles: ['Best Coffee Places in Mitte | Berlin Coffee Map'] });
  });
});

describe('head tags of an Article', () => {
  const openArticle = async (seo: Record<string, unknown> | null) => {
    answers = { 'GetArticle arabica-vs-robusta': articleAnswer(seo) };
    open('/journal/arabica-vs-robusta');
    await screen.findByRole('heading', { level: 1, name: 'Arabica vs Robusta' });
  };

  it('come from its SEO fields', async () => {
    await openArticle({
      metaTitle: 'Two varieties',
      metaDescription: 'Origins and taste.',
      canonicalURL: 'https://elsewhere.test/original',
      metaImage: { __typename: 'UploadFile', url: 'https://images.test/seo.webp' },
    });

    expect(head()).toEqual({
      titles: ['Two varieties'],
      descriptions: ['Origins and taste.'],
      canonicals: ['https://elsewhere.test/original'],
      robots: [],
    });
    expect(all('meta[property="og:title"]', 'content')).toEqual(['Two varieties']);
    expect(all('meta[property="og:description"]', 'content')).toEqual(['Origins and taste.']);
    expect(all('meta[property="og:image"]', 'content')).toEqual(['https://images.test/seo.webp']);
  });

  it.each([
    ['are empty', {}],
    ['are missing', null],
  ])('come from the Article itself when its SEO fields %s', async (_, seo) => {
    await openArticle(seo);

    expect(head()).toEqual({
      titles: ['Arabica vs Robusta | Journal | Berlin Coffee Map'],
      descriptions: ['Why one variety stays in the shadow.'],
      canonicals: ['https://3welle.com/journal/arabica-vs-robusta'],
      robots: [],
    });
    expect(all('meta[property="og:image"]', 'content')).toEqual(['https://images.test/cover.webp']);
  });

  it('keep the ones from the HTML when the request fails', async () => {
    open('/journal/arabica-vs-robusta');

    await screen.findByRole('alert');

    expect(head()).toEqual({ ...DEFAULT_HEAD, descriptions: ['From index.html'] });
  });
});

describe('an address with nothing behind it shows the Not found page', () => {
  const NOT_FOUND_HEAD = {
    ...DEFAULT_HEAD,
    titles: ['404 — Page not found | Berlin Coffee Map'],
    robots: ['noindex, nofollow'],
  };

  it('for a missing Article', async () => {
    answers = { 'GetArticle nope': { data: { articles: [] } } };
    open('/journal/nope');

    await screen.findByRole('heading', { level: 1, name: 'Page not found' });

    expect(head()).toEqual(NOT_FOUND_HEAD);
  });

  it.each([
    ['that no longer exists', 'NOT_FOUND'],
    ['with a malformed id', 'BAD_USER_INPUT'],
  ])('for a Place %s', async (_, code) => {
    answers = { 'Place gone': { data: null, errors: [{ message: 'Failed', extensions: { code } }] } };
    open('/place/gone', PLACE_TAGS);

    await screen.findByRole('heading', { level: 1, name: 'Page not found' });

    expect(head()).toEqual(NOT_FOUND_HEAD);
    expect(structuredTypes()).toEqual([]);
  });

  it('but not for a Place the server failed to look up', async () => {
    answers = {
      'Place a': { data: null, errors: [{ message: 'Failed', extensions: { code: 'INTERNAL_SERVER_ERROR' } }] },
    };
    open('/place/a', PLACE_TAGS);

    await screen.findByRole('heading', { level: 1, name: 'Something went wrong' });

    expect(head()).toEqual(HEAD_FROM_FUNCTION);
  });

  it.each([
    ['without Places', '/neighborhood/atlantis', 'atlantis'],
    ['with a percent sign in its name', '/neighborhood/100%25', '100%'],
  ])('for a Neighborhood %s', async (_, path, slug) => {
    answers = {
      [`FilteredPlaces ${slug}`]: {
        data: { filteredPlaces: { __typename: 'FilteredPlacesResult', places: [], total: 0 } },
      },
      [`NeighborhoodShortlists ${slug}`]: { data: { neighborhoodShortlists: [] } },
    };
    open(path);

    await screen.findByRole('heading', { level: 1, name: 'Page not found' });

    expect(head()).toEqual(NOT_FOUND_HEAD);
  });
});

it("lists the main page's Places in its structured data, whatever Filters or Search show", async () => {
  answers = mainPageAnswers;
  open('/?q=Elephant');

  await waitFor(() => {
    expect(structuredData()).toEqual([
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Coffee Places in Berlin',
        numberOfItems: 2,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Bonanza', url: 'https://3welle.com/place/a' },
          { '@type': 'ListItem', position: 2, name: 'Five Elephant', url: 'https://3welle.com/place/b' },
        ],
      },
    ]);
  });
});

describe('head tags of the other pages', () => {
  it.each([
    ['/', 'Berlin Coffee Map', 'https://3welle.com'],
    ['/?q=bon&rating=4', 'Berlin Coffee Map', 'https://3welle.com'],
    ['/about', 'About | Berlin Coffee Map', 'https://3welle.com/about'],
    ['/contacts', 'Contact | Berlin Coffee Map', 'https://3welle.com/contacts'],
    ['/journal', 'Journal | Berlin Coffee Map', 'https://3welle.com/journal'],
    ['/suggest', 'Suggest a Place | Berlin Coffee Map', 'https://3welle.com/suggest'],
    ['/privacy-policy', 'Privacy Policy | Berlin Coffee Map', 'https://3welle.com/privacy-policy'],
    ['/disclaimer', 'Disclaimer | Berlin Coffee Map', 'https://3welle.com/disclaimer'],
  ])('%s has its own title, description and canonical', async (path, title, canonical) => {
    open(path);

    await waitFor(() => {
      expect(head()).toEqual({
        titles: [title],
        descriptions: [expect.stringMatching(/^(?!From index).{40,}/)],
        canonicals: [canonical],
        robots: [],
      });
    });
  });

  it.each([
    ['/login', 'Berlin Coffee Map'],
    ['/confirm-email?token=t&email=e', 'Berlin Coffee Map'],
    ['/reset-password?token=t&email=e', 'Berlin Coffee Map'],
    ['/suggestions/1/review?token=t', 'Review a Place suggestion | Berlin Coffee Map'],
    ['/nowhere/at/all', '404 — Page not found | Berlin Coffee Map'],
  ])('%s stays out of the index', async (path, title) => {
    // Confirming an email and checking the reset link wait for the server.
    answers = { ConfirmEmail: 'hangs', ValidatePasswordResetToken: 'hangs' };
    open(path);

    await waitFor(() => {
      expect(head()).toEqual({ ...DEFAULT_HEAD, titles: [title], robots: ['noindex, nofollow'] });
    });
  });

  it.each([
    ['/profile', 'Account Settings | Berlin Coffee Map'],
    ['/my-reviews', 'My reviews | Berlin Coffee Map'],
  ])('%s stays out of the index', async (path, title) => {
    setUser({
      id: 'user-1',
      email: 'someone@example.com',
      displayName: 'Someone',
      isGoogleUserUserWithoutPassword: false,
    });
    open(path);

    await waitFor(() => {
      expect(head()).toEqual({ ...DEFAULT_HEAD, titles: [title], robots: ['noindex, nofollow'] });
    });
  });

  it('gives the main page its canonical even when the Places fail to load', async () => {
    open('/');

    await screen.findByRole('heading', { name: 'Unable to Load Places' });

    expect(head().canonicals).toEqual(['https://3welle.com']);
  });
});

it('leaves one set of tags after every move between pages', async () => {
  answers = {
    ...mainPageAnswers,
    ...neighborhoodAnswers('mitte', 'Mitte'),
    'Place a': placeAnswer('a', 'Bonanza'),
    'GetArticle arabica-vs-robusta': articleAnswer(null),
  };
  open('/');

  for (const [path, title, ...types] of [
    ['/place/a', 'Bonanza | Reviews, Photos, Contacts', 'BreadcrumbList', 'CafeOrCoffeeShop'],
    ['/nowhere', '404 — Page not found | Berlin Coffee Map'],
    ['/neighborhood/mitte', 'Best Coffee Places in Mitte | Berlin Coffee Map', 'BreadcrumbList', 'ItemList'],
    ['/journal/arabica-vs-robusta', 'Arabica vs Robusta | Journal | Berlin Coffee Map', 'BreadcrumbList', 'Article'],
    ['/', 'Berlin Coffee Map', 'ItemList'],
    ['/about', 'About | Berlin Coffee Map'],
  ]) {
    goTo(path);
    const isMissing = path === '/nowhere';
    await waitFor(() => {
      expect(head()).toEqual({
        titles: [title],
        descriptions: isMissing ? [] : [expect.any(String)],
        canonicals: isMissing ? [] : [expect.any(String)],
        robots: isMissing ? ['noindex, nofollow'] : [],
      });
      expect(structuredTypes()).toEqual(types);
    });
  }
});

it.each(['/cafes/kreuzberg', '/cafes', '/cafes/kreuzberg/matcha'])('shows Not found at %s', async (path) => {
  open(path);

  await screen.findByRole('heading', { name: /page not found/i });
});
