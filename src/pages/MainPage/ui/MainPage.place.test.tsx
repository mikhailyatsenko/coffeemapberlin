import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { type ComponentProps, type ReactNode, type Ref } from 'react';
import { type Layer, type Map as MapGL } from 'react-map-gl/maplibre';
import { MemoryRouter, type NavigateFunction, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CollectionTotalsDocument,
  FilteredPlacesDocument,
  type FilteredPlacesQueryVariables,
  type GetPlacesQuery,
  GetPlacesDocument,
} from 'shared/generated/graphql';
import { useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { openMap } from 'shared/stores/lastMap';
import { revalidatePlaces, setShowFavorites } from 'shared/stores/places';
import { MainPage } from './MainPage';

type Place = GetPlacesQuery['places']['places'][number];
type MapProps = ComponentProps<typeof MapGL>;
type Point = [number, number];

const { fitBounds, flyTo, easeTo, isMoving, panBy, mapProps, onMount } = vi.hoisted(() => ({
  fitBounds: vi.fn(),
  flyTo: vi.fn(),
  easeTo: vi.fn(),
  isMoving: vi.fn(() => true),
  panBy: vi.fn(),
  mapProps: vi.fn<(props: MapProps) => void>(),
  onMount: vi.fn<(props: MapProps) => void>(),
}));

/** The real map needs WebGL. This one stands still, lists its markers and says which one is highlighted. */
vi.mock('react-map-gl/maplibre', async () => {
  const { useImperativeHandle, useLayoutEffect, useRef } = await import('react');
  const container = document.createElement('div');
  const map = {
    fitBounds,
    flyTo,
    easeTo,
    panBy,
    getContainer: () => container,
    getZoom: () => 12,
    project: () => ({ x: 0, y: 0 }),
    hasImage: () => true,
    isMoving,
    on: () => {},
    off: () => {},
  };
  return {
    Map: ({ ref, children, ...props }: MapProps & { ref: Ref<unknown> }) => {
      const propsRef = useRef(props);
      mapProps(props);
      useLayoutEffect(() => {
        onMount(propsRef.current);
      }, []);
      useImperativeHandle(ref, () => map, []);
      return <section aria-label="Map">{children}</section>;
    },
    Source: ({ data, children }: { data: { features: Place[] }; children: ReactNode }) => (
      <>
        <ul aria-label="Markers">
          {data.features.map(({ id, properties }) => (
            <li key={id}>{properties.name}</li>
          ))}
        </ul>
        {children}
      </>
    ),
    Layer: ({ id, filter }: ComponentProps<typeof Layer> & { filter?: unknown[] }) =>
      id === 'highlighted-point' ? <output aria-label="Highlighted">{String(filter?.at(-1))}</output> : null,
    Popup: ({ children }: { children: ReactNode }) => <article aria-label="Card">{children}</article>,
    Marker: () => null,
    useControl: (create: () => unknown) => create(),
    NavigationControl: () => null,
  };
});
vi.mock('shared/constants/collections', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  PUBLISHED_COLLECTIONS: [{ ortsteil: 'kreuzberg', theme: 'work' }],
  POPULAR_COLLECTIONS: [{ ortsteil: 'kreuzberg', theme: 'work' }],
}));
vi.mock('widgets/PlacesList', async () => {
  const { PlaceCard } = await import('features/PlaceCard');
  return {
    PlacesList: ({ places }: { places: Place[] }) => (
      <ul aria-label="List">
        {places.map(({ id, properties }, index) => (
          <li key={id} aria-label={properties.name}>
            <PlaceCard properties={properties} index={index} />
          </li>
        ))}
      </ul>
    ),
  };
});

