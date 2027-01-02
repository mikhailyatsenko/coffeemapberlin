import { ApolloClient, ApolloLink, ApolloProvider, InMemoryCache, Observable } from '@apollo/client';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ZERO_CHARACTERISTIC_COUNTS } from 'shared/constants';
import { setUser } from 'shared/stores/auth';
import { type User } from 'shared/stores/auth/types';
import { useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { setPlaces, usePlacesStore } from 'shared/stores/places';
import { type Place } from 'shared/stores/places/types';
import PlacePage from './PlacePage';

vi.mock('shared/lib/analytics', () => ({ trackEvent: vi.fn() }));
vi.mock('shared/constants/collections', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  PUBLISHED_COLLECTIONS: [{ ortsteil: 'kreuzberg', theme: 'work' }],
}));

interface PlaceData {
  businessStatus?: 'OPERATIONAL' | 'CLOSED_PERMANENTLY';
  ortsteil?: string;
  ownText?: string;
}

/** A card's Place, so many degrees north of the Place whose page is open: a thousandth is 111 m. */
const nearby = (id: string, name: string, north: number) => ({
  __typename: 'Place',
  id,
  type: 'Feature',
  geometry: { __typename: 'Geometry', type: 'Point', coordinates: [13.4, 52.5 + north] },
  properties: {
    __typename: 'PlaceProperties',
    id,
    name,
    description: '',
    address: 'Oranienstr. 1, 10999 Berlin',
    image: 'main.jpg',
    instagram: '',
    averageRating: 4.5,
    ratingCount: 12,
    favoriteCount: 0,
    isFavorite: false,
    ownRating: null,
    openingHours: [],
    googleId: null,
    neighborhood: 'Mitte',
    shortlistIds: [],
  },
});

// Not in order of distance or name, so that an order of the site's own would show.
const FOUR = [
  nearby('b', 'Five Elephant', 0.004),
  nearby('c', 'Bonanza', 0.001),
  nearby('d', 'The Barn', 0.02),
  nearby('e', 'Anna Blume', 0.003),
];

const scrollTo = vi.fn();

let places: Record<string, PlaceData>;
let nearbyAnswer: Array<ReturnType<typeof nearby>> | 'fails';
let isHolding: Record<string, boolean>;
let asked: string[];
let held: Array<() => void>;

const placeAnswer = (id: string) => {
  const { businessStatus = 'OPERATIONAL', ortsteil } = places[id] ?? {};
  return {
    place: {
      __typename: 'Place',
      id,
      geometry: { __typename: 'Geometry', type: 'Point', coordinates: [13.4, 52.5] },
      properties: {
        __typename: 'PlaceProperties',
        id,
        name: `Place ${id}`,
        description: '',
        address: '',
        images: [],
        instagram: null,
        averageRating: 4,
        ratingCount: 3,
        isFavorite: false,
        neighborhood: 'Mitte',
        ortsteil: ortsteil ? { __typename: 'Ortsteil', id: ortsteil } : null,
        googleId: null,
        businessStatus,
        openingHours: [],
        additionalInfo: null,
        features: [{ __typename: 'Feature', id: 'laptopFriendly', label: 'Laptop-friendly' }],
        phone: null,
        website: null,
        characteristicCounts: {
          ...Object.fromEntries(
            Object.keys(ZERO_CHARACTERISTIC_COUNTS).map((key) => [
              key,
              { __typename: 'CharacteristicData', pressed: false, count: 0 },
            ]),
          ),
          __typename: 'CharacteristicCounts',
        },
      },
    },
  };
};

const reviewsAnswer = (id: string) => ({
  placeReviews: {
    __typename: 'PlaceReviews',
    id,
    reviews: places[id]?.ownText
      ? [
          {
            __typename: 'Review',
            id: `review-${id}`,
            text: places[id].ownText,
            userId: 'user-1',
            userName: 'A User',
            userAvatar: null,
            createdAt: '2026-09-01T00:00:00.000Z',
            userRating: 4,
            characteristics: [],
            isOwnReview: true,
            photoNumbers: [],
            isGoogleReview: false,
          },
        ]
      : [],
  },
});

