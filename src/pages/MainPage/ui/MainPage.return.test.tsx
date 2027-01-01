import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, type NavigateFunction, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlacesList } from 'widgets/PlacesList';
import { BackToMapLink } from 'features/BackToMapLink';
import {
  CollectionTotalsDocument,
  FilteredPlacesDocument,
  type FilteredPlacesQueryVariables,
  type GetPlacesQuery,
  GetPlacesDocument,
} from 'shared/generated/graphql';
import { toggleGuestFavorite, useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { type MapView, openMap, setMapView } from 'shared/stores/lastMap';
import { revalidatePlaces, setShowFavorites } from 'shared/stores/places';
import { MainPage } from './MainPage';

type Place = GetPlacesQuery['places']['places'][number];

const DEFAULT_VIEW = 'default';

/** Stands in for the map: says which view it opened with; the tests move it through the store, as the map does. */
vi.mock('widgets/Map', async () => {
  const { useState } = await import('react');
  return {
    MainMapLazy: ({ initialView }: { initialView: MapView | null }) => {
      const [opened] = useState(initialView);
      return <output aria-label="Map view">{opened ? JSON.stringify(opened) : 'default'}</output>;
    },
  };
});

const CARD_HEIGHT = 100;
const ROW = CARD_HEIGHT + 8;
const STRIP_CARD = 390 + 16;

const place = (id: string): Place => ({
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
    isFavorite: false,
    googleId: null,
    shortlistIds: [],
    openingHours: [],
    neighborhood: 'Mitte',
  },
});
const placesFrom = (start: number, count: number) =>
  Array.from({ length: count }, (_, index) => place(String(start + index)));

const batchMock = (variables: Record<string, unknown>, places: Place[], delay = 0): MockedResponse => ({
  request: { query: GetPlacesDocument, variables },
  maxUsageCount: Number.POSITIVE_INFINITY,
  delay,
  result: { data: { places: { __typename: 'PlacesResult', places, total: places.length } } },
});

const filteredMock = (delay: number): MockedResponse<Record<string, unknown>, FilteredPlacesQueryVariables> => ({
  request: { query: FilteredPlacesDocument },
  variableMatcher: () => true,
  delay,
  maxUsageCount: Number.POSITIVE_INFINITY,
  result: ({ minRating }) => {
    // Nothing has 4.5; the Places with 4 are the even ones.
    const found = minRating === 4 ? placesFrom(0, 80).filter(({ id }) => Number(id) % 2 === 0) : [];
    return {
      data: {
        filteredPlaces: {
          __typename: 'FilteredPlacesResult',
          places: found.map((item) => ({
            ...item,
            properties: { ...item.properties, favoriteCount: 0, ownRating: null },
          })),
          total: found.length,
        },
      },
    };
  },
});

let navigate: NavigateFunction;
const Address = () => {
  navigate = useNavigate();
  const { pathname, search } = useLocation();
  return (
    <>
      <output aria-label="Address">{pathname + search}</output>
      <Link to="/">Logo</Link>
      <Link to="/place/1">A Place</Link>
    </>
  );
};
const address = () => screen.getByRole('status', { name: 'Address' }).textContent;
const goTo = (to: string | number) => {
  act(() => {
    if (typeof to === 'number') navigate(to);
    else navigate(to);
  });
};

const renderSite = (path = '/', { moreDelay = 0, filteredDelay = 0 } = {}) =>
  render(
    <MockedProvider
      mocks={[
        batchMock({ limit: 60, offset: 0 }, placesFrom(0, 60)),
        batchMock({ offset: 60 }, placesFrom(60, 20), moreDelay),
        filteredMock(filteredDelay),
        { request: { query: CollectionTotalsDocument }, result: { data: { collections: [] } } },
      ]}
    >
      <MemoryRouter initialEntries={[path]}>
        <Address />
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/place/:id" element={<BackToMapLink>Back to map</BackToMapLink>} />
        </Routes>
      </MemoryRouter>
    </MockedProvider>,
  );

