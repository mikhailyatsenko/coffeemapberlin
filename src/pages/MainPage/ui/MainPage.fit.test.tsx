import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { type ComponentProps, type Ref } from 'react';
import { type Map as MapGL } from 'react-map-gl/maplibre';
import { MemoryRouter, type NavigateFunction, Route, Routes, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CollectionTotalsDocument,
  FilteredPlacesDocument,
  type FilteredPlacesQueryVariables,
  type GetPlacesQuery,
  GetPlacesDocument,
} from 'shared/generated/graphql';
import { WEEK_DAYS } from 'shared/lib/openingHours';
import { toggleGuestFavorite, useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { openMap } from 'shared/stores/lastMap';
import { revalidatePlaces, setShowFavorites } from 'shared/stores/places';
import { MainPage } from './MainPage';

type Place = GetPlacesQuery['places']['places'][number];
type MapProps = ComponentProps<typeof MapGL>;
type Point = [number, number];

const { fitBounds, flyTo, mapProps } = vi.hoisted(() => ({
  fitBounds: vi.fn(),
  flyTo: vi.fn(),
  mapProps: vi.fn<(props: MapProps) => void>(),
}));

/** The real map needs WebGL. This one is loaded at once and stands still. */
vi.mock('react-map-gl/maplibre', async () => {
  const { useEffect, useImperativeHandle, useRef } = await import('react');
  const container = document.createElement('div');
  const map = {
    fitBounds,
    flyTo,
    getContainer: () => container,
    project: () => ({ x: 0, y: 0 }),
    hasImage: () => true,
  };
  return {
    Map: ({ ref, ...props }: MapProps & { ref: Ref<unknown> }) => {
      const onLoadRef = useRef(props.onLoad);
      mapProps(props);
      useImperativeHandle(ref, () => map, []);
      useEffect(() => {
        onLoadRef.current?.(new Event('load') as never);
      }, []);
      return null;
    },
    Source: () => null,
    Layer: () => null,
    Popup: () => null,
    GeolocateControl: () => null,
    NavigationControl: () => null,
  };
});
vi.mock('widgets/PlacesList', () => ({ PlacesList: () => null }));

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
    openingHours: [],
    neighborhood: 'Mitte',
  },
});

const FIRST = [
  place('1', 'Alpha', [13.4, 52.5]),
  place('2', 'Alpine', [13.3, 52.55]),
  place('3', 'Beta', [13.5, 52.4]),
];
const MORE = [place('4', 'Alps', [13.2, 52.45])];
const ALPS_AND_ALL_AL = [
  [13.2, 52.45],
  [13.4, 52.55],
];
const RATED_4 = [
  [13.4, 52.4],
  [13.5, 52.5],
];

const batchMock = (variables: Record<string, unknown>, places: Place[], delay = 0): MockedResponse => ({
  request: { query: GetPlacesDocument, variables },
  maxUsageCount: Number.POSITIVE_INFINITY,
  delay,
  result: { data: { places: { __typename: 'PlacesResult', places, total: 4 } } },
});

const filteredMock = (delay: number): MockedResponse<Record<string, unknown>, FilteredPlacesQueryVariables> => ({
  request: { query: FilteredPlacesDocument },
  variableMatcher: () => true,
  delay,
  maxUsageCount: Number.POSITIVE_INFINITY,
  result: ({ minRating }) => {
    // Nothing has 4.5.
    const found = minRating === 4 ? [FIRST[0], FIRST[2]] : [];
    return {
      data: {
        filteredPlaces: {
          __typename: 'FilteredPlacesResult',
          places: found.map((item) => ({
            ...item,
            properties: { ...item.properties, favoriteCount: 0, ownRating: null, shortlistIds: [] },
          })),
          total: found.length,
        },
      },
    };
  },
});

const failingMock: MockedResponse<Record<string, unknown>, FilteredPlacesQueryVariables> = {
  request: { query: FilteredPlacesDocument },
  variableMatcher: ({ minRating }) => minRating === 3,
  error: new Error('No connection'),
};