const answer = (name: string, placeId: string): Record<string, unknown> => {
  switch (name) {
    case 'Place':
      return placeAnswer(placeId);
    case 'PlaceReviews':
      return reviewsAnswer(placeId);
    case 'NearbyPlaces':
      if (nearbyAnswer === 'fails') throw new Error('Network down');
      return { nearbyPlaces: nearbyAnswer };
    case 'CollectionTotals':
      return {
        collections: [
          {
            __typename: 'CollectionTotal',
            ortsteil: { __typename: 'Ortsteil', id: 'kreuzberg' },
            theme: 'work',
            total: 26,
          },
        ],
      };
    case 'ToggleFavorite':
      return { toggleFavorite: true };
    default:
      return { favoritePlaces: [] };
  }
};

const link = new ApolloLink(
  ({ operationName, variables }) =>
    new Observable((observer) => {
      asked.push(operationName);
      const send = () => {
        try {
          observer.next({ data: answer(operationName, variables.placeId as string) });
          observer.complete();
        } catch (error) {
          observer.error(error);
        }
      };
      if (isHolding[operationName]) held.push(send);
      else setTimeout(send);
    }),
);

const Controls = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <>
      <button
        onClick={() => {
          navigate(-1);
        }}
      >
        Browser back
      </button>
      <p data-testid="path">{pathname}</p>
    </>
  );
};

const openPlace = async (id = 'a') => {
  const client = new ApolloClient({ link, cache: new InMemoryCache() });
  render(
    <ApolloProvider client={client}>
      <MemoryRouter initialEntries={[`/place/${id}`]}>
        <Controls />
        <Routes>
          <Route path="/place/:id" element={<PlacePage notFound={<p>Not found</p>} />} />
        </Routes>
      </MemoryRouter>
    </ApolloProvider>,
  );
  // The name of a closed Place says so too.
  await screen.findByRole('heading', { level: 1, name: new RegExp(`^Place ${id}`) });
};

const block = () => screen.queryByRole('region', { name: 'Nearby' });
const findCards = async () => within(await screen.findByRole('region', { name: 'Nearby' })).getAllByRole('article');
const collectionLink = () => screen.queryByRole('link', { name: 'Laptop-friendly (26)' });

