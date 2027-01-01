import { ApolloClient, ApolloLink, ApolloProvider, InMemoryCache, Observable } from '@apollo/client';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Link, MemoryRouter, type NavigateFunction, Route, Routes, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDeleteReview } from 'shared/api';
import { clearGuestIdentity, writeGuestIdentity } from 'shared/lib/guest';
import { refreshPlaceLists } from 'shared/lib/placeLists';
import { useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { openMap } from 'shared/stores/lastMap';
import { sendDeletions } from 'shared/stores/pendingDeletions';
import {
  revalidatePlaces,
  setShowFavorites,
  showPlaceOnMap,
  toggleFavorite,
  usePlacesStore,
} from 'shared/stores/places';
import { MainPage } from './MainPage';

/** Stands in for the map: which Places it gets and which set it takes them for. */
vi.mock('widgets/Map', () => ({
  MainMapLazy: ({ placesKey, placeToShow }: { placesKey: string | null; placeToShow: { id: string } | null }) => (
    <output aria-label="Map">{`${placesKey} ${placeToShow?.id ?? 'none'}`}</output>
  ),
}));

const place = (id: string) => ({
  __typename: 'Place',
  id,
  type: 'Feature',
  geometry: { __typename: 'Geometry', type: 'Point', coordinates: [13.4, 52.5] },
  properties: {
    __typename: 'PlaceProperties',
    id,
    name: `Place ${id}`,
    description: '',
    address: '',
    image: '',
    instagram: '',
    averageRating: 4.2,
    ratingCount: 5,
    favoriteCount: 0,
    ownRating: null,
    isFavorite: false,
    googleId: null,
    shortlistIds: [],
    openingHours: [],
    neighborhood: 'Mitte',
  },
});

/** The server's order of the Places; the Filters leave the first three of it. */
let order: string[];
/** The requests for lists, with what they ask for; each answers only in `answer`. */
let pending: Array<{ name: string; answer: (isFailed?: boolean) => void }>;
let asked: string[];

const link = new ApolloLink(
  ({ operationName, variables }) =>
    new Observable((observer) => {
      const respond = (data: Record<string, unknown>) => {
        observer.next({ data });
        observer.complete();
      };
      if (operationName === 'CollectionTotals') {
        respond({ collections: [] });
        return;
      }
      if (operationName === 'DeleteReview') {
        respond({
          deleteReview: { __typename: 'DeleteReviewResult', reviewId: 'review-1', averageRating: 1, ratingCount: 1 },
        });
        return;
      }
      // Never answered: these tests are about the lists.
      if (operationName.startsWith('Place')) return;
      const { offset = 0, limit = order.length } = variables as { offset?: number; limit?: number };
      const ids = operationName === 'GetPlaces' ? order.slice(offset, offset + limit) : order.slice(0, 3);
      const places = ids.map(place);
      const name = `${operationName} ${JSON.stringify(variables)}`;
      asked.push(name);
      pending.push({
        name,
        answer: (isFailed) => {
          if (isFailed) observer.error(new Error('Network down'));
          else if (operationName === 'GetPlaces') {
            respond({ places: { __typename: 'PlacesResult', places, total: order.length } });
          } else respond({ filteredPlaces: { __typename: 'FilteredPlacesResult', places, total: places.length } });
        },
      });
    }),
);

const answerAll = async (isFailed?: boolean) => {
  await act(async () => {
    while (pending.length > 0) {
      pending.shift()!.answer(isFailed);
      await new Promise((resolve) => setTimeout(resolve, 5));
    }
  });
};

const PlacePage = () => {
  const { handleDeleteReview } = useDeleteReview('1');
  return (
    <button
      type="button"
      onClick={() => {
        handleDeleteReview('review-1');
      }}
    >
      Delete
    </button>
  );
};

let client: ApolloClient<object>;
let navigate: NavigateFunction;
const Navigation = () => {
  navigate = useNavigate();
  return <Link to="/place/1">A Place</Link>;
};
const goTo = async (to: string) => {
  act(() => {
    navigate(to);
  });
  // Apollo lets go of the queries of the page a moment after it is gone.
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 5));
  });
};

