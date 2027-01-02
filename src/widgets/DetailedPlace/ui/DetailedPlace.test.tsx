import { type ApolloClient, useApolloClient } from '@apollo/client';
import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ZERO_CHARACTERISTIC_COUNTS } from 'shared/constants';
import {
  BusinessStatus,
  type CharacteristicCounts,
  CollectionTotalsDocument,
  NearbyPlacesDocument,
  PlaceDocument,
  type PlaceQuery,
  PlaceReviewsDocument,
  type PlaceReviewsQuery,
  ShortlistId,
} from 'shared/generated/graphql';
import { trackEvent } from 'shared/lib/analytics';
import { getBerlinDay, WEEK_DAYS } from 'shared/lib/openingHours';
import { setUser } from 'shared/stores/auth';
import { useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { openMap } from 'shared/stores/lastMap';
import { DetailedPlace } from './DetailedPlace';

vi.mock('shared/lib/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('shared/constants/collections', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  PUBLISHED_COLLECTIONS: [
    { ortsteil: 'kreuzberg', theme: 'work' },
    { ortsteil: 'kreuzberg', theme: 'breakfast-brunch' },
    { ortsteil: 'kreuzberg', theme: 'dog-friendly' },
    { ortsteil: 'friedrichshain', theme: 'work' },
  ],
}));

const unmarked = { __typename: 'CharacteristicData', pressed: false, count: 0 } as const;

// Same Characteristic keys as the production default, so a schema change can't silently drift out of sync.
const zeroCounts = {
  __typename: 'CharacteristicCounts' as const,
  ...(Object.fromEntries(Object.keys(ZERO_CHARACTERISTIC_COUNTS).map((key) => [key, unmarked])) as Record<
    keyof Omit<typeof ZERO_CHARACTERISTIC_COUNTS, '__typename'>,
    typeof unmarked
  >),
};

interface PlaceData {
  characteristicCounts?: CharacteristicCounts | null;
  /** Labels in catalogue order. */
  features?: string[] | null;
  /** By id, for when the id matters. */
  featureIds?: string[];
  ortsteil?: string | null;
  averageRating?: number;
  additionalInfo?: Record<string, Array<Record<string, boolean>>> | null;
  businessStatus?: BusinessStatus;
  neighborhood?: string;
  images?: string[];
  address?: string;
  description?: string;
  ratingCount?: number;
  googleId?: string | null;
  openingHours?: Array<{ __typename: 'OpeningHour'; day: string; hours: string }>;
}

const place = (
  placeId: string,
  name: string,
  {
    characteristicCounts = zeroCounts,
    featureIds,
    features = featureIds ?? [],
    ortsteil = null,
    averageRating = 0,
    additionalInfo = null,
    businessStatus = BusinessStatus.OPERATIONAL,
    neighborhood = '',
    images = [],
    openingHours = [],
    address = '',
    description = '',
    ratingCount = 0,
    googleId = null,
  }: PlaceData = {},
): PlaceQuery =>
  ({
    __typename: 'Query',
    place: {
      __typename: 'Place',
      id: placeId,
      geometry: { __typename: 'Geometry', type: 'Point', coordinates: [13.4, 52.5] },
      properties: {
        __typename: 'PlaceProperties',
        id: placeId,
        name,
        description,
        address,
        images,
        instagram: null,
        averageRating,
        isFavorite: false,
        neighborhood,
        ortsteil: ortsteil && { __typename: 'Ortsteil', id: ortsteil },
        ratingCount,
        googleId,
        businessStatus,
        openingHours,
        additionalInfo,
        features:
          features?.map((label) => ({ __typename: 'Feature', id: featureIds ? label : `id-${label}`, label })) ?? null,
        phone: null,
        website: null,
        characteristicCounts,
      },
    },
  }) as unknown as PlaceQuery;

const reviews = (placeId: string, ownRating?: number): PlaceReviewsQuery => ({
  __typename: 'Query',
  placeReviews: {
    __typename: 'PlaceReviews',
    id: placeId,
    reviews: ownRating
      ? [
          {
            __typename: 'Review',
            id: `review-${placeId}`,
            text: null,
            userId: 'guest-1',
            userName: 'Guest',
            userAvatar: null,
            createdAt: '2026-09-01T00:00:00.000Z',
            userRating: ownRating,
            characteristics: [],
            isOwnReview: true,
            photoNumbers: [],
            isGoogleReview: false,
          },
        ]
      : [],
  },
});