let navigate: NavigateFunction;
const Navigation = () => {
  navigate = useNavigate();
  return null;
};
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

const openSite = async (path = '/', { moreDelay = 0, filteredDelay = 0, first = FIRST } = {}) => {
  render(
    <MockedProvider
      mocks={[
        batchMock({ limit: 60, offset: 0 }, first),
        batchMock({ offset: 60 }, MORE, moreDelay),
        failingMock,
        filteredMock(filteredDelay),
        { request: { query: CollectionTotalsDocument }, result: { data: { collections: [] } } },
      ]}
    >
      <MemoryRouter initialEntries={[path]}>
        <Navigation />
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/place/:id" element={null} />
        </Routes>
      </MemoryRouter>
    </MockedProvider>,
  );
  await settle();
};

const lastMapProps = () => mapProps.mock.lastCall![0];
const type = (value: string) => {
  fireEvent.change(screen.getByRole('searchbox'), { target: { value } });
};
/** A move the library reports; one by hand comes with the event that caused it. */
const moveMap = ({ byHand, ...eventData }: { byHand: boolean; geolocateSource?: boolean }) => {
  const target = { getCenter: () => ({ lng: 13.35, lat: 52.51 }), getZoom: () => 14 };
  act(() => {
    const move: unknown = { target, originalEvent: byHand ? new MouseEvent('mousemove') : undefined, ...eventData };
    lastMapProps().onMove?.(move as Parameters<NonNullable<MapProps['onMove']>>[0]);
  });
};
const fittedBounds = () => fitBounds.mock.calls.map(([bounds]) => bounds);
const expectNoMove = () => {
  expect(fitBounds).not.toHaveBeenCalled();
  expect(flyTo).not.toHaveBeenCalled();
};
const forgetMoves = () => {
  fitBounds.mockClear();
  flyTo.mockClear();
};

