import { type MockedResponse, MockedProvider } from '@apollo/client/testing';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CollectionDocument,
  type CollectionQuery,
  CollectionTotalsDocument,
  GetArticleLinksDocument,
  ShortlistId,
} from 'shared/generated/graphql';
import { trackEvent } from 'shared/lib/analytics';
import { setUser, useAuthStore } from 'shared/stores/auth';
import { useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { CollectionPage } from './CollectionPage';

// "From the Journal" asks Strapi through a client of its own; here both answer from the same mocks.
vi.mock('shared/config/strapiClient', () => ({ strapiClient: undefined }));
vi.mock('shared/lib/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('shared/constants/collections', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  PUBLISHED_COLLECTIONS: [
    { ortsteil: 'kreuzberg', theme: 'work', articles: ['gone', 'brewing', 'beans'] },
    { ortsteil: 'kreuzberg', theme: 'breakfast-brunch' },
    { ortsteil: 'kreuzberg', theme: 'dog-friendly' },
    { ortsteil: 'neukoelln', theme: 'work' },
  ],
}));
vi.mock('shared/constants/collectionIntros', () => ({
  COLLECTION_INTROS: {
    'kreuzberg/work': ['Start on Graefestraße and go to ', { placeId: 'a', name: 'Bonanza' }, ', by the canal.'],
  },
}));

type Place = CollectionQuery['collection']['places'][number];
type Properties = Place['properties'];

const FEATURE_LABELS = {
  laptopFriendly: 'Good for laptops',
  wifi: 'Wi-Fi',
  quiet: 'Quiet',
  vegan: 'Vegan options',
  outdoorSeating: 'Outdoor seating',
  reservations: 'Takes reservations',
  lunch: 'Lunch',
};

const place = (
  id: string,
  { featureIds = [], ...overrides }: Partial<Properties> & { featureIds?: Array<keyof typeof FEATURE_LABELS> } = {},
): Place => ({
  __typename: 'Place',
  id,
  properties: {
    __typename: 'PlaceProperties',
    id,
    name: `Place ${id}`,
    description: '',
    address: `Street ${id}, 10999`,
    image: '/main.jpg',
    averageRating: 4.6,
    ratingCount: 12,
    isFavorite: false,
    openingHours: [],
    features: featureIds.map((featureId) => ({
      __typename: 'Feature',
      id: featureId,
      label: FEATURE_LABELS[featureId],
    })),
    ...overrides,
  },
});
const placesOf = (count: number) => Array.from({ length: count }, (_, index) => place(`p${index}`));

const collectionMock = (ortsteil: string, theme: string, places: Place[]): MockedResponse => ({
  request: { query: CollectionDocument, variables: { ortsteil, theme } },
  result: { data: { collection: { __typename: 'Collection', places } } },
});

const TOTALS: Array<[ortsteil: string, theme: ShortlistId, total: number]> = [
  ['kreuzberg', ShortlistId.work, 27],
  ['kreuzberg', ShortlistId.breakfastBrunch, 44],
  ['kreuzberg', ShortlistId.dogFriendly, 7],
  ['kreuzberg', ShortlistId.outdoorSeating, 40],
  ['neukoelln', ShortlistId.work, 19],
];
const totalsMock: MockedResponse = {
  request: { query: CollectionTotalsDocument },
  result: {
    data: {
      collections: TOTALS.map(([id, theme, total]) => ({
        __typename: 'CollectionSummary',
        ortsteil: { __typename: 'Ortsteil', id },
        theme,
        total,
      })),
    },
  },
};
const failingTotalsMock: MockedResponse = { request: totalsMock.request, error: new Error('down') };

const articlesMock: MockedResponse = {
  request: { query: GetArticleLinksDocument, variables: { slugs: ['gone', 'brewing', 'beans'] } },
  result: {
    data: {
      articles: [
        { __typename: 'Article', documentId: '1', title: 'About beans', slug: 'beans' },
        { __typename: 'Article', documentId: '2', title: 'About brewing', slug: 'brewing' },
      ],
    },
  },
};

/** A Place as the HTML function embeds it: it knows nothing of the visitor. */
const anonymous = ({ id, properties: { isFavorite, ...properties } }: Place) => ({ id, properties });