const placeMock = (placeId: string, name: string, data?: PlaceData): MockedResponse => ({
  request: { query: PlaceDocument, variables: { placeId } },
  result: { data: place(placeId, name, data) },
});

const reviewsMock = (
  placeId: string,
  { ownRating, delay = 0 }: { ownRating?: number; delay?: number } = {},
): MockedResponse => ({
  request: { query: PlaceReviewsDocument, variables: { placeId } },
  delay,
  result: { data: reviews(placeId, ownRating) },
});

const failingReviewsMock = (placeId: string): MockedResponse => ({
  request: { query: PlaceReviewsDocument, variables: { placeId } },
  error: new Error('Network down'),
});

/** No Collection has Places, for the tests that aren't about them. */
const noCollectionsMock: MockedResponse = {
  request: { query: CollectionTotalsDocument },
  maxUsageCount: Number.POSITIVE_INFINITY,
  result: { data: { collections: [] } },
};

/** Nor are there Places nearby: PlacePage.test.tsx is about those. */
const noNearbyPlacesMock: MockedResponse = {
  request: { query: NearbyPlacesDocument },
  variableMatcher: () => true,
  maxUsageCount: Number.POSITIVE_INFINITY,
  result: { data: { nearbyPlaces: [] } },
};

/** A stand-in for the browser's viewport check: the test says when the block becomes visible. */
let reportVisibility: (isIntersecting: boolean) => void = () => {};

class FakeIntersectionObserver {
  constructor(callback: IntersectionObserverCallback) {
    reportVisibility = (isIntersecting) => {
      const entry: Partial<IntersectionObserverEntry> = { isIntersecting };
      callback([entry as IntersectionObserverEntry], this as unknown as IntersectionObserver);
    };
  }

  observe() {}

  unobserve() {}

  disconnect() {
    reportVisibility = () => {};
  }
}

/** jsdom has none, and the full-screen view measures itself with it. */
class FakeResizeObserver {
  observe() {}

  unobserve() {}

  disconnect() {}
}

let apolloClient: ApolloClient<object>;

const CaptureClient = () => {
  apolloClient = useApolloClient();
  return null;
};

/** The address, and what the link to it says about the visit. */
const LocationProbe = () => {
  const { pathname, search, state } = useLocation();
  return (
    <p data-testid="location">
      {pathname + search} {JSON.stringify(state)}
    </p>
  );
};

const renderPlacePage = (mocks: MockedResponse[], placeId: string) => {
  const page = (id: string) => (
    <MockedProvider mocks={[...mocks, noCollectionsMock, noNearbyPlacesMock]}>
      <MemoryRouter>
        <CaptureClient />
        <LocationProbe />
        <DetailedPlace placeId={id} notFound={<p>Not found</p>} />
      </MemoryRouter>
    </MockedProvider>
  );
  const view = render(page(placeId));
  // The Place page stays mounted on in-app navigation; only its placeId changes.
  const navigateTo = (id: string) => {
    view.rerender(page(id));
  };
  return { navigateTo };
};

const changeButton = () => screen.queryByRole('button', { name: 'change' });

/** The block in its "Your rating: N · change" state. */
const ratedBlock = async () => (await screen.findByRole('button', { name: 'change' })).closest('section');

const beansHeading = () => screen.queryByRole('heading', { name: 'Been here? Rate it' });

const findBeansHeading = async () => await screen.findByRole('heading', { name: 'Been here? Rate it' });

const trackedEvents = (name: string) => vi.mocked(trackEvent).mock.calls.filter(([eventName]) => eventName === name);