const openSite = async (path = '/') => {
  client = new ApolloClient({ link, cache: new InMemoryCache() });
  render(
    <ApolloProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Navigation />
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/place/:id" element={<PlacePage />} />
        </Routes>
      </MemoryRouter>
    </ApolloProvider>,
  );
  await answerAll();
  asked = [];
};

/** What a Rating does to the server's order, and then the site. */
const changeOrder = async (ids: string[]) => {
  order = ids;
  await act(async () => {
    refreshPlaceLists(client);
  });
};

const list = () => document.querySelector<HTMLElement>('.virtualizedList')!;
const cards = () => [...list().querySelectorAll('h4')].map((name) => name.textContent?.replace('Place ', ''));
/** The card at the top edge of the list. */
const firstVisible = () =>
  [...list().querySelectorAll('h4')].find(
    (name) => parseFloat(name.closest<HTMLElement>('[style*="top"]')!.style.top) + 108 > list().scrollTop,
  )?.textContent;
const map = () => screen.getByRole('status', { name: 'Map' }).textContent;
const loader = () => document.querySelector('[class*="loader" i]');
const ALL = '{"limit":60,"offset":0}';

describe('MainPage when a Rating has changed the order', () => {
  beforeEach(() => {
    order = ['1', '2', '3', '4', '5'];
    pending = [];
    asked = [];
    vi.stubGlobal('innerWidth', 1440);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 450, 1000));
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(100);
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(100_000);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(1000);
  });

  afterEach(() => {
    cleanup();
    openMap('/?q=another-map');
    openMap('/');
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    sessionStorage.clear();
    revalidatePlaces();
    useGuestFavoritesStore.setState({ ids: [], infoShown: false });
  });

  it('keeps the old list, the map and the Place to show until the new list is there', async () => {
    await openSite();
    act(() => {
      showPlaceOnMap('2');
    });
    const mapBefore = map();
    expect(mapBefore).toContain(' 2');

    await changeOrder(['5', '4', '3', '2', '1']);

    expect(asked).toEqual(['GetPlaces {}']);
    expect(cards()).toEqual(['1', '2', '3', '4', '5']);
    expect(loader()).toBeNull();
    expect(map()).toBe(mapBefore);

    await answerAll();
    expect(cards()).toEqual(['5', '4', '3', '2', '1']);
    expect(map()).toBe(mapBefore);
    expect(asked).toHaveLength(1);
  });

  it('keeps the list of the Filters too, and its new order comes from the server', async () => {
    await openSite('/?rating=4');
    expect(cards()).toEqual(['1', '2', '3']);
    const mapBefore = map();

    await changeOrder(['5', '1', '2', '3', '4']);

    expect(asked.filter((name) => name.startsWith('FilteredPlaces'))).toHaveLength(1);
    expect(cards()).toEqual(['1', '2', '3']);
    expect(loader()).toBeNull();
    expect(map()).toBe(mapBefore);

    await answerAll();
    expect(cards()).toEqual(['5', '1', '2']);
    expect(map()).toBe(mapBefore);
  });

  it('keeps Favorites on', async () => {
    useGuestFavoritesStore.setState({ ids: ['2', '4'] });
    await openSite();
    act(() => {
      setShowFavorites(true);
    });

    await changeOrder(['5', '4', '3', '2', '1']);
    expect(cards()).toEqual(['2', '4']);

    await answerAll();
    expect(cards()).toEqual(['4', '2']);
  });

  it('keeps the Place at the top of the scrolled list there', async () => {
    order = Array.from({ length: 40 }, (_, index) => String(index));
    await openSite();
    list().scrollTop = 108 * 20;
    fireEvent.scroll(list());
    await answerAll();
    const before = firstVisible();
    expect(before).not.toBe('Place 0');

    await changeOrder(['39', ...order.slice(0, 39)]);
    await answerAll();

    await waitFor(() => {
      expect(firstVisible()).toBe(before);
    });
  });

  it.each(['/', '/?rating=4'])(
    'keeps the old list at %s when the new one fails, and tries again later',
    async (path) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      await openSite(path);
      const before = cards();

      await changeOrder(['5', '4', '3', '2', '1']);
      await answerAll(true);
      expect(cards()).toEqual(before);

      await goTo('/place/1');
      await goTo(path);
      await answerAll();
      expect(cards()).toEqual(['5', '4', '3', '2', '1'].slice(0, before.length));
    },
  );

  it('doesn’t settle for the list of the Filters that was on its way', async () => {
    await openSite();
    await goTo('/?rating=4');
    await changeOrder(['5', '4', '3', '2', '1']);

    expect(asked.filter((name) => name.startsWith('FilteredPlaces'))).toHaveLength(2);
    await answerAll();
    expect(cards()).toEqual(['5', '4', '3']);
  });

  it('keeps a heart tapped while the new list loads', async () => {
    await openSite();
    await changeOrder(['5', '4', '3', '2', '1']);
    act(() => {
      toggleFavorite('2');
    });
    await answerAll();

    const { places } = usePlacesStore.getState();
    expect(places.map(({ id }) => id)).toEqual(['5', '4', '3', '2', '1']);
    expect(places.filter(({ properties }) => properties.isFavorite).map(({ id }) => id)).toEqual(['2']);
  });

  it('comes in the new order after a Review is deleted on the Place page', async () => {
    writeGuestIdentity({ guestId: 'guest-1', guestSecret: 'secret-1' });
    await openSite('/?rating=4');
    await goTo('/place/1');
    order = ['2', '3', '4', '5', '1'];
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await act(sendDeletions);
    await answerAll();

    await goTo('/?rating=4');
    await answerAll();
    expect(cards()).toEqual(['2', '3', '4']);
    clearGuestIdentity();
  });

  it('keeps its list when a deletion is sent while it is open', async () => {
    writeGuestIdentity({ guestId: 'guest-1', guestSecret: 'secret-1' });
    await openSite();
    await goTo('/place/1');
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await goTo('/');
    await answerAll();
    expect(cards()).toEqual(['1', '2', '3', '4', '5']);
    const mapBefore = map();

    order = ['2', '3', '4', '5', '1'];
    await act(sendDeletions);
    expect(cards()).toEqual(['1', '2', '3', '4', '5']);
    expect(loader()).toBeNull();
    await answerAll();

    expect(cards()).toEqual(['2', '3', '4', '5', '1']);
    expect(map()).toBe(mapBefore);
    clearGuestIdentity();
  });

  it('takes the later of two new orders', async () => {
    await openSite();
    await changeOrder(['5', '4', '3', '2', '1']);
    await changeOrder(['3', '1', '2', '4', '5']);

    expect(asked).toHaveLength(2);
    await act(async () => {
      pending[1].answer();
      await new Promise((resolve) => setTimeout(resolve, 5));
      pending[0].answer();
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
    expect(cards()).toEqual(['3', '1', '2', '4', '5']);
  });

  it('loads nothing while another page is open, and the new order on the way back', async () => {
    await openSite('/?rating=4');
    await goTo('/place/1');

    await changeOrder(['5', '4', '3', '2', '1']);
    expect(asked).toEqual([]);

    await goTo('/?rating=4');
    await answerAll();
    expect(cards()).toEqual(['5', '4', '3']);
    await goTo('/');
    expect(cards()).toEqual(['5', '4', '3', '2', '1']);
    expect(usePlacesStore.getState().refreshId).toBeNull();
  });

  it('loads the Places once when the map opens for the first time after the Rating', async () => {
    await openSite('/place/1');
    await changeOrder(['5', '4', '3', '2', '1']);

    await goTo('/');
    await answerAll();

    expect(asked).toEqual([`GetPlaces ${ALL}`, 'GetPlaces {"offset":60}']);
    expect(cards()).toEqual(['5', '4', '3', '2', '1']);
  });
});