/** The page's HTML arrives with this inside its data element. */
const arriveWithData = (text: string) => {
  const script = document.createElement('script');
  script.type = 'application/json';
  script.id = 'collection-data';
  script.textContent = text;
  document.body.append(script);
};
const arriveWithPlaces = (places: Place[], path = '/cafes/kreuzberg/work') => {
  arriveWithData(JSON.stringify({ path, places: places.map(anonymous) }));
};

const PlacePageStub = () => {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => {
        navigate(-1);
      }}
    >
      Back
    </button>
  );
};

const open = ({
  path = '/cafes/kreuzberg/work',
  startAt = path,
  state,
  places = placesOf(8),
  mocks = [collectionMock('kreuzberg', 'work', places), totalsMock, articlesMock],
}: {
  path?: string;
  /** Another page, with a link "Open" to `path` that carries `state`. */
  startAt?: string;
  state?: unknown;
  places?: Place[];
  mocks?: MockedResponse[];
} = {}) =>
  render(
    <MockedProvider mocks={mocks}>
      <MemoryRouter initialEntries={[startAt]}>
        <Routes>
          <Route path="/cafes/:ortsteil/:theme" element={<CollectionPage notFound={<p>Not found</p>} />} />
          <Route path="/place/:id" element={<PlacePageStub />} />
          <Route
            path="/start"
            element={
              <Link to={path} state={state}>
                Open
              </Link>
            }
          />
        </Routes>
      </MemoryRouter>
    </MockedProvider>,
  );

const card = async (name: string) => await screen.findByRole('article', { name });
const cards = () => screen.queryAllByRole('article').map((article) => within(article).getByRole('heading').textContent);
const linksIn = (name: string) =>
  within(screen.getByRole('region', { name }))
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')]);
const trackedEvents = (name: string) => vi.mocked(trackEvent).mock.calls.filter(([event]) => event === name);

beforeEach(() => {
  vi.stubGlobal('scrollTo', () => {});
  // The app has asked who the visitor is: a Guest.
  setUser(null);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.mocked(trackEvent).mockClear();
  setUser(null);
  document.head.innerHTML = '';
  document.getElementById('collection-data')?.remove();
  useGuestFavoritesStore.setState({ ids: [] });
});