beforeEach(() => {
  places = { a: { ortsteil: 'kreuzberg' } };
  nearbyAnswer = FOUR;
  isHolding = {};
  asked = [];
  held = [];
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  scrollTo.mockClear();
  vi.stubGlobal('scrollTo', scrollTo);
  setUser(null);
  useGuestFavoritesStore.setState({ ids: [], infoShown: true });
  setPlaces([]);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Places nearby on a Place page', () => {
  it.each([
    ['cards', 1440],
    ['rows', 390],
  ])('come in the order of the server, each with its distance from here, as %s', async (_, width) => {
    vi.stubGlobal('innerWidth', width);
    await openPlace();

    const cards = await findCards();

    expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual([
      'Five Elephant',
      'Bonanza',
      'The Barn',
      'Anna Blume',
    ]);
    ['440 m from here', '110 m from here', '2.2 km from here', '330 m from here'].forEach((distance, index) => {
      expect(cards[index]).toHaveTextContent(distance);
    });
    expect(within(cards[0]).getByRole('link', { name: 'Five Elephant' })).toHaveAttribute('href', '/place/b');
    expect(cards[0]).toHaveTextContent('4.5(12 ratings)');
  });

  it('load their photos only near the screen', async () => {
    await openPlace();

    (await findCards()).forEach((card) => {
      expect(card.querySelector('img')).toHaveAttribute('loading', 'lazy');
    });
  });

  it('are as many as the server gives', async () => {
    nearbyAnswer = FOUR.slice(0, 2);
    await openPlace();

    expect(await findCards()).toHaveLength(2);
  });

  it.each<[string, typeof nearbyAnswer]>([
    ['there are none', []],
    ['the query fails', 'fails'],
  ])('are left out when %s, and the links to Collections stay', async (_, nearbyPlaces) => {
    nearbyAnswer = nearbyPlaces;
    await openPlace();

    await waitFor(() => {
      expect(screen.queryByText('Nearby')).not.toBeInTheDocument();
    });
    expect(asked).toContain('NearbyPlaces');
    expect(await screen.findByRole('region', { name: 'More like this in Kreuzberg' })).toContainElement(
      collectionLink(),
    );
  });

  it('come before the links to Collections', async () => {
    await openPlace();
    await findCards();

    const link = await screen.findByRole('link', { name: 'Laptop-friendly (26)' });
    expect(block()?.compareDocumentPosition(link)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('are asked for only after the Reviews, and hold up nothing', async () => {
    isHolding = { PlaceReviews: true, NearbyPlaces: true };
    await openPlace();
    expect(await screen.findByRole('link', { name: 'Laptop-friendly (26)' })).toBeInTheDocument();
    expect(asked).not.toContain('NearbyPlaces');

    act(() => {
      held.forEach((send) => {
        send();
      });
    });

    expect(await screen.findByRole('heading', { name: 'Been here? Rate it' })).toBeInTheDocument();
    await waitFor(() => {
      expect(asked).toContain('NearbyPlaces');
    });
    // Their room is kept, unnoticed by a screen reader.
    expect(screen.getByText('Nearby')).toBeInTheDocument();
    expect(block()).not.toBeInTheDocument();
  });

  it('are there for a Place that closed for good', async () => {
    places.a = { businessStatus: 'CLOSED_PERMANENTLY' };
    await openPlace();

    expect(await findCards()).toHaveLength(4);
  });

  it('open at the top and with a clean form, whatever was being edited before', async () => {
    places.a = { ownText: 'Lovely flat white' };
    await openPlace();
    await userEvent.click(await screen.findByRole('button', { name: /edit/i }));
    await userEvent.type(screen.getByRole('textbox'), ', and quiet');
    expect(scrollTo).not.toHaveBeenCalled();

    await userEvent.click(within((await findCards())[0]).getByRole('link', { name: 'Five Elephant' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Place b' })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith(0, 0);
    await screen.findByRole('heading', { name: 'Been here? Rate it' });
    expect(screen.getByRole('textbox')).toHaveValue('');
  });

  it('leave the scroll to the browser on the way back, with the whole page there at once', async () => {
    await openPlace();
    await userEvent.click(within((await findCards())[0]).getByRole('link', { name: 'Five Elephant' }));
    await screen.findByRole('heading', { level: 1, name: 'Place b' });
    scrollTo.mockClear();

    act(() => {
      screen.getByRole('button', { name: 'Browser back' }).click();
    });

    // No waiting: a page that grows later couldn't be scrolled to where the person was.
    expect(screen.getByRole('heading', { level: 1, name: 'Place a' })).toBeInTheDocument();
    expect(within(block()!).getAllByRole('article')).toHaveLength(4);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('put the card back where it was on the screen when the page above it is shorter on the way back', async () => {
    const scrollBy = vi.fn();
    vi.stubGlobal('scrollBy', scrollBy);
    let top = 300;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, top, 100, 100));
    await openPlace();
    await userEvent.click(within((await findCards())[1]).getByRole('link', { name: 'Bonanza' }));
    await screen.findByRole('heading', { level: 1, name: 'Place c' });

    top = -50;
    await userEvent.click(screen.getByRole('button', { name: 'Browser back' }));

    await waitFor(() => {
      expect(scrollBy).toHaveBeenCalledExactlyOnceWith(0, -350);
    });
    vi.restoreAllMocks();
  });

  it('say which Place each heart is for', async () => {
    await openPlace();
    const [card] = await findCards();

    expect(within(card).getByRole('button')).toHaveAccessibleDescription('Five Elephant');
  });

  it('can be saved by a Guest', async () => {
    await openPlace();
    const [card] = await findCards();

    await userEvent.click(within(card).getByRole('button', { name: 'Add this place to favorites' }));

    expect(within(card).getByRole('button', { name: 'Remove this place from favorites' })).toBeInTheDocument();
    expect(useGuestFavoritesStore.getState().ids).toEqual(['b']);
  });

  it('can be saved by a User, and the map knows', async () => {
    setUser({ id: 'user-1' } as unknown as User);
    setPlaces([FOUR[0] as unknown as Place]);
    await openPlace();
    const [card] = await findCards();

    await userEvent.click(within(card).getByRole('button', { name: 'Add this place to favorites' }));

    expect(await within(card).findByRole('button', { name: 'Remove this place from favorites' })).toBeInTheDocument();
    expect(usePlacesStore.getState().places[0].properties.isFavorite).toBe(true);
  });
});