const place = (id: string, name: string, coordinates: Point): Place => ({
  __typename: 'Place',
  id,
  type: 'Feature',
  geometry: { __typename: 'Geometry', type: 'Point', coordinates },
  properties: {
    __typename: 'PlaceProperties',
    id,
    name,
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

const ALPHA: Point = [13.4, 52.5];
const GAMMA: Point = [13.2, 52.45];
const FIRST = [place('1', 'Alpha', ALPHA), place('2', 'Alpine', [13.3, 52.55]), place('3', 'Beta', [13.5, 52.4])];
const MORE = [place('4', 'Gamma', GAMMA)];
const ALL = ['Alpha', 'Alpine', 'Beta', 'Gamma'];

const batchMock = (variables: Record<string, unknown>, places: Place[], delay = 0): MockedResponse => ({
  request: { query: GetPlacesDocument, variables },
  maxUsageCount: Number.POSITIVE_INFINITY,
  delay,
  result: { data: { places: { __typename: 'PlacesResult', places, total: 4 } } },
});

/** Whatever the Filters, Alpha and Beta match. */
const filteredMock = (delay: number): MockedResponse<Record<string, unknown>, FilteredPlacesQueryVariables> => ({
  request: { query: FilteredPlacesDocument },
  variableMatcher: () => true,
  delay,
  maxUsageCount: Number.POSITIVE_INFINITY,
  result: {
    data: {
      filteredPlaces: {
        __typename: 'FilteredPlacesResult',
        places: [FIRST[0], FIRST[2]].map((item) => ({
          ...item,
          properties: { ...item.properties, favoriteCount: 0, ownRating: null },
        })),
        total: 2,
      },
    },
  },
});

const totalsMock: MockedResponse = {
  request: { query: CollectionTotalsDocument },
  maxUsageCount: Number.POSITIVE_INFINITY,
  result: {
    data: {
      collections: [
        {
          __typename: 'CollectionSummary',
          ortsteil: { __typename: 'Ortsteil', id: 'kreuzberg' },
          theme: 'work',
          total: 26,
        },
      ],
    },
  },
};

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

const openSite = async (path = '/', { moreDelay = 0, filteredDelay = 0 } = {}) => {
  render(
    <MockedProvider
      mocks={[
        batchMock({ limit: 60, offset: 0 }, FIRST),
        batchMock({ offset: 60 }, MORE, moreDelay),
        filteredMock(filteredDelay),
        totalsMock,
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

const markers = () => within(screen.getByRole('list', { name: 'Markers' })).queryAllByRole('listitem');
const markerNames = () => markers().map((marker) => marker.textContent);
const listNames = () =>
  within(screen.getByRole('list', { name: 'List' }))
    .queryAllByRole('heading')
    .map((name) => name.textContent);
const openCardName = () => {
  const card = screen.queryByRole('article', { name: 'Card' });
  return card && within(card).getByRole('heading').textContent;
};
const highlighted = () => screen.getByRole('status', { name: 'Highlighted' }).textContent;
const wayBack = () => screen.queryByRole('button', { name: /show all places/i });
const popular = () => screen.queryByRole('navigation', { name: 'Popular' });

const lastMapProps = () => mapProps.mock.lastCall![0];
const report = (props: MapProps, zoom: number, originalEvent?: MouseEvent) => {
  const target = { getCenter: () => ({ lng: 13.35, lat: 52.51 }), getZoom: () => zoom };
  const move: unknown = { target, originalEvent };
  props.onMove?.(move as Parameters<NonNullable<MapProps['onMove']>>[0]);
};
const moveMap = (zoom: number) => {
  act(() => {
    report(lastMapProps(), zoom, new MouseEvent('mousemove'));
  });
};
/** A click on the map, on the marker of this Place or on nothing. */
const clickMap = (id?: string) => {
  act(() => {
    const click: unknown = {
      originalEvent: new MouseEvent('click'),
      features: id ? [{ layer: { id: 'unclustered-point' }, geometry: { type: 'Point' }, properties: { id } }] : [],
    };
    lastMapProps().onClick?.(click as Parameters<NonNullable<MapProps['onClick']>>[0]);
  });
};
const showOnMap = (name: string) => {
  const card = within(screen.getByRole('list', { name: 'List' })).getByRole('listitem', { name });
  fireEvent.click(within(card).getByRole('button', { name: 'Show location on the map' }));
};
const forgetMoves = () => {
  fitBounds.mockClear();
  flyTo.mockClear();
  easeTo.mockClear();
  panBy.mockClear();
};

beforeEach(async () => {
  // The map's own code is loaded lazily; later than that it would eat into the tests' waits.
  await import('widgets/Map/ui/MainMap');
});

afterEach(() => {
  cleanup();
  openMap('/?q=another-map');
  openMap('/');
  revalidatePlaces();
  useGuestFavoritesStore.setState({ ids: [], infoShown: false });
  forgetMoves();
});

describe('MainPage: one Place', () => {
  it('shows only that Place in the list and on the map, with its card open and its marker highlighted', async () => {
    await openSite('/?place=1');

    expect(listNames()).toEqual(['Alpha']);
    expect(markerNames()).toEqual(['Alpha']);
    expect(openCardName()).toBe('Alpha');
    expect(highlighted()).toBe('1');
    expect(wayBack()).toHaveTextContent('Alpha');
    expect(popular()).not.toBeInTheDocument();
    expect(flyTo).not.toHaveBeenCalled();
    expect(easeTo.mock.lastCall?.[0]).toMatchObject({ center: ALPHA, duration: 0 });
    expect(easeTo.mock.lastCall?.[0].zoom).toBeGreaterThanOrEqual(17);
  });

  it('waits for the rest of the Places without showing others', async () => {
    await openSite('/?place=4', { moreDelay: 400 });
    expect(listNames()).toEqual([]);
    expect(markerNames()).toEqual([]);
    expect(popular()).not.toBeInTheDocument();
    expect(wayBack()).not.toBeInTheDocument();

    await waitFor(() => {
      expect(listNames()).toEqual(['Gamma']);
    });
    expect(openCardName()).toBe('Gamma');
  });

  it('is the ordinary main page when there is no such Place, once every Place has loaded', async () => {
    await openSite('/?place=nope', { moreDelay: 400 });
    expect(listNames()).toEqual([]);

    await waitFor(() => {
      expect(listNames()).toEqual(ALL);
    });
    await settle();
    expect(popular()).toBeInTheDocument();
    expect(wayBack()).not.toBeInTheDocument();
    expect(openCardName()).toBeNull();
    expect(flyTo).not.toHaveBeenCalled();
    expect(fitBounds).not.toHaveBeenCalled();
  });

  it('leads back to all Places, and the browser’s Back to the one', async () => {
    await openSite('/?place=1');
    forgetMoves();

    fireEvent.click(wayBack()!);
    await settle();
    expect(address()).toBe('/');
    expect(listNames()).toEqual(ALL);
    expect(openCardName()).toBeNull();
    expect(flyTo.mock.lastCall?.[0]).toMatchObject({ zoom: 12 });
    expect(screen.getByRole('button', { name: /filters/i })).toHaveFocus();

    goTo(-1);
    await settle();
    expect(listNames()).toEqual(['Alpha']);
    expect(openCardName()).toBe('Alpha');
  });

  it('ends with Search', async () => {
    await openSite('/?place=1');
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'al' } });

    expect(listNames()).toEqual(['Alpha', 'Alpine']);
    expect(wayBack()).not.toBeInTheDocument();
    await waitFor(() => {
      expect(address()).toBe('/?q=al');
      expect(fitBounds).toHaveBeenCalled();
    });
  });

  it('comes back whole after Search cleared at once, which leaves the kept view alone', async () => {
    await openSite();
    moveMap(14);
    goTo('/place/1');
    goTo('/?place=1');
    await settle();

    const search = screen.getByRole('searchbox');
    fireEvent.change(search, { target: { value: 'x' } });
    expect(openCardName()).toBeNull();
    fireEvent.change(search, { target: { value: '' } });
    await settle();
    expect(address()).toBe('/?place=1');
    expect(openCardName()).toBe('Alpha');

    fireEvent.click(wayBack()!);
    await settle();
    expect(flyTo.mock.lastCall?.[0]).toMatchObject({ zoom: 14 });
  });

  it('opens its card again when the Places load anew', async () => {
    await openSite('/?place=1');
    act(() => {
      revalidatePlaces();
    });
    await settle(60);
    expect(listNames()).toEqual(['Alpha']);
    expect(openCardName()).toBe('Alpha');
  });

  it('shows no Favorites instead on Back', async () => {
    useGuestFavoritesStore.setState({ ids: ['2'] });
    await openSite('/?place=1');
    goTo('/place/2');
    act(() => {
      setShowFavorites(true);
    });
    goTo(-1);
    await settle();
    expect(listNames()).toEqual(['Alpha']);
  });

  it('ends with Filters once their results are there', async () => {
    await openSite('/?place=1', { filteredDelay: 60 });
    forgetMoves();
    goTo('/?rating=4');
    expect(listNames()).toEqual(['Alpha']);
    expect(wayBack()).not.toBeInTheDocument();

    await waitFor(() => {
      expect(listNames()).toEqual(['Alpha', 'Beta']);
    });
    expect(flyTo).not.toHaveBeenCalled();
    expect(fitBounds).toHaveBeenCalledOnce();
    expect(openCardName()).toBeNull();
  });

  it('leaves the kept view of the main page alone', async () => {
    await openSite();
    moveMap(14);
    goTo('/place/1');
    goTo('/?place=1');
    await settle();
    moveMap(18);
    goTo(-1);
    forgetMoves();

    goTo(-1);
    await settle();
    expect(lastMapProps().initialViewState).toMatchObject({ zoom: 14 });
    expect(flyTo).not.toHaveBeenCalled();
    expect(fitBounds).not.toHaveBeenCalled();
  });

  it('does not take the view of the last map, which the library reports as it takes it up again, for its own', async () => {
    await openSite();
    moveMap(14);
    goTo('/place/1');
    onMount.mockImplementationOnce((props) => {
      report(props, 9);
    });
    goTo('/?place=1');
    await settle();

    fireEvent.click(wayBack()!);
    await settle();
    expect(flyTo.mock.lastCall?.[0]).toMatchObject({ zoom: 14 });
  });

  it('goes back to the kept view when it is closed', async () => {
    await openSite();
    moveMap(14);
    goTo('/place/1');
    goTo('/?place=1');
    await settle();
    moveMap(18);

    fireEvent.click(wayBack()!);
    await settle();
    expect(flyTo.mock.lastCall?.[0]).toMatchObject({ center: [13.35, 52.51], zoom: 14 });
  });
});

describe('MainPage: the card on the map', () => {
  it('opens on a marker, moves nothing when it is in sight, and closes on empty map', async () => {
    await openSite();
    expect(openCardName()).toBeNull();

    clickMap('2');
    expect(openCardName()).toBe('Alpine');
    expect(highlighted()).toBe('2');
    expect(flyTo).not.toHaveBeenCalled();
    expect(panBy).not.toHaveBeenCalled();

    clickMap();
    expect(openCardName()).toBeNull();
    expect(highlighted()).toBe('');
  });

  it('opens from the list among its neighbours, each time it is asked for', async () => {
    await openSite();
    showOnMap('Alpha');

    expect(markerNames()).toEqual(ALL);
    expect(openCardName()).toBe('Alpha');
    expect(highlighted()).toBe('1');
    expect(address()).toBe('/');
    expect(flyTo.mock.lastCall?.[0]).toMatchObject({ center: ALPHA });
    expect(flyTo.mock.lastCall?.[0].zoom).toBeGreaterThanOrEqual(17);
    forgetMoves();

    clickMap();
    showOnMap('Alpha');
    expect(openCardName()).toBe('Alpha');
    expect(flyTo).toHaveBeenCalledOnce();
  });

  it('is brought into sight without a flight too, where the library drops the offset', async () => {
    await openSite();
    isMoving.mockReturnValueOnce(false);
    showOnMap('Alpha');

    expect(easeTo.mock.lastCall?.[0]).toMatchObject({ center: ALPHA, duration: 0 });
    expect(easeTo.mock.lastCall?.[0]).toHaveProperty('offset');
  });

  it('opens from Favorites among all Places, and wins over the fit', async () => {
    useGuestFavoritesStore.setState({ ids: ['1'] });
    await openSite();
    act(() => {
      setShowFavorites(true);
    });
    forgetMoves();

    showOnMap('Alpha');
    await settle();
    expect(markerNames()).toEqual(ALL);
    expect(openCardName()).toBe('Alpha');
    expect(flyTo.mock.lastCall?.[0]).toMatchObject({ center: ALPHA });
  });

  it('stays among Favorites when the Filters leave its Place out', async () => {
    useGuestFavoritesStore.setState({ ids: ['1', '2'] });
    await openSite('/?rating=4');
    act(() => {
      setShowFavorites(true);
    });

    showOnMap('Alpine');
    await settle();
    expect(markerNames()).toEqual(['Alpha', 'Alpine']);
    expect(openCardName()).toBe('Alpine');
  });

  it('closes when its Place leaves the shown set, and stays closed', async () => {
    await openSite();
    clickMap('2');
    goTo('/?rating=4');
    await settle();
    expect(openCardName()).toBeNull();

    goTo('/');
    await settle();
    expect(openCardName()).toBeNull();
  });
});