const list = () => document.querySelector<HTMLElement>('.virtualizedList')!;
const cards = () => [...list().querySelectorAll('h4')].map((name) => name.textContent);
/** The Place at the top edge of the vertical list; the cards rendered around it depend on how it was scrolled. */
const firstVisibleCard = () => {
  const { scrollTop } = list();
  return [...list().querySelectorAll('h4')]
    .map((name) => ({
      name: name.textContent,
      top: parseFloat(name.closest<HTMLElement>('[style*="top"]')!.style.top) - scrollTop,
    }))
    .find(({ top }) => top + ROW > 0);
};
const firstVisible = () => firstVisibleCard()?.name;
const findCard = async (name: string) => {
  await waitFor(() => {
    expect(cards()).toContain(name);
  });
};
const scrollList = (offset: number) => {
  if (window.innerWidth <= 767) list().scrollLeft = offset;
  else list().scrollTop = offset;
  fireEvent.scroll(list());
};
const settle = async (ms = 20) => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
};
const backToMap = async () => {
  await userEvent.click(screen.getByRole('link', { name: 'Back to map' }));
};
const mapView = () => screen.getByRole('status', { name: 'Map view' }).textContent;

describe('MainPage on a return', () => {
  beforeEach(() => {
    vi.stubGlobal('innerWidth', 1440);
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      },
    );
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 450, 300));
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(CARD_HEIGHT);
    // What react-window limits a scroll by; jsdom has no layout.
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(100_000);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(300);
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(100_000);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(390);
  });

  afterEach(() => {
    cleanup();
    // Another address and another set in between, as if the page had been reloaded.
    openMap('/?q=another-map');
    openMap('/');
    const { unmount } = render(<PlacesList places={[]} placesKey="another set" position={null} />);
    unmount();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    sessionStorage.clear();
    revalidatePlaces();
    useGuestFavoritesStore.setState({ ids: [], infoShown: false });
  });

  describe('the link', () => {
    it('leads to the last address of the main page, without the parameters of others', async () => {
      renderSite('/?utm_source=a&rating=4&q=Place');
      goTo('/place/1');

      expect(screen.getByRole('link', { name: 'Back to map' })).toHaveAttribute('href', '/?q=Place&rating=4');
    });

    it('leads to / when the site was opened on a Place', () => {
      renderSite('/place/1');

      expect(screen.getByRole('link', { name: 'Back to map' })).toHaveAttribute('href', '/');
    });

    it('knows Search typed a moment before the Place was opened', async () => {
      renderSite();
      await findCard('Place 0');
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Place 7' } });

      await userEvent.click(screen.getByRole('link', { name: 'A Place' }));

      expect(screen.getByRole('link', { name: 'Back to map' })).toHaveAttribute('href', '/?q=Place+7');
    });

    it('brings Favorites back as Back does, while a plain link to / turns them off', async () => {
      useGuestFavoritesStore.setState({ ids: ['3', '5'] });
      renderSite();
      await findCard('Place 0');
      act(() => {
        setShowFavorites(true);
      });
      goTo('/place/1');

      await backToMap();
      expect(cards()).toEqual(['Place 3', 'Place 5']);

      goTo('/place/1');
      await userEvent.click(screen.getByRole('link', { name: 'Logo' }));
      expect(cards()).toContain('Place 0');
    });
  });

  describe('the view of the map', () => {
    const VIEW: MapView = { longitude: 13.45, latitude: 52.49, zoom: 15 };

    it('is kept for the same Filters and Search', async () => {
      renderSite('/?rating=4');
      expect(mapView()).toBe(DEFAULT_VIEW);
      setMapView(VIEW);

      goTo('/place/1');
      await backToMap();
      expect(mapView()).toBe(JSON.stringify(VIEW));

      goTo('/place/1');
      goTo(-1);
      expect(mapView()).toBe(JSON.stringify(VIEW));
    });

    it('is the default one for other Filters, and the old view is gone with them', async () => {
      renderSite('/?rating=4');
      setMapView(VIEW);
      goTo('/place/1');

      goTo('/');
      expect(mapView()).toBe(DEFAULT_VIEW);

      goTo('/place/1');
      goTo('/');
      expect(mapView()).toBe(DEFAULT_VIEW);
    });

    it('survives a change of Filters made after the map was moved', async () => {
      renderSite();
      setMapView(VIEW);
      goTo('/?rating=4');
      goTo('/place/1');

      await backToMap();
      expect(mapView()).toBe(JSON.stringify(VIEW));
    });
  });

  describe('the list', () => {
    it.each(['Back to map', 'Back'])('is where it was after %s', async (way) => {
      renderSite('/?rating=4');
      await findCard('Place 0');
      scrollList(2190);
      await settle(200);
      const before = firstVisibleCard();
      expect(before?.name).not.toBe('Place 0');
      goTo('/place/1');

      if (way === 'Back') goTo(-1);
      else await backToMap();

      expect(firstVisibleCard()).toEqual(before);
      await settle(200);
      expect(firstVisibleCard()).toEqual(before);
    });

    it('finds the same Place again when the Places have to load anew', async () => {
      renderSite('/', { moreDelay: 100 });
      await settle(150);
      scrollList(9500);
      await settle(200);
      const before = firstVisibleCard();
      expect(Number(before?.name?.split(' ')[1])).toBeGreaterThanOrEqual(60);
      goTo('/place/1');
      act(() => {
        revalidatePlaces();
      });

      await backToMap();

      await waitFor(() => {
        expect(firstVisibleCard()).toEqual(before);
      });
    });

    it('starts at the top on other Filters', async () => {
      renderSite('/?rating=4');
      await findCard('Place 0');
      scrollList(2000);
      goTo('/place/1');

      goTo('/');
      await findCard('Place 1');
      expect(list().scrollTop).toBe(0);
    });

    it('is still at the top on a return to new Filters whose list was not scrolled', async () => {
      renderSite();
      await findCard('Place 0');
      scrollList(2000);
      // The cards have to be measured anew.
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(CARD_HEIGHT + 20);
      goTo('/?rating=4');
      await findCard('Place 2');
      await settle();

      goTo('/place/1');
      goTo(-1);

      await settle();
      expect(list().scrollTop).toBe(0);
    });

    it('goes to the top once the results of new Filters show, not before', async () => {
      renderSite('/', { filteredDelay: 100 });
      await findCard('Place 0');
      scrollList(2000);

      goTo('/?rating=4');
      expect(list().scrollTop).toBe(2000);
      await findCard('Place 2');
      await waitFor(() => {
        expect(list().scrollTop).toBe(0);
      });
      expect(cards()).not.toContain('Place 1');
    });

    it('goes to the top on Search, and again when Search is cleared', async () => {
      renderSite();
      await findCard('Place 0');
      scrollList(2000);

      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Place' } });
      expect(list().scrollTop).toBe(0);
      expect(cards()).toContain('Place 0');

      scrollList(2000);
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
      expect(list().scrollTop).toBe(0);
    });

    it('goes to the top on Reset, also of Filters that found nothing', async () => {
      renderSite();
      await findCard('Place 0');
      scrollList(2000);

      goTo('/?rating=4.5');
      const reset = await screen.findByRole('button', { name: 'Reset Filters' });
      // It would lie over the button.
      expect(list()).not.toBeVisible();
      await userEvent.click(reset);

      expect(address()).toBe('/');
      await findCard('Place 0');
      expect(list()).toBeVisible();
      expect(list().scrollTop).toBe(0);
    });

    it('goes to the top on Favorites, and a Favorite taken away there leaves it where it is', async () => {
      useGuestFavoritesStore.setState({ ids: placesFrom(10, 40).map(({ id }) => id) });
      renderSite();
      await findCard('Place 0');
      scrollList(2000);
      act(() => {
        setShowFavorites(true);
      });
      expect(list().scrollTop).toBe(0);

      scrollList(10 * ROW);
      act(() => {
        toggleGuestFavorite('21');
      });
      expect(list().scrollTop).toBe(10 * ROW);
      expect(cards()).toContain('Place 20');
      expect(cards()).not.toContain('Place 21');
    });

    it('stays when the rest of the Places arrives', async () => {
      renderSite('/', { moreDelay: 150 });
      await findCard('Place 0');
      scrollList(2000);
      const before = firstVisible();

      await settle(250);

      expect(list().scrollTop).toBe(2000);
      expect(firstVisible()).toBe(before);
    });

    it('keeps the Place, not the offset, between the strip of a phone and the list of a wide screen', async () => {
      vi.stubGlobal('innerWidth', 390);
      renderSite();
      await findCard('Place 0');
      scrollList(12 * STRIP_CARD + 50);
      goTo('/place/1');
      goTo(-1);
      expect(list().scrollLeft).toBe(12 * STRIP_CARD + 50);

      goTo('/place/1');
      vi.stubGlobal('innerWidth', 1440);
      goTo(-1);

      expect(firstVisible()).toBe('Place 12');
    });
  });
});