describe('the Collection page', () => {
  it('shows breadcrumbs, the heading, the facts, the intro and every Place in the order given', async () => {
    open({
      places: [place('b', { featureIds: ['wifi'] }), place('a', { featureIds: ['wifi', 'quiet'] }), place('c')],
    });

    await card('Place b');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Laptop-friendly cafes in Kreuzberg');
    expect(screen.getByText('3 places rated 4.0 or higher, 2 also have Wi-Fi')).toBeInTheDocument();
    expect(cards()).toEqual(['Place b', 'Place a', 'Place c']);
    const breadcrumbs = within(screen.getByRole('navigation', { name: 'Breadcrumbs' }));
    expect(breadcrumbs.getByRole('link', { name: 'Map' })).toHaveAttribute('href', '/');
    expect(breadcrumbs.getByRole('link', { name: 'Friedrichshain-Kreuzberg' })).toHaveAttribute(
      'href',
      '/neighborhood/friedrichshain-kreuzberg',
    );
    expect(screen.getByRole('link', { name: 'Bonanza' })).toHaveAttribute('href', '/place/a');
    expect(screen.getByText(/^Start on Graefestraße and go to/)).toHaveTextContent(
      'Start on Graefestraße and go to Bonanza, by the canal.',
    );
  });

  it('counts Wi-Fi only where it is known, and only for Work', async () => {
    open({ places: [place('a')] });
    expect(await screen.findByText('1 place rated 4.0 or higher')).toBeInTheDocument();
  });

  it('puts what is known about a Place on its card', async () => {
    open({
      places: [
        place('a', {
          name: 'Bonanza',
          description: 'Roastery with a yard.',
          featureIds: ['laptopFriendly', 'quiet', 'wifi', 'lunch'],
        }),
      ],
    });

    const bonanza = within(await card('Bonanza'));

    expect(bonanza.getByRole('link', { name: 'Bonanza' })).toHaveAttribute('href', '/place/a');
    expect(bonanza.getByText('4.6')).toBeInTheDocument();
    expect(bonanza.getByText('(12 ratings)')).toBeInTheDocument();
    expect(bonanza.getByText('Street a')).toBeInTheDocument();
    expect(bonanza.getByText('Roastery with a yard.')).toBeInTheDocument();
    // Only those that help with the theme, in its order, without the theme's own.
    expect(bonanza.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Wi-Fi', 'Quiet']);
  });

  it('says nothing about what is not known', async () => {
    const { container } = open({ places: [place('a', { address: '', image: '', features: null })] });

    const bare = within(await card('Place a'));

    expect(bare.queryByRole('list')).not.toBeInTheDocument();
    expect(container).not.toHaveTextContent(/no wi-fi|closed|today|null|undefined/i);
    expect(container.querySelector('article img')).toHaveAttribute('src', '/places-images/default-place-img.jpg');
  });

  it("shows the User's Favorites", async () => {
    setUser({ id: 'u' } as unknown as Parameters<typeof setUser>[0]);
    open({ places: [place('a', { isFavorite: true }), place('b')] });

    expect(within(await card('Place a')).getByRole('button')).toHaveAttribute(
      'title',
      'Remove this place from favorites',
    );
    expect(within(await card('Place b')).getByRole('button')).toHaveAttribute('title', 'Add this place to favorites');
  });

  it('keeps the whole intro in the page while a phone folds it, and unfolds it by keyboard', async () => {
    const user = userEvent.setup();
    open();
    const more = await screen.findByRole('button', { name: 'Read more' });
    expect(more).toHaveAttribute('aria-expanded', 'false');

    more.focus();
    await user.keyboard('{Enter}');

    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute('aria-expanded', 'true');
  });

  it.each([
    ['/cafes/mitte/work', 'an unpublished Collection'],
    ['/cafes/kreuzberg/matcha', 'an unknown theme'],
    ['/cafes/wedding/work', 'an unknown Ortsteil'],
  ])('is Not found at %s: %s', async (path) => {
    open({ path, mocks: [] });

    expect(screen.getByText('Not found')).toBeInTheDocument();
    expect(trackEvent).not.toHaveBeenCalled();
  });

  it('shows its heading and a skeleton while the Places load', async () => {
    open();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Laptop-friendly cafes in Kreuzberg');
    expect(screen.getByRole('status')).toHaveTextContent('Loading the Places…');

    await card('Place p0');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('says so when the Places fail to load', async () => {
    open({ mocks: [{ ...collectionMock('kreuzberg', 'work', []), result: undefined, error: new Error('down') }] });

    expect(await screen.findByText('Couldn’t load the Places. Please try again later.')).toBeInTheDocument();
    expect(trackEvent).not.toHaveBeenCalled();
  });
});

describe('the Collection page with data in its HTML', () => {
  const USER = { id: 'u' } as unknown as Parameters<typeof setUser>[0];
  const answer = (places: Place[], delay = 0): MockedResponse => ({
    ...collectionMock('kreuzberg', 'work', places),
    delay,
  });
  const refreshing = (response: MockedResponse) => [response, totalsMock, articlesMock];
  const FAILED: MockedResponse = {
    request: collectionMock('kreuzberg', 'work', []).request,
    error: new Error('down'),
  };

  it('has every Place on the first render, without a skeleton', () => {
    arriveWithPlaces([place('b', { featureIds: ['wifi'] }), place('a')]);
    const { container } = open({ mocks: refreshing(answer([], Infinity)) });

    // Nothing is awaited: this is the first render.
    expect(cards()).toEqual(['Place b', 'Place a']);
    expect(screen.getByText('2 places rated 4.0 or higher, 1 also has Wi-Fi')).toBeInTheDocument();
    expect(within(screen.getByRole('article', { name: 'Place b' })).getByText('Wi-Fi')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(container.querySelector('.skeleton')).toBeNull();
    expect(document.title).toBe('Laptop-friendly cafes in Kreuzberg, Berlin | Berlin Coffee Map');
  });

  it('takes the list and Favorites from the refresh, and claims nothing about Favorites before it', async () => {
    setUser(USER);
    arriveWithPlaces([place('a'), place('b')]);
    open({ mocks: refreshing(answer([place('new'), place('a', { isFavorite: true })], 20)) });

    expect(cards()).toEqual(['Place a', 'Place b']);
    expect(screen.queryByTitle(/favorites/)).not.toBeInTheDocument();

    const known = within(await card('Place new'));
    expect(cards()).toEqual(['Place new', 'Place a']);
    expect(known.getByTitle('Add this place to favorites')).toBeInTheDocument();
    expect(
      within(screen.getByRole('article', { name: 'Place a' })).getByTitle('Remove this place from favorites'),
    ).toBeInTheDocument();
  });

  it("shows a Guest's Favorites after the refresh too", async () => {
    useGuestFavoritesStore.setState({ ids: ['a'] });
    arriveWithPlaces([place('a')]);
    open({ mocks: refreshing(answer([place('a')], 20)) });

    expect(screen.queryByTitle(/favorites/)).not.toBeInTheDocument();
    expect(await screen.findByTitle('Remove this place from favorites')).toBeInTheDocument();
  });

  it("claims nothing about Favorites while it isn't known who the visitor is", async () => {
    useAuthStore.setState({ user: null, isAuthLoading: true });
    open({ places: [place('a', { isFavorite: true })] });
    await card('Place a');
    expect(screen.queryByTitle(/favorites/)).not.toBeInTheDocument();

    act(() => {
      setUser(USER);
    });

    expect(screen.getByTitle('Remove this place from favorites')).toBeInTheDocument();
  });

  it('keeps the list when the refresh fails', async () => {
    arriveWithPlaces([place('a')]);
    open({ mocks: refreshing(FAILED) });

    await waitFor(() => {
      expect(trackedEvents('collection_view')).toHaveLength(1);
    });

    expect(cards()).toEqual(['Place a']);
    expect(screen.queryByText(/Couldn’t load/)).not.toBeInTheDocument();
    expect(screen.queryByTitle(/favorites/)).not.toBeInTheDocument();
  });

  it('sends one view, with the count of the refresh', async () => {
    arriveWithPlaces(placesOf(8));
    open({ mocks: refreshing(answer(placesOf(9), 20)) });
    expect(trackedEvents('collection_view')).toEqual([]);

    await card('Place p8');

    expect(trackedEvents('collection_view').map(([, params]) => params?.count)).toEqual([9]);
  });

  it('sends the view before the opening of a Place that comes ahead of the refresh', async () => {
    arriveWithPlaces(placesOf(8));
    open({ mocks: refreshing(answer(placesOf(9), Infinity)) });

    await userEvent.click(screen.getByRole('link', { name: 'Place p0' }));

    expect(vi.mocked(trackEvent).mock.calls.map(([event, params]) => [event, params?.count])).toEqual([
      ['collection_view', 8],
      ['collection_card_click', undefined],
    ]);
  });

  it('stays where people have scrolled its HTML to, and starts at the top after a move', async () => {
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    arriveWithPlaces(placesOf(8));
    open({ mocks: [...refreshing(answer(placesOf(8))), collectionMock('neukoelln', 'work', [place('n')])] });
    const link = await screen.findByRole('link', { name: 'Neukölln 19' });
    expect(scrollTo).not.toHaveBeenCalled();

    await userEvent.click(link);

    expect(scrollTo).toHaveBeenCalledExactlyOnceWith(0, 0);
  });

  it('uses the data once: a return from another page loads the Places anew', async () => {
    arriveWithPlaces([place('a')]);
    open({ mocks: [FAILED, { ...answer([place('new')]), delay: 50 }, totalsMock, articlesMock] });
    await userEvent.click(screen.getByRole('link', { name: 'Place a' }));
    await userEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(cards()).toEqual([]);
    expect(screen.getByRole('status')).toBeInTheDocument();
    await card('Place new');
  });

  it('loads another Collection itself, with a skeleton', async () => {
    arriveWithPlaces(placesOf(8));
    open({
      mocks: [...refreshing(answer(placesOf(8))), { ...collectionMock('neukoelln', 'work', [place('n')]), delay: 50 }],
    });
    await userEvent.click(await screen.findByRole('link', { name: 'Neukölln 19' }));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Laptop-friendly cafes in Neukölln');
    expect(cards()).toEqual([]);
    expect(screen.getByRole('status')).toHaveTextContent('Loading the Places…');

    await card('Place n');
    expect(cards()).toEqual(['Place n']);
  });

  it.each([
    ['of another Collection', JSON.stringify({ path: '/cafes/neukoelln/work', places: [anonymous(place('n'))] })],
    ['cut short', '{"path":"/cafes/kreuzberg/work","places":[{"id":"n"'],
    ['empty', ''],
    ['null', 'null'],
    ['without Places', '{"path":"/cafes/kreuzberg/work"}'],
    ['with a Place that lacks its details', '{"path":"/cafes/kreuzberg/work","places":[{"id":"n"}, null]}'],
  ])('loads the Places itself when the data is %s', async (_, text) => {
    arriveWithData(text);
    open({ places: [place('a')] });

    expect(cards()).toEqual([]);
    expect(screen.getByRole('status')).toBeInTheDocument();

    await card('Place a');
    expect(cards()).toEqual(['Place a']);
  });
});

describe("today's hours", () => {
  const hours = (monday: string, tuesday: string) => ({
    openingHours: [
      { __typename: 'OpeningHour' as const, day: 'Monday', hours: monday },
      { __typename: 'OpeningHour' as const, day: 'Tuesday', hours: tuesday },
    ],
  });

  it.each([
    // Midnight in Berlin is at 23:00 UTC in winter and 22:00 UTC in summer.
    ['2026-12-28T22:59:00Z', 'Today 8 AM to 5 PM'],
    ['2026-12-28T23:01:00Z', 'Today 10 AM to 6 PM'],
    ['2026-07-06T21:59:00Z', 'Today 8 AM to 5 PM'],
    ['2026-07-06T22:01:00Z', 'Today 10 AM to 6 PM'],
  ])('follow the day in Berlin: at %s "%s"', async (now, expected) => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(now) });
    open({ places: [place('a', hours('8 AM to 5 PM', '10 AM to 6 PM'))] });

    expect(within(await card('Place a')).getByText(expected)).toBeInTheDocument();
  });

  it.each([
    ['Closed', 'Closed today'],
    ['Open 24 hours', 'Open 24 hours'],
  ])('"%s" reads "%s"', async (monday, expected) => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-28T12:00:00Z') });
    open({ places: [place('a', hours(monday, ''))] });

    expect(within(await card('Place a')).getByText(expected)).toBeInTheDocument();
  });

  it('are left out on a day that is not known', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-30T12:00:00Z') });
    const { container } = open({ places: [place('a', hours('8 AM to 5 PM', 'Closed'))] });

    await card('Place a');

    expect(container).not.toHaveTextContent(/today|closed/i);
  });
});

