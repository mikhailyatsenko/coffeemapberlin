import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { type ComponentProps, type Ref } from 'react';
import { type Map as MapGL } from 'react-map-gl/maplibre';
import { MemoryRouter, type NavigateFunction, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CollectionTotalsDocument,
  FeatureGroupsDocument,
  FilteredPlacesCountDocument,
  FilteredPlacesDocument,
  type FilteredPlacesQueryVariables,
  FilteredPlaceIdsDocument,
  type GetPlacesQuery,
  GetPlacesDocument,
} from 'shared/generated/graphql';
import { type Coordinates } from 'shared/lib/distance';
import { WEEK_DAYS } from 'shared/lib/openingHours';
import { setFilterPanelOpen } from 'shared/stores/filters';
import { useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { openMap } from 'shared/stores/lastMap';
import { useLocatedStore } from 'shared/stores/located';
import { revalidatePlaces, setShowFavorites } from 'shared/stores/places';
import { MainPage } from './MainPage';

type Place = GetPlacesQuery['places']['places'][number];
type MapProps = ComponentProps<typeof MapGL>;

/** The map is 1000 by 400 pixels, 0.0001 degrees each, and nothing covers it: its left top corner says what is seen. */
const { fitBounds, flyTo, mapProps, corner } = vi.hoisted(() => ({
  fitBounds: vi.fn(),
  flyTo: vi.fn(),
  mapProps: vi.fn<(props: MapProps) => void>(),
  corner: { longitude: 13.3, latitude: 52.52 },
}));

/** The real map needs WebGL. This one stands where `corner` says. */
vi.mock('react-map-gl/maplibre', async () => {
  const { useImperativeHandle } = await import('react');
  const container = document.createElement('div');
  Object.defineProperties(container, { clientWidth: { value: 1000 }, clientHeight: { value: 400 } });
  const map = {
    fitBounds,
    flyTo,
    getContainer: () => container,
    project: () => ({ x: 0, y: 0 }),
    unproject: ([x, y]: [number, number]) => ({
      toArray: () => [corner.longitude + x / 10_000, corner.latitude - y / 10_000],
    }),
    hasImage: () => true,
    on: () => {},
    off: () => {},
  };
  return {
    Map: ({ ref, children, ...props }: MapProps & { ref: Ref<unknown> }) => {
      mapProps(props);
      useImperativeHandle(ref, () => map, []);
      return <section aria-label="Map">{children}</section>;
    },
    Source: () => null,
    Layer: () => null,
    Popup: () => null,
    NavigationControl: () => null,
    Marker: () => null,
    useControl: (create: () => unknown) => create(),
  };
});
vi.mock('widgets/PlacesList', () => ({
  PlacesList: ({ places, placesKey }: { places: Place[]; placesKey: string | null }) => (
    <ul aria-label="List" data-key={placesKey}>
      {places.map(({ id }) => (
        <li key={id}>{id}</li>
      ))}
    </ul>
  ),
}));

/** The number of the Place says how many hundredths of a degree east of 13.3 it is. The even ones are open. */
const place = (number: number): Place => ({
  __typename: 'Place',
  id: String(number),
  type: 'Feature',
  geometry: { __typename: 'Geometry', type: 'Point', coordinates: [(1330 + number) / 100, 52.5] },
  properties: {
    __typename: 'PlaceProperties',
    id: String(number),
    name: number > 10 ? `Roast ${number}` : `Place ${number}`,
    description: '',
    address: '',
    image: '',
    instagram: '',
    averageRating: 4.2,
    ratingCount: 5,
    isFavorite: false,
    googleId: null,
    shortlistIds: [],
    openingHours: WEEK_DAYS.map((day) => ({
      __typename: 'OpeningHour',
      day,
      hours: number % 2 ? 'Closed' : 'Open 24 hours',
    })),
    neighborhood: 'Mitte',
  },
});
const ALL = [12, 4, 1, 15, 8, 3];
/** What the server finds for any rating. */
const RATED = [12, 1, 3];

const batchMock = (variables: Record<string, unknown>, places: Place[], delay = 0): MockedResponse => ({
  delay,
  request: { query: GetPlacesDocument, variables },
  maxUsageCount: Number.POSITIVE_INFINITY,
  result: { data: { places: { __typename: 'PlacesResult', places, total: ALL.length } } },
});
const filteredMock = (delay: number): MockedResponse<Record<string, unknown>, FilteredPlacesQueryVariables> => ({
  request: { query: FilteredPlacesDocument },
  variableMatcher: () => true,
  delay,
  maxUsageCount: Number.POSITIVE_INFINITY,
  result: {
    data: {
      filteredPlaces: {
        __typename: 'FilteredPlacesResult',
        places: RATED.map(place).map((item) => ({
          ...item,
          properties: { ...item.properties, favoriteCount: 0, ownRating: null },
        })),
        total: RATED.length,
      },
    },
  },
});
const COUNT_MOCKS: MockedResponse[] = [
  {
    request: { query: FilteredPlacesCountDocument },
    variableMatcher: () => true,
    maxUsageCount: Number.POSITIVE_INFINITY,
    result: { data: { filteredPlaces: { __typename: 'PlacesResponse', total: RATED.length } } },
  },
  {
    request: { query: FilteredPlaceIdsDocument },
    variableMatcher: () => true,
    maxUsageCount: Number.POSITIVE_INFINITY,
    result: {
      data: {
        filteredPlaces: {
          __typename: 'PlacesResponse',
          places: RATED.map((id) => ({ __typename: 'Place', id: String(id) })),
        },
      },
    },
  },
  { request: { query: FeatureGroupsDocument }, result: { data: { featureGroups: [] } } },
];

let navigate: NavigateFunction;
const Address = () => {
  navigate = useNavigate();
  const { pathname, search } = useLocation();
  return <output aria-label="Address">{pathname + search}</output>;
};
const address = () => screen.getByRole('status', { name: 'Address' }).textContent;
const goTo = (to: string | number) => {
  act(() => {
    if (typeof to === 'number') navigate(to);
    else navigate(to);
  });
};
const settle = async (ms = 30) => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
};
const openSite = async (path = '/', { filteredDelay = 0, moreDelay = 0 } = {}) => {
  render(
    <MockedProvider
      mocks={[
        batchMock({ limit: 60, offset: 0 }, ALL.slice(0, 3).map(place)),
        batchMock({ offset: 60 }, ALL.slice(3).map(place), moreDelay),
        filteredMock(filteredDelay),
        ...COUNT_MOCKS,
        { request: { query: CollectionTotalsDocument }, result: { data: { collections: [] } } },
      ]}
    >
      <MemoryRouter initialEntries={[path]}>
        <Address />
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/place/:id" element={null} />
        </Routes>
      </MemoryRouter>
    </MockedProvider>,
  );
  await settle();
};

