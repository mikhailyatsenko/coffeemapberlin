import { type ApolloClient, useApolloClient } from '@apollo/client';
import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ZERO_CHARACTERISTIC_COUNTS } from 'shared/constants';
import {
  BusinessStatus,
  PlaceDocument,
  type PlaceQuery,
  PlaceReviewsDocument,
  type PlaceReviewsQuery,
} from 'shared/generated/graphql';
import { trackEvent } from 'shared/lib/analytics';
import { setUser } from 'shared/stores/auth';
import { DetailedPlace } from './DetailedPlace';

vi.mock('shared/lib/analytics', () => ({ trackEvent: vi.fn() }));

const unmarked = { __typename: 'CharacteristicData', pressed: false, count: 0 } as const;

// Same Characteristic keys as the production default, so a schema change can't silently drift out of sync.
const zeroCounts = {
  __typename: 'CharacteristicCounts',
  ...(Object.fromEntries(Object.keys(ZERO_CHARACTERISTIC_COUNTS).map((key) => [key, unmarked])) as Record<
    keyof Omit<typeof ZERO_CHARACTERISTIC_COUNTS, '__typename'>,
    typeof unmarked
  >),
};

interface PlaceData {
  characteristicCounts?: typeof zeroCounts | null;
  /** Labels in catalogue order. */
  features?: string[] | null;
  additionalInfo?: Record<string, Array<Record<string, boolean>>> | null;
  businessStatus?: BusinessStatus;
  neighborhood?: string;
  openingHours?: Array<{ __typename: 'OpeningHour'; day: string; hours: string }>;
}

const place = (
  placeId: string,
  name: string,
  {
    characteristicCounts = zeroCounts,
    features = [],
    additionalInfo = null,
    businessStatus = BusinessStatus.OPERATIONAL,
    neighborhood = '',
    openingHours = [],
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
        description: '',
        address: '',
        images: [],
        instagram: null,
        averageRating: 0,
        isFavorite: false,
        neighborhood,
        ratingCount: 0,
        googleId: null,
        businessStatus,
        openingHours,
        additionalInfo,
        features: features?.map((label) => ({ __typename: 'Feature', id: `id-${label}`, label })) ?? null,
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
            reviewImages: 0,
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

let apolloClient: ApolloClient<object>;

const CaptureClient = () => {
  apolloClient = useApolloClient();
  return null;
};

const renderPlacePage = (mocks: MockedResponse[], placeId: string) => {
  const page = (id: string) => (
    <MockedProvider mocks={mocks}>
      <MemoryRouter>
        <CaptureClient />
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

describe('DetailedPlace of a closed Place', () => {
  const openPlace = async (businessStatus: BusinessStatus, neighborhood = 'Mitte') => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const openingHours = [{ __typename: 'OpeningHour' as const, day: today, hours: '8 AM to 6 PM' }];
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
    expect(screen.queryByText('8 AM to 6 PM')).not.toBeInTheDocument();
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
    expect(screen.queryByText('8 AM to 6 PM')).not.toBeInTheDocument();
    expect(beansHeading()).toBeInTheDocument();
  });

  it('says nothing of the kind about an open one', async () => {
    const heading = await openPlace(BusinessStatus.OPERATIONAL);

    expect(heading).toHaveAccessibleName('Bonanza');
    expect(neighborhoodLink()).not.toBeInTheDocument();
    expect(screen.getByText('8 AM to 6 PM')).toBeInTheDocument();
  });
});