describe('MainPage: the map and its results', () => {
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

  it('fits the results of new Filters once they are shown, not when the address changes', async () => {
    await openSite('/', { filteredDelay: 100 });
    expectNoMove();

    goTo('/?rating=4');
    await settle(40);
    expectNoMove();

    await waitFor(() => {
      expect(fittedBounds()).toEqual([RATED_4]);
    });
  });

  it('fits an address opened with Filters at once, without a flight', async () => {
    await openSite('/?rating=4');

    expect(fittedBounds()).toEqual([RATED_4]);
    expect(fitBounds.mock.calls[0][1]).toMatchObject({ duration: 0 });
  });

  it('fits an address with Search only when every Place has loaded', async () => {
    await openSite('/?q=al', { moreDelay: 100 });
    expectNoMove();

    await waitFor(() => {
      expect(fittedBounds()).toEqual([ALPS_AND_ALL_AL]);
    });
  });

  it.each([
    ['who moved it', { byHand: true }],
    ['who asked for their location', { byHand: false, geolocateSource: true }],
  ])('leaves the map to a person %s before the rest of the Places arrived', async (_, move) => {
    await openSite('/?q=al', { moreDelay: 100 });
    moveMap(move);

    await settle(150);
    expectNoMove();
  });

  it('fits Search when typing stops, not on each letter', async () => {
    await openSite();
    type('a');
    await settle(100);
    type('al');
    await settle(100);
    expectNoMove();

    await waitFor(() => {
      expect(fittedBounds()).toEqual([ALPS_AND_ALL_AL]);
    });
  });

  it('fits what was typed while the map still moved by hand', async () => {
    await openSite();
    type('al');
    moveMap({ byHand: true });

    await settle(400);
    expect(fittedBounds()).toEqual([ALPS_AND_ALL_AL]);
  });

  it('comes no closer than streets for a single Place', async () => {
    await openSite('/?q=beta');

    expect(fittedBounds()).toEqual([
      [
        [13.5, 52.4],
        [13.5, 52.4],
      ],
    ]);
    const { maxZoom } = fitBounds.mock.calls[0][1];
    expect(maxZoom).toBeGreaterThanOrEqual(15);
    expect(maxZoom).toBeLessThanOrEqual(16);
  });

  it('stays when nothing is found', async () => {
    await openSite();
    goTo('/?rating=4.5');
    await settle();
    expect(screen.getByRole('button', { name: 'Reset Filters' })).toBeInTheDocument();
    expectNoMove();
  });

  it('returns to the default view of Berlin on a reset', async () => {
    await openSite('/?rating=4');
    forgetMoves();

    goTo('/');
    await settle();

    expect(fitBounds).not.toHaveBeenCalled();
    expect(flyTo).toHaveBeenCalledOnce();
    expect(flyTo.mock.calls[0][0]).toMatchObject({ center: [13.397000808436752, 52.5182315090094], zoom: 12 });
  });

  it('stays when the rest of the Places arrives, also after a move by hand', async () => {
    await openSite('/', { moreDelay: 80 });
    moveMap({ byHand: true });
    await settle(120);
    expectNoMove();
  });

  it('fits Favorites when they are switched on, not when one is taken away', async () => {
    useGuestFavoritesStore.setState({ ids: ['1', '3', '4'] });
    await openSite();
    act(() => {
      setShowFavorites(true);
    });
    expect(fittedBounds()).toEqual([
      [
        [13.2, 52.4],
        [13.5, 52.5],
      ],
    ]);
    forgetMoves();

    act(() => {
      toggleGuestFavorite('4');
    });
    await settle();
    expectNoMove();
  });

  it('keeps the view on a return from a Place, and moves again with a new set', async () => {
    await openSite('/?rating=4');
    moveMap({ byHand: false });
    forgetMoves();

    goTo('/place/1');
    goTo(-1);
    await settle();
    expectNoMove();
    expect(lastMapProps().initialViewState).toMatchObject({ zoom: 14 });

    goTo('/?q=al');
    await settle();
    expect(fittedBounds()).toEqual([ALPS_AND_ALL_AL]);
  });

  it('opens with the last view again after Filters that failed to load', async () => {
    await openSite('/?rating=4');
    moveMap({ byHand: true });
    goTo('/?rating=3');
    await settle();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    forgetMoves();
    mapProps.mockClear();

    goTo(-1);
    await settle();
    expectNoMove();
    expect(mapProps.mock.calls[0][0].initialViewState).toMatchObject({ longitude: 13.35, zoom: 14 });
  });

  it('keeps the view when a Place was opened before the map moved to what was typed', async () => {
    await openSite();
    moveMap({ byHand: true });
    type('al');
    fireEvent.click(document.body);
    goTo('/place/1');
    forgetMoves();

    goTo(-1);
    await settle();
    expect(screen.getByRole('searchbox')).toHaveValue('al');
    expectNoMove();
  });

  it('stays where it is when the clock changes which Places are open, and renders only then', async () => {
    const withHours = (item: Place, hours: string): Place => ({
      ...item,
      properties: {
        ...item.properties,
        openingHours: WEEK_DAYS.map((day) => ({ __typename: 'OpeningHour', day, hours })),
      },
    });
    const turnClock = (time: string) => {
      vi.setSystemTime(new Date(time));
      act(() => {
        document.dispatchEvent(new Event('visibilitychange'));
      });
    };
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-01-06T17:58:00+01:00'));
    await openSite('/?open=now', {
      first: [withHours(FIRST[0], '8 AM to 6 PM'), withHours(FIRST[1], '8 AM to 10 PM')],
    });
    expect(fitBounds).toHaveBeenCalledTimes(1);
    forgetMoves();
    const renders = mapProps.mock.calls.length;

    turnClock('2027-01-06T17:59:00+01:00');
    expect(mapProps).toHaveBeenCalledTimes(renders);

    turnClock('2027-01-06T18:00:00+01:00');
    await settle();
    expect(mapProps.mock.calls.length).toBeGreaterThan(renders);
    expectNoMove();
    vi.useRealTimers();
  });
});