/** The map ends a move with this many hundredths of a degree east of 13.3 at its left edge; ten of them are seen. */
const moveMap = (left: number, { byHand = true } = {}) => {
  corner.longitude = (1330 + left) / 100;
  act(() => {
    const event: unknown = {
      target: { getCenter: () => ({ lng: corner.longitude + 0.05, lat: 52.5 }), getZoom: () => 14 },
      originalEvent: byHand ? new MouseEvent('mouseup') : undefined,
    };
    const { onMove, onMoveEnd } = mapProps.mock.lastCall![0];
    onMove?.(event as Parameters<NonNullable<MapProps['onMove']>>[0]);
    onMoveEnd?.(event as Parameters<NonNullable<MapProps['onMoveEnd']>>[0]);
  });
};
/** One turn: the library then moves the map without saying that it was by hand. */
const turnWheel = (deltaY: number) => {
  act(() => {
    const event: unknown = { originalEvent: new WheelEvent('wheel', { deltaX: 50, deltaY }) };
    mapProps.mock.lastCall![0].onWheel?.(event as Parameters<NonNullable<MapProps['onWheel']>>[0]);
  });
};
const button = () => screen.queryByRole('button', { name: 'Search this area' });
const press = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }));
};
const searchArea = (left: number) => {
  moveMap(left);
  press('Search this area');
};
const list = () => screen.getByRole('list', { name: 'List' });
const shown = () =>
  within(list())
    .queryAllByRole('listitem')
    .map(({ textContent }) => Number(textContent));
const forgetMoves = () => {
  fitBounds.mockClear();
  flyTo.mockClear();
};
const expectNoMove = () => {
  expect(fitBounds).not.toHaveBeenCalled();
  expect(flyTo).not.toHaveBeenCalled();
};

/** What is seen from 13.3 on, and from 13.35 on. */
const AREA = 'area=13.3000,52.4800,13.4000,52.5200';
const NEXT_AREA = 'area=13.3500,52.4800,13.4500,52.5200';