describe('links to more', () => {
  it('lead to published Collections with 8 or more Places, the Neighborhood and the Articles named', async () => {
    open();

    await screen.findByRole('region', { name: 'From the Journal' });
    await screen.findByRole('region', { name: 'Laptop-friendly elsewhere' });

    expect(linksIn('More in Kreuzberg')).toEqual([
      ['Breakfast & brunch 44', '/cafes/kreuzberg/breakfast-brunch'],
      ['All of Friedrichshain-Kreuzberg', '/neighborhood/friedrichshain-kreuzberg'],
    ]);
    expect(linksIn('Laptop-friendly elsewhere')).toEqual([['Neukölln 19', '/cafes/neukoelln/work']]);
    expect(linksIn('From the Journal')).toEqual([
      ['About brewing', '/journal/brewing'],
      ['About beans', '/journal/beans'],
    ]);
  });

  it('are left out when the totals or the Articles fail, except the Neighborhood', async () => {
    open({
      mocks: [
        collectionMock('kreuzberg', 'work', placesOf(8)),
        failingTotalsMock,
        { request: articlesMock.request, error: new Error('down') },
      ],
    });

    await card('Place p0');

    await waitFor(() => {
      expect(linksIn('More in Kreuzberg')).toEqual([
        ['All of Friedrichshain-Kreuzberg', '/neighborhood/friedrichshain-kreuzberg'],
      ]);
    });
    expect(screen.queryByRole('region', { name: 'Laptop-friendly elsewhere' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'From the Journal' })).not.toBeInTheDocument();
  });

  it('open another Collection with a skeleton, its own Places and Features', async () => {
    const user = userEvent.setup();
    open({
      mocks: [
        collectionMock('kreuzberg', 'work', placesOf(8)),
        totalsMock,
        articlesMock,
        collectionMock('kreuzberg', 'breakfastBrunch', [
          place('x', { featureIds: ['laptopFriendly', 'wifi', 'vegan', 'outdoorSeating', 'reservations'] }),
        ]),
      ],
    });

    await user.click(await screen.findByRole('link', { name: 'Breakfast & brunch 44' }));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Breakfast & brunch in Kreuzberg');
    expect(screen.queryByRole('article', { name: 'Place p0' })).not.toBeInTheDocument();
    const features = within(await card('Place x')).getAllByRole('listitem');
    expect(features.map((item) => item.textContent)).toEqual([
      'Vegan options',
      'Takes reservations',
      'Outdoor seating',
    ]);
    // Wi-Fi is a fact about Work only.
    expect(screen.getByText('1 place rated 4.0 or higher')).toBeInTheDocument();
  });
});