describe('DetailedPlace rate block', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    setUser(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.mocked(trackEvent).mockClear();
  });

  it('waits for the next Place’s own Review and opens with its Rating', async () => {
    const { navigateTo } = renderPlacePage(
      [
        placeMock('a', 'Bonanza'),
        reviewsMock('a'),
        placeMock('b', 'Five Elephant'),
        reviewsMock('b', { ownRating: 4, delay: 50 }),
      ],
      'a',
    );
    expect(await findBeansHeading()).toBeInTheDocument();

    navigateTo('b');
    await screen.findByText('Five Elephant');

    expect(changeButton()).not.toBeInTheDocument();
    expect(beansHeading()).not.toBeInTheDocument();

    expect(await ratedBlock()).toHaveTextContent('Your rating: 4');
    // Opened straight in the rated state, not the beans first.
    expect(beansHeading()).not.toBeInTheDocument();
    act(() => {
      reportVisibility(true);
    });
    expect(trackedEvents('rate_block_view')).toEqual([
      ['rate_block_view', { place_id: 'b', actor: 'guest', has_rating: true }],
    ]);
  });

  it('keeps the same block through a refetch of the Place’s Reviews', async () => {
    renderPlacePage(
      [
        placeMock('a', 'Bonanza'),
        reviewsMock('a', { ownRating: 3 }),
        placeMock('a', 'Bonanza'),
        reviewsMock('a', { ownRating: 3, delay: 50 }),
      ],
      'a',
    );
    const block = await ratedBlock();
    act(() => {
      reportVisibility(true);
    });

    // What signing in does. Apollo keeps the Reviews on screen while it refetches, so this guards the page as a whole;
    // the latch for a refetch that drops them is covered in useShowsRateBlock.test.ts.
    await act(async () => {
      await apolloClient.resetStore();
    });

    expect(await ratedBlock()).toBe(block);
    expect(trackedEvents('rate_block_view')).toHaveLength(1);
  });

  it('still shows the block when the next Place’s Reviews fail to load', async () => {
    const { navigateTo } = renderPlacePage(
      [placeMock('a', 'Bonanza'), reviewsMock('a'), placeMock('b', 'Five Elephant'), failingReviewsMock('b')],
      'a',
    );
    await findBeansHeading();

    navigateTo('b');

    expect(await screen.findByText('Five Elephant')).toBeInTheDocument();
    expect(await findBeansHeading()).toBeInTheDocument();
  });

  it('starts the Characteristic questions from zero counts when characteristicCounts is null', async () => {
    renderPlacePage(
      [placeMock('a', 'Bonanza', { characteristicCounts: null }), reviewsMock('a', { ownRating: 4 })],
      'a',
    );

    await ratedBlock();

    // None of the Characteristics count as pressed, so the block still asks about them.
    expect(await screen.findByText('Delicious filter coffee?')).toBeInTheDocument();
  });
});