describe('MainPage: Search this area', () => {
  beforeEach(async () => {
    corner.longitude = 13.3;
    // The map's own code is loaded lazily; later than that it would eat into the tests' waits.
    await import('widgets/Map/ui/MainMap');
  });

  afterEach(() => {
    cleanup();
    openMap('/?q=another-map');
    openMap('/');
    revalidatePlaces();
    setFilterPanelOpen(false);
    useLocatedStore.setState({ located: null });
    useGuestFavoritesStore.setState({ ids: [], infoShown: false });
    forgetMoves();
    vi.restoreAllMocks();
  });

  it('comes with a move by hand and leaves the Places in sight, while the map stands still', async () => {
    await openSite();
    expect(button()).not.toBeInTheDocument();
    moveMap(0);
    expect(button()?.closest('[role=status]')).toBeInTheDocument();

    press('Search this area');
    await settle();
    expect(address()).toBe(`/?${AREA}`);
    expect(shown()).toEqual([4, 1, 8, 3]);
    expect(button()).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove filter: in this area' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Open filters/ })).toHaveFocus();
    expect(screen.getByRole('button', { name: /^Open filters/ })).toHaveTextContent('1');
    expect(screen.getAllByText('4 places').length).toBeGreaterThan(0);
    expectNoMove();
  });

  it('never comes with the map’s own moves', async () => {
    await openSite();
    moveMap(0, { byHand: false });
    expect(button()).not.toBeInTheDocument();

    // Nor does such a move bring one that a move by hand hadn't brought.
    moveMap(90);
    moveMap(0, { byHand: false });
    expect(button()).not.toBeInTheDocument();
  });

  it('comes after one turn of the wheel, which the library reports as a move of its own', async () => {
    await openSite();
    turnWheel(100);
    moveMap(0, { byHand: false });
    expect(button()).toBeInTheDocument();
  });

  it('doesn’t take a sideways wheel, which moves nothing, for a move by hand', async () => {
    await openSite();
    turnWheel(0);
    moveMap(0, { byHand: false });
    expect(button()).not.toBeInTheDocument();
  });

  it('leaves the map where one turn of the wheel brought it while the rest of the Places loaded', async () => {
    await openSite('/?open=now', { moreDelay: 60 });
    turnWheel(100);
    moveMap(5, { byHand: false });
    press('Search this area');
    await settle(90);
    expect(shown()).toEqual([12, 8]);
    expectNoMove();
  });

  it('isn’t there when every Place is in sight, or none is', async () => {
    await openSite('/?rating=4&open=now');
    moveMap(5);
    expect(shown()).toEqual([12]);
    expect(button()).not.toBeInTheDocument();
    moveMap(30);
    expect(button()).not.toBeInTheDocument();
  });

  it('goes with a new set of Places, and isn’t there for one Place, Favorites or while others load', async () => {
    useGuestFavoritesStore.setState({ ids: ['1', '15'] });
    await openSite('/', { filteredDelay: 60 });
    moveMap(0);
    goTo('/?rating=4');
    expect(button()).not.toBeInTheDocument();
    moveMap(0);
    expect(button()).not.toBeInTheDocument();
    await settle(90);
    expect(shown()).toEqual(RATED);
    expect(button()).not.toBeInTheDocument();

    moveMap(0);
    expect(button()).toBeInTheDocument();
    act(() => {
      setShowFavorites(true);
    });
    moveMap(0);
    expect(button()).not.toBeInTheDocument();

    goTo('/?place=1');
    await settle();
    moveMap(0);
    expect(button()).not.toBeInTheDocument();
  });

  it('comes again and replaces the area, also by one with other Places only', async () => {
    await openSite();
    searchArea(0);
    const key = list().dataset.key;
    moveMap(0);
    expect(button()).not.toBeInTheDocument();

    searchArea(5);
    expect(address()).toBe(`/?${NEXT_AREA}`);
    expect(shown()).toEqual([12, 15, 8]);
    expect(list().dataset.key).not.toBe(key);

    searchArea(13);
    expect(shown()).toEqual([15]);

    // The map was moved there before, but not since.
    goTo(-1);
    expect(shown()).toEqual([12, 15, 8]);
    expect(button()).not.toBeInTheDocument();
    expectNoMove();
  });

  it.each([
    [
      'its chip',
      () => {
        press('Remove filter: in this area');
      },
    ],
    [
      '“Clear all”',
      () => {
        press('Clear all');
      },
    ],
    [
      'Back',
      () => {
        goTo(-1);
      },
    ],
  ])('is turned off by %s, and the map stands still until another set', async (_, turnOff) => {
    await openSite();
    searchArea(0);
    turnOff();
    await settle();
    expect(address()).toBe('/');
    expect(shown()).toEqual(ALL);
    expectNoMove();

    goTo('/?rating=4');
    await settle();
    expect(fitBounds).toHaveBeenCalledOnce();
  });

  it('holds while other Filters, Search and Open now narrow within it, and none of them moves the map', async () => {
    await openSite();
    searchArea(5);
    press('Open now');
    expect(shown()).toEqual([12, 8]);
    press('Open now');

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'roast' } });
    await settle(350);
    expect(address()).toBe(`/?q=roast&${NEXT_AREA}`);
    expect(shown()).toEqual([12, 15]);

    goTo(`/?rating=4&${NEXT_AREA}`);
    await settle();
    expect(shown()).toEqual([12]);
    expectNoMove();

    press('Remove filter: in this area');
    await settle();
    expect(shown()).toEqual(RATED);
    expectNoMove();
  });

  it('follows the usual rule when another Filter goes together with it', async () => {
    await openSite();
    searchArea(0);
    goTo(`/?rating=4&${AREA}`);
    await settle();
    expectNoMove();

    press('Clear all');
    await settle();
    expect(address()).toBe('/');
    expect(flyTo).toHaveBeenCalledOnce();
  });

  it('opens an address with the area in sight at once, whatever else it asks for', async () => {
    await openSite(`/?rating=4&${AREA}`);
    expect(shown()).toEqual([1, 3]);
    expect(fitBounds).toHaveBeenCalledOnce();
    expect(fitBounds.mock.calls[0]).toMatchObject([
      [13.3, 52.48, 13.4, 52.52],
      { duration: 0, padding: { top: 0, bottom: 0, left: 0, right: 0 } },
    ]);
    expect(button()).not.toBeInTheDocument();
  });

  it('keeps the view on a return from a Place', async () => {
    await openSite();
    searchArea(0);
    goTo('/place/1');
    goTo(-1);
    await settle();
    expect(shown()).toEqual([4, 1, 8, 3]);
    expect(mapProps.mock.lastCall![0].initialViewState).toMatchObject({ zoom: 14 });
    expectNoMove();
  });

  it('shows the area again after Favorites, which don’t know it', async () => {
    useGuestFavoritesStore.setState({ ids: ['1', '15'] });
    await openSite(`/?${AREA}`);
    act(() => {
      setShowFavorites(true);
    });
    expect(shown()).toEqual([1, 15]);
    forgetMoves();
    act(() => {
      setShowFavorites(false);
    });
    expect(shown()).toEqual([4, 1, 8, 3]);
    expect(fitBounds.mock.calls[0][0]).toEqual([13.3, 52.48, 13.4, 52.52]);
  });

  it('gives way to Near me, and keeps the order by distance when it comes later', async () => {
    const getCurrentPosition = vi.fn<Geolocation['getCurrentPosition']>();
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition } });
    const answer = async ([longitude, latitude]: Coordinates) => {
      act(() => {
        getCurrentPosition.mock.lastCall![0]({ coords: { longitude, latitude } } as unknown as GeolocationPosition);
      });
      await settle();
    };
    await openSite();
    searchArea(0);
    press('Near me');
    await answer([13.3, 52.5]);
    expect(address()).toBe('/?sort=near');
    expect(shown()).toEqual([1, 3, 4, 8, 12, 15]);
    expect(fitBounds).toHaveBeenCalledOnce();
    forgetMoves();

    searchArea(5);
    expect(address()).toBe(`/?${NEXT_AREA}&sort=near`);
    expect(shown()).toEqual([8, 12, 15]);
    press('Near me');
    expect(address()).toBe(`/?${NEXT_AREA}`);
    expectNoMove();

    // An area chosen while the person is being found is what they asked for last.
    press('Near me');
    searchArea(0);
    await answer([13.3, 52.5]);
    expect(address()).toBe(`/?${AREA}&sort=near`);
    expect(shown()).toEqual([1, 3, 4, 8]);
    expectNoMove();
  });

  it('counts within the area in the panel, and Apply keeps it', async () => {
    await openSite(`/?${AREA}`);
    act(() => {
      setFilterPanelOpen(true);
    });
    expect(await screen.findByText('4 places match')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('switch', { name: 'Open now' }));
    await settle(350);
    expect(screen.getByText('2 places match')).toBeInTheDocument();
    press('Apply Filters');
    expect(address()).toBe(`/?open=now&${AREA}`);
    expect(shown()).toEqual([4, 8]);
  });

  it('counts among what the server finds, in the panel and in the message that nothing is found', async () => {
    await openSite(`/?rating=4&${AREA}`);
    act(() => {
      setFilterPanelOpen(true);
    });
    expect(await screen.findByText('2 places match')).toBeInTheDocument();
    act(() => {
      setFilterPanelOpen(false);
    });

    goTo('/?rating=4&area=13.3750,52.4800,13.4100,52.5200');
    expect(shown()).toEqual([]);
    expect(await screen.findByRole('button', { name: /^Remove in this area *3 places$/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Remove rating 4\+ *1 place$/ })).toBeInTheDocument();
  });
});