describe('head tags', () => {
  const robots = () => document.head.querySelector('meta[name="robots"]')?.getAttribute('content');

  it('name the Collection at once and the rest with its Places', async () => {
    open();
    expect(document.title).toBe('Laptop-friendly cafes in Kreuzberg, Berlin | Berlin Coffee Map');

    await card('Place p0');

    expect(document.title).toBe('Laptop-friendly cafes in Kreuzberg, Berlin | Berlin Coffee Map');
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://3welle.com/cafes/kreuzberg/work',
    );
    expect(robots()).toBeUndefined();
  });

  it('keep a Collection of 7 Places out of the index', async () => {
    open({ places: placesOf(7) });

    await card('Place p0');

    expect(robots()).toBe('noindex');
  });
});

describe('GA events', () => {
  const COLLECTION = { ortsteil: 'kreuzberg', theme: 'work', actor: 'guest' };

  it.each([
    [{ source: 'neighborhood' }, 'neighborhood'],
    [undefined, 'none'],
  ])('send one view with its source: %o', async (state, source) => {
    open({ startAt: '/start', state });
    await userEvent.click(screen.getByRole('link', { name: 'Open' }));
    await card('Place p0');
    await screen.findByRole('region', { name: 'From the Journal' });

    expect(trackedEvents('collection_view')).toEqual([['collection_view', { ...COLLECTION, count: 8, source }]]);
  });

  it.each([
    [`${window.location.origin}/journal/brewing`, 'article'],
    [`${window.location.origin}/about`, 'none'],
    ['https://www.google.com/', 'none'],
  ])('know a visit from an Article, whose links load the page anew: %s', async (referrer, source) => {
    vi.spyOn(document, 'referrer', 'get').mockReturnValue(referrer);
    open();
    await card('Place p0');

    expect(trackedEvents('collection_view')[0][1]).toMatchObject({ source });
    vi.restoreAllMocks();
  });

  it("don't count a link twice when people come back from a Place", async () => {
    const user = userEvent.setup();
    const places = collectionMock('kreuzberg', 'work', placesOf(8));
    open({
      startAt: '/start',
      state: { source: 'neighborhood' },
      mocks: [places, places, totalsMock, articlesMock],
    });
    await user.click(screen.getByRole('link', { name: 'Open' }));
    await user.click(await screen.findByRole('link', { name: 'Place p0' }));
    await user.click(screen.getByRole('button', { name: 'Back' }));
    await card('Place p0');

    expect(trackedEvents('collection_view').map(([, params]) => params?.source)).toEqual(['neighborhood', 'none']);
  });

  it('send the opening of a Place from the list', async () => {
    const user = userEvent.setup();
    open();
    await user.click(within(await card('Place p0')).getByRole('link', { name: 'Place p0' }));

    expect(trackedEvents('collection_card_click')).toEqual([
      ['collection_card_click', { ...COLLECTION, place_id: 'p0', section: 'list' }],
    ]);
  });

  it('send the opening of a Place from the intro', async () => {
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('link', { name: 'Bonanza' }));

    expect(trackedEvents('collection_card_click')).toEqual([
      ['collection_card_click', { ...COLLECTION, place_id: 'a', section: 'intro' }],
    ]);
  });

  it('send the move to another Collection, which knows where the visit comes from', async () => {
    const user = userEvent.setup();
    open({
      startAt: '/start',
      state: { source: 'place' },
      mocks: [
        collectionMock('kreuzberg', 'work', placesOf(8)),
        totalsMock,
        articlesMock,
        collectionMock('neukoelln', 'work', placesOf(9)),
      ],
    });
    await user.click(screen.getByRole('link', { name: 'Open' }));
    await user.click(await screen.findByRole('link', { name: 'Neukölln 19' }));
    await screen.findByText('9 places rated 4.0 or higher');

    expect(trackedEvents('collection_nav_click')).toEqual([
      ['collection_nav_click', { ...COLLECTION, to_ortsteil: 'neukoelln', to_theme: 'work' }],
    ]);
    expect(trackedEvents('collection_view').map(([, params]) => params)).toEqual([
      { ...COLLECTION, count: 8, source: 'place' },
      { ...COLLECTION, ortsteil: 'neukoelln', count: 9, source: 'collection' },
    ]);
  });
});