describe('DetailedPlace Features', () => {
  // Google's own spelling and order: categories as they come, duplicates in meaning included.
  const additionalInfo: PlaceData['additionalInfo'] = {
    'Service options': [{ Takeaway: true }, { 'Dine-in': true }, { Delivery: false }],
    Amenities: [{ 'Wi-Fi': true }, { 'Free Wi-Fi': true }],
    Payments: [{ 'Credit cards': true }],
  };
  const allDetails = ['Takeaway', 'Dine-in', 'Wi-Fi', 'Free Wi-Fi', 'Credit cards'];

  const itemsOf = (listName: string) => {
    const list = screen.queryByRole('list', { name: listName });
    return (
      list &&
      within(list)
        .getAllByRole('listitem')
        .map((item) => item.textContent)
    );
  };

  const showAllButton = () => screen.queryByRole('button', { name: 'Show all details' });

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    setUser(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the Features first and opens and closes the full Google list under them', async () => {
    const user = userEvent.setup();
    renderPlacePage(
      [placeMock('a', 'Bonanza', { features: ['Wi-Fi', 'Lunch'], additionalInfo }), reviewsMock('a')],
      'a',
    );

    const toggle = await screen.findByRole('button', { name: 'Show all details' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(itemsOf('Features')).toEqual(['Wi-Fi', 'Lunch']);
    expect(itemsOf('All details')).toBeNull();

    await user.click(toggle);

    expect(screen.getByRole('button', { name: 'Show fewer details' })).toHaveAttribute('aria-expanded', 'true');
    expect(itemsOf('Features')).toEqual(['Wi-Fi', 'Lunch']);
    expect(itemsOf('All details')).toEqual(allDetails);
    expect(
      screen
        .getByRole('list', { name: 'Features' })
        .compareDocumentPosition(screen.getByRole('list', { name: 'All details' })),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

    await user.click(screen.getByRole('button', { name: 'Show fewer details' }));

    expect(showAllButton()).toHaveAttribute('aria-expanded', 'false');
    expect(itemsOf('All details')).toBeNull();
  });

  it.each([
    ['empty', []],
    ['null', null],
  ])('shows the full Google list at once when Features are %s', async (_, features) => {
    renderPlacePage([placeMock('a', 'Bonanza', { features, additionalInfo }), reviewsMock('a')], 'a');

    expect(await screen.findByRole('list', { name: 'All details' })).toBeInTheDocument();
    expect(itemsOf('All details')).toEqual(allDetails);
    expect(itemsOf('Features')).toBeNull();
    expect(screen.queryByRole('button', { name: /details/ })).not.toBeInTheDocument();
  });

  it('shows no block when the Place has neither Features nor Amenities', async () => {
    renderPlacePage(
      [
        placeMock('a', 'Bonanza', { features: [], additionalInfo: { Payments: [{ Cheques: false }] } }),
        reviewsMock('a'),
      ],
      'a',
    );

    await findBeansHeading();

    expect(screen.queryByRole('heading', { name: 'Features' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /details/ })).not.toBeInTheDocument();
  });

  it('closes the full list again on another Place', async () => {
    const user = userEvent.setup();
    const { navigateTo } = renderPlacePage(
      [
        placeMock('a', 'Bonanza', { features: ['Wi-Fi'], additionalInfo }),
        reviewsMock('a'),
        placeMock('b', 'Five Elephant', { features: ['Lunch'], additionalInfo }),
        reviewsMock('b'),
      ],
      'a',
    );
    await screen.findByText('Bonanza');
    navigateTo('b');
    await screen.findByText('Five Elephant');

    // Both Places are cached now, so the page goes from one to the other without its loading state.
    await user.click(screen.getByRole('button', { name: 'Show all details' }));
    navigateTo('a');

    expect(screen.getByText('Bonanza')).toBeInTheDocument();
    expect(showAllButton()).toHaveAttribute('aria-expanded', 'false');
    expect(itemsOf('All details')).toBeNull();
  });
});

describe('DetailedPlace links to more Places', () => {
  const TOTALS: Array<[ortsteil: string, theme: ShortlistId, total: number]> = [
    ['kreuzberg', ShortlistId.work, 26],
    ['kreuzberg', ShortlistId.breakfastBrunch, 43],
    ['kreuzberg', ShortlistId.dogFriendly, 7],
    ['kreuzberg', ShortlistId.outdoorSeating, 40],
    ['friedrichshain', ShortlistId.work, 19],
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
  const ALL_THEMES = ['laptopFriendly', 'wifi', 'breakfastBrunch', 'dogsAllowed', 'outdoorSeating'];
  const IN_KREUZBERG: PlaceData = {
    ortsteil: 'kreuzberg',
    neighborhood: 'Friedrichshain-Kreuzberg',
    featureIds: ALL_THEMES,
  };

  const openPlace = async (data: PlaceData, totals = totalsMock) => {
    renderPlacePage([placeMock('a', 'Bonanza', data), reviewsMock('a'), totals], 'a');
    await findBeansHeading();
    // Lets the counts, or their failure, arrive.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
  };
  const moreLikeThis = () => screen.queryByRole('region', { name: /^More like this/ });
  const linksIn = (element: HTMLElement) =>
    within(element)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]);
  const neighborhoodLink = () => screen.queryByRole('link', { name: /^More places in/ });

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    setUser(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each([4.6, 3.2])(
    'offer the Collections of its Ortsteil that have a page and 8 Places, rated %f itself',
    async (averageRating) => {
      await openPlace({ ...IN_KREUZBERG, averageRating });

      const block = screen.getByRole('region', { name: 'More like this in Kreuzberg' });
      expect(linksIn(block)).toEqual([
        ['Laptop-friendly (26)', '/cafes/kreuzberg/work'],
        ['Breakfast & brunch (43)', '/cafes/kreuzberg/breakfast-brunch'],
      ]);
      expect(screen.getByRole('list', { name: 'Features' }).compareDocumentPosition(block)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
      expect(neighborhoodLink()).not.toBeInTheDocument();
    },
  );

  it('offer only the themes whose Feature the Place has', async () => {
    await openPlace({ ...IN_KREUZBERG, featureIds: ['wifi', 'breakfastBrunch'] });

    expect(linksIn(screen.getByRole('region', { name: 'More like this in Kreuzberg' }))).toEqual([
      ['Breakfast & brunch (43)', '/cafes/kreuzberg/breakfast-brunch'],
    ]);
  });

  it('tell the Collection that the visit comes from a Place', async () => {
    await openPlace(IN_KREUZBERG);

    await userEvent.click(screen.getByRole('link', { name: 'Laptop-friendly (26)' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/cafes/kreuzberg/work {"source":"place"}');
  });

  it.each<[string, PlaceData]>([
    ['outside the seven Ortsteile', { ...IN_KREUZBERG, ortsteil: null }],
    ['without a theme’s Feature', { ...IN_KREUZBERG, featureIds: ['wifi'] }],
    ['without Features', { ...IN_KREUZBERG, features: null, featureIds: undefined }],
    ['whose only Collection has under 8 Places', { ...IN_KREUZBERG, featureIds: ['dogsAllowed'] }],
  ])('lead to the Neighborhood from a Place %s', async (_, data) => {
    await openPlace(data);

    expect(moreLikeThis()).not.toBeInTheDocument();
    expect(neighborhoodLink()).toHaveAccessibleName('More places in Friedrichshain-Kreuzberg');
    expect(neighborhoodLink()).toHaveAttribute('href', '/neighborhood/friedrichshain-kreuzberg');
  });

  it('leave the Neighborhood to the header of a Place that closed for good', async () => {
    await openPlace({ ortsteil: null, neighborhood: 'Mitte', businessStatus: BusinessStatus.CLOSED_PERMANENTLY });

    expect(screen.getByRole('link', { name: 'Find another place in Mitte' })).toBeInTheDocument();
    expect(neighborhoodLink()).not.toBeInTheDocument();
  });

  it('are absent when there is no Neighborhood either', async () => {
    await openPlace({ ortsteil: null, neighborhood: '', featureIds: ALL_THEMES });

    expect(moreLikeThis()).not.toBeInTheDocument();
    expect(neighborhoodLink()).not.toBeInTheDocument();
  });

  it('are left out when the counts fail to load, and the page stays', async () => {
    await openPlace(IN_KREUZBERG, { request: { query: CollectionTotalsDocument }, error: new Error('down') });

    expect(screen.getByRole('heading', { level: 1, name: 'Bonanza' })).toBeInTheDocument();
    expect(moreLikeThis()).not.toBeInTheDocument();
    expect(neighborhoodLink()).not.toBeInTheDocument();
  });
});

describe('DetailedPlace facts and actions', () => {
  const todayHours = () => [
    { __typename: 'OpeningHour' as const, day: getBerlinDay(new Date()), hours: 'Open 24 hours' },
  ];
  const FULL: PlaceData = {
    averageRating: 4.5,
    ratingCount: 12,
    address: 'Teststr. 1, 10999',
    neighborhood: 'Mitte',
    description: 'A quiet room.',
    googleId: 'ChIJ1',
    characteristicCounts: { ...zeroCounts, freeWifi: { ...unmarked, count: 7 } },
  };
  const facts = () => screen.getByRole('heading', { level: 1 }).parentElement!;
  const rateButton = () => within(facts()).getByRole('button', { name: /^(Rate|Your rating: \d)$/ });
  const saveButton = (name: string) => screen.getByRole('button', { name });

  const openPlace = async (data: PlaceData, ownRating?: number) => {
    renderPlacePage([placeMock('a', 'Bonanza', data), reviewsMock('a', { ownRating })], 'a');
    await (ownRating ? ratedBlock() : findBeansHeading());
  };

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    // jsdom has no scrolling.
    Element.prototype.scrollIntoView = vi.fn();
    setUser(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.mocked(trackEvent).mockClear();
    useGuestFavoritesStore.setState({ ids: [] });
  });

  it('come in the order of what matters, then the rate block and the rest', async () => {
    await openPlace({ ...FULL, features: ['Wi-Fi'], openingHours: todayHours() });

    const inOrder = [
      screen.getByRole('img', { name: 'Bonanza image 1' }),
      screen.getByRole('heading', { level: 1, name: 'Bonanza' }),
      screen.getByText('4.5'),
      screen.getByText('(12 ratings)'),
      screen.getByText('Today: Open 24 hours'),
      screen.getByRole('link', { name: 'Mitte' }),
      screen.getByRole('button', { name: 'Share' }),
      screen.getByRole('button', { name: 'Directions' }),
      screen.getByText('A quiet room.'),
      within(facts()).getByText('7'),
      screen.getByRole('heading', { name: 'Been here? Rate it' }),
      screen.getByRole('heading', { name: 'Place info' }),
      screen.getByRole('heading', { name: 'Opening hours' }),
      screen.getByRole('heading', { name: 'Reviews' }),
      screen.getByRole('heading', { name: 'Features' }),
    ];
    inOrder.slice(1).forEach((element, index) => {
      expect(inOrder[index].compareDocumentPosition(element)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(screen.getByRole('link', { name: 'Mitte' })).toHaveAttribute('href', '/neighborhood/mitte');
    expect(screen.getByRole('link', { name: 'Mitte' }).parentElement).toHaveTextContent('Teststr. 1, 10999 · Mitte');
  });

  it('leave out what is not known', async () => {
    await openPlace({});

    expect(facts()).toHaveTextContent(/^Bonanza\s?No ratings yet — be the first\s?Share\s?Directions\s?Save\s?Rate$/);
    expect(screen.queryByRole('heading', { name: 'Opening hours' })).not.toBeInTheDocument();
  });

  it('lead to the way there, and close its menu on the way to another Place', async () => {
    const { navigateTo } = renderPlacePage(
      [placeMock('a', 'Bonanza', FULL), reviewsMock('a'), placeMock('b', 'Five Elephant', FULL), reviewsMock('b')],
      'a',
    );
    await findBeansHeading();
    navigateTo('b');
    await screen.findByRole('heading', { level: 1, name: 'Five Elephant' });
    // From the cache from now on, so the page goes straight from one Place to the other.
    navigateTo('a');

    await userEvent.click(screen.getByRole('button', { name: 'Directions' }));
    const link = screen.getByRole<HTMLAnchorElement>('link', { name: 'Google Maps' });
    expect(new URL(link.href).searchParams.get('destination')).toBe('Bonanza, Teststr. 1, 10999');

    navigateTo('b');
    expect(screen.queryByRole('link', { name: 'Google Maps' })).not.toBeInTheDocument();
  });

  it('offer no address of another Place to copy by hand', async () => {
    const { navigateTo } = renderPlacePage(
      [placeMock('a', 'Bonanza', FULL), reviewsMock('a'), placeMock('b', 'Five Elephant', FULL), reviewsMock('b')],
      'b',
    );
    await findBeansHeading();
    navigateTo('a');
    await screen.findByRole('heading', { level: 1, name: 'Bonanza' });
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    await user.click(screen.getByRole('button', { name: 'Share' }));
    expect(await screen.findByRole('textbox', { name: 'Link' })).toHaveValue('https://3welle.com/place/a');

    // From the cache, so the page goes straight from one Place to the other.
    navigateTo('b');
    expect(screen.queryByRole('textbox', { name: 'Link' })).not.toBeInTheDocument();
  });

  it('share the Place', async () => {
    const share = vi.fn<Navigator['share']>().mockResolvedValue();
    Object.defineProperty(navigator, 'share', { configurable: true, value: share });
    await openPlace(FULL);

    await userEvent.click(screen.getByRole('button', { name: 'Share' }));

    expect(share.mock.calls).toEqual([[{ title: 'Bonanza', url: 'https://3welle.com/place/a' }]]);
    Reflect.deleteProperty(navigator, 'share');
  });

  it('say whether the Place is saved', async () => {
    await openPlace(FULL);

    await userEvent.click(saveButton('Save'));
    expect(saveButton('Saved')).toBeInTheDocument();

    await userEvent.click(saveButton('Saved'));
    expect(saveButton('Save')).toBeInTheDocument();
  });

  it('take a person to the beans, counted once', async () => {
    await openPlace(FULL);

    await userEvent.click(rateButton());

    expect(screen.getByRole('radio', { name: '1 of 5' })).toHaveFocus();
    expect(trackedEvents('rate_place_click')).toHaveLength(1);
  });

  it('say the person’s Rating', async () => {
    await openPlace(FULL, 4);

    expect(rateButton()).toHaveTextContent('Your rating: 4');
  });

  it('take a person to the beans also when the rate block comes after the press', async () => {
    renderPlacePage([placeMock('a', 'Bonanza', FULL), reviewsMock('a', { delay: 100 })], 'a');
    await screen.findByRole('heading', { level: 1 });
    expect(beansHeading()).not.toBeInTheDocument();

    await userEvent.click(rateButton());
    await findBeansHeading();

    expect(screen.getByRole('radio', { name: '1 of 5' })).toHaveFocus();
  });

  it('take nobody to the beans of another Place than the one asked for', async () => {
    const { navigateTo } = renderPlacePage(
      [
        placeMock('a', 'Bonanza', FULL),
        reviewsMock('a', { delay: 100_000 }),
        placeMock('b', 'Five Elephant', FULL),
        reviewsMock('b'),
      ],
      'a',
    );
    await screen.findByRole('heading', { level: 1, name: 'Bonanza' });
    await userEvent.click(rateButton());

    navigateTo('b');
    await findBeansHeading();

    expect(screen.getByRole('radio', { name: '1 of 5' })).not.toHaveFocus();
  });
});

describe('Opening hours on the Place page', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    setUser(null);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("say whether it is open, today's hours and the week, by the day in Berlin", async () => {
    // Still Monday in UTC, already Tuesday in Berlin.
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-04T23:30:00Z') });
    const openingHours = WEEK_DAYS.map((day) => ({
      __typename: 'OpeningHour' as const,
      day,
      hours: day === 'Tuesday' ? '10 AM to 1 PM, 2 to 6 PM' : '8 AM to 5 PM',
    }));
    renderPlacePage([placeMock('a', 'Bonanza', { openingHours }), reviewsMock('a')], 'a');
    await findBeansHeading();

    // Once on the page: the block of the opening hours leaves it to the facts.
    expect(screen.getByText('Closed · opens 10 AM')).toBeInTheDocument();
    expect(screen.getByText('Today: 10 AM to 1 PM, 2 to 6 PM')).toBeInTheDocument();
    expect(screen.getByText('Today:').parentElement).toHaveTextContent('Today: 10 AM to 1 PM, 2 to 6 PM');

    await userEvent.click(screen.getByRole('button', { name: 'Show all days schedule' }));

    expect(screen.getByText('Tue').parentElement).toHaveClass('today');
    expect(screen.getByText('Mon').parentElement).not.toHaveClass('today');
    expect(screen.getByText('Hours may differ on public holidays')).toBeInTheDocument();
  });
});

describe('DetailedPlace of a closed Place', () => {
  const openPlace = async (businessStatus: BusinessStatus, neighborhood = 'Mitte') => {
    const openingHours = [{ __typename: 'OpeningHour' as const, day: getBerlinDay(new Date()), hours: '8 AM to 6 PM' }];
    renderPlacePage([placeMock('a', 'Bonanza', { businessStatus, neighborhood, openingHours }), reviewsMock('a')], 'a');
    await findBeansHeading();
    return screen.getByRole('heading', { level: 1 });
  };
  const neighborhoodLink = () => screen.queryByRole('link', { name: 'Find another place in Mitte' });

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    setUser(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('says that it closed for good, leads to its Neighborhood and can still be rated', async () => {
    const heading = await openPlace(BusinessStatus.CLOSED_PERMANENTLY);

    expect(heading).toHaveAccessibleName('Bonanza Permanently closed');
    expect(neighborhoodLink()).toHaveAttribute('href', '/neighborhood/mitte');
    expect(screen.queryByText(/8 AM to 6 PM|^Open now|^Closed/)).not.toBeInTheDocument();
    expect(beansHeading()).toBeInTheDocument();
  });

  it('has no link when it closed for good and has no Neighborhood', async () => {
    await openPlace(BusinessStatus.CLOSED_PERMANENTLY, '');

    expect(screen.queryByRole('link', { name: /^Find another place/ })).not.toBeInTheDocument();
  });

  it('says that it is closed for now', async () => {
    const heading = await openPlace(BusinessStatus.CLOSED_TEMPORARILY);

    expect(heading).toHaveAccessibleName('Bonanza Temporarily closed');
    expect(neighborhoodLink()).not.toBeInTheDocument();
    expect(screen.queryByText(/8 AM to 6 PM|^Open now|^Closed/)).not.toBeInTheDocument();
    expect(beansHeading()).toBeInTheDocument();
  });

  it('says nothing of the kind about an open one', async () => {
    const heading = await openPlace(BusinessStatus.OPERATIONAL);

    expect(heading).toHaveAccessibleName('Bonanza');
    expect(neighborhoodLink()).not.toBeInTheDocument();
    expect(screen.getByText('Today: 8 AM to 6 PM')).toBeInTheDocument();
  });
});

describe('DetailedPlace Place photos', () => {
  const CDN = 'https://ik.imagekit.io/bdga8gpws';
  const PLACEHOLDER = '/places-images/default-place-img.jpg';

  const placePhotos = () => screen.getAllByRole('img', { name: /^Bonanza image/ });
  const photoUrls = () => placePhotos().map((img) => img.getAttribute('src'));
  const fullScreen = () => screen.queryByRole('dialog', { name: 'Lightbox' });
  const arrows = () => screen.queryAllByRole('button', { name: /^(Previous|Next)( image)?$/ });

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const openPlace = async (images: string[]) => {
    const page = renderPlacePage(
      [placeMock('a', 'Bonanza', { images }), reviewsMock('a'), placeMock('b', 'Five Elephant'), reviewsMock('b')],
      'a',
    );
    await screen.findByRole('heading', { name: 'Bonanza' });
    return page;
  };

  it('shows main.jpg of a Place without a list of Place photos, and opens it on the whole screen', async () => {
    await openPlace([]);

    expect(photoUrls()).toEqual([`${CDN}/places-main-img/a/main.jpg`]);
    expect(arrows()).toHaveLength(0);

    await userEvent.click(placePhotos()[0]);
    expect(fullScreen()).toBeInTheDocument();
    expect(arrows()).toHaveLength(0);
  });

  it('shows the placeholder, which does not open, when main.jpg is missing', async () => {
    await openPlace([]);

    fireEvent.error(placePhotos()[0]);

    expect(photoUrls()).toEqual([PLACEHOLDER]);
    await userEvent.click(placePhotos()[0]);
    expect(fullScreen()).not.toBeInTheDocument();
  });

  it('opens main.jpg of a Place again after a visit to one without it', async () => {
    const { navigateTo } = await openPlace([]);
    navigateTo('b');
    fireEvent.error(await screen.findByRole('img', { name: 'Five Elephant image 1' }));

    // From the cache, so the page goes straight from one Place to the other.
    navigateTo('a');
    await userEvent.click(placePhotos()[0]);

    expect(fullScreen()).toBeInTheDocument();
  });

  it('shows only the Place photos of the list when there is one', async () => {
    await openPlace(['places-main-img/a/front.jpg', 'places-main-img/a/inside.jpg']);

    expect(photoUrls()).toEqual([`${CDN}/places-main-img/a/front.jpg`, `${CDN}/places-main-img/a/inside.jpg`]);
    await userEvent.click(placePhotos()[1]);
    expect(fullScreen()).toBeInTheDocument();
    expect(arrows()).not.toHaveLength(0);
  });
});

describe('DetailedPlace on the map', () => {
  it('opens the map at the address of this one Place', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    renderPlacePage([placeMock('a', 'Bonanza'), reviewsMock('a')], 'a');

    await userEvent.click(await screen.findByRole('button', { name: 'Show on 3.Welle map' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/?place=a null');
    vi.unstubAllGlobals();
  });
});

describe('DetailedPlace way back to the map', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    openMap('/?rating=4');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    openMap('/');
  });

  it('leads to the main page as it was left, without a reload', async () => {
    renderPlacePage([placeMock('a', 'Bonanza'), reviewsMock('a')], 'a');

    const link = await screen.findByRole('link', { name: 'Back to map' });
    expect(link).toHaveAttribute('href', '/?rating=4');
    // The browser would follow a click that the router hasn't taken over.
    expect(fireEvent.click(link)).toBe(false);
  });

  it('is the same when the Place fails to load', async () => {
    renderPlacePage(
      [{ request: { query: PlaceDocument, variables: { placeId: 'a' } }, error: new Error('down') }],
      'a',
    );

    expect(await screen.findByRole('link', { name: 'Back to Map' })).toHaveAttribute('href', '/?rating=4');
  });
});
