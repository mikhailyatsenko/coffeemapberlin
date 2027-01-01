import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { type ComponentProps, type Ref } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { type Map as MapGL } from 'react-map-gl/maplibre';
import { MemoryRouter, type NavigateFunction, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CollectionTotalsDocument,
  FilteredPlacesDocument,
  type FilteredPlacesQueryVariables,
  type GetPlacesQuery,
  GetPlacesDocument,
} from 'shared/generated/graphql';
import { type Coordinates } from 'shared/lib/distance';
import { useGuestFavoritesStore } from 'shared/stores/guestFavorites';
import { openMap } from 'shared/stores/lastMap';
import { revalidatePlaces, setShowFavorites } from 'shared/stores/places';
import { useLocatedStore } from '../model/locatedStore';
import { MainPage } from './MainPage';

type Place = GetPlacesQuery['places']['places'][number];
type MapProps = ComponentProps<typeof MapGL>;

const { fitBounds, flyTo, mapProps } = vi.hoisted(() => ({
  fitBounds: vi.fn(),
  flyTo: vi.fn(),
  mapProps: vi.fn<(props: MapProps) => void>(),
}));

/** The real map needs WebGL. This one stands still, holds the controls it is given and shows markers as they are. */
vi.mock('react-map-gl/maplibre', async () => {
  const { useEffect, useImperativeHandle, useState } = await import('react');
  const container = document.createElement('div');
  const map = {
    fitBounds,
    flyTo,
    getContainer: () => container,
    project: () => ({ x: 0, y: 0 }),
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
    Marker: ({ longitude, latitude }: { longitude: number; latitude: number }) => (
      <output aria-label="The person">{`${longitude} ${latitude}`}</output>
    ),
    useControl: (create: () => { onAdd: () => HTMLElement; onRemove: () => void }) => {
      const [control] = useState(create);
      useEffect(() => {
        document.body.append(control.onAdd());
        return () => {
          control.onRemove();
        };
      }, [control]);
      return control;
    },
  };
});
vi.mock('widgets/PlacesList', async () => {
  const { PlaceCard } = await import('features/PlaceCard');
  const { getDistance } = await import('shared/lib/distance');
  return {
    PlacesList: ({
      places,
      placesKey,
      position,
    }: {
      places: Place[];
      placesKey: string | null;
      position: Coordinates | null;
    }) => (
      <ul aria-label="List" data-key={placesKey}>
        {places.map(({ id, properties, geometry }, index) => (
          <li key={id}>
            <PlaceCard
              properties={properties}
              index={index}
              distance={position ? getDistance(position, geometry.coordinates) : undefined}
            />
          </li>
        ))}
      </ul>
    ),
  };
});

const HERE: Coordinates = [13.3, 52.5];
/** The number of the Place says how many hundredths of a degree east of the person it is: about 677 m each. */
const place = (number: number): Place => ({
  __typename: 'Place',
  id: String(number),
  type: 'Feature',
  geometry: { __typename: 'Geometry', type: 'Point', coordinates: [Number(`13.3${number}`), 52.5] },
  properties: {
    __typename: 'PlaceProperties',
    id: String(number),
    name: number === 6 ? 'Roast 6' : `Place ${number}`,
    description: '',
    address: number % 2 ? 'Roast street' : '',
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
const FIRST = [5, 2, 7].map(place);
const MORE = [1, 4, 6, 3].map(place);
const BY_RATING = [5, 2, 7, 1, 4, 6, 3];
const BY_DISTANCE = [1, 2, 3, 4, 5, 6, 7];

const batchMock = (variables: Record<string, unknown>, places: Place[], delay = 0): MockedResponse => ({
  request: { query: GetPlacesDocument, variables },
  maxUsageCount: Number.POSITIVE_INFINITY,
  delay,
  result: { data: { places: { __typename: 'PlacesResult', places, total: 7 } } },
});

/** Whatever the Filters, 7, 2 and 4 match. */
const filteredMock: MockedResponse<Record<string, unknown>, FilteredPlacesQueryVariables> = {
  request: { query: FilteredPlacesDocument },
  variableMatcher: () => true,
  maxUsageCount: Number.POSITIVE_INFINITY,
  result: {
    data: {
      filteredPlaces: {
        __typename: 'FilteredPlacesResult',
        places: [7, 2, 4].map(place).map((item) => ({
          ...item,
          properties: { ...item.properties, favoriteCount: 0, ownRating: null },
        })),
        total: 3,
      },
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

const openSite = async (path = '/', { moreDelay = 0 } = {}) => {
  render(
    <MockedProvider
      mocks={[
        batchMock({ limit: 60, offset: 0 }, FIRST),
        batchMock({ offset: 60 }, MORE, moreDelay),
        filteredMock,
        { request: { query: CollectionTotalsDocument }, result: { data: { collections: [] } } },
      ]}
    >
      <MemoryRouter initialEntries={[path]}>
        <Address />
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/place/:id" element={null} />
        </Routes>
        <Toaster />
      </MemoryRouter>
    </MockedProvider>,
  );
  await settle();
};

const getCurrentPosition = vi.fn<Geolocation['getCurrentPosition']>();
const queryPermission = vi.fn();
const setGeolocation = (value: unknown) => {
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value });
};
const answerWith = (position: Coordinates) => {
  act(() => {
    const [onSuccess] = getCurrentPosition.mock.lastCall!;
    const [longitude, latitude] = position;
    onSuccess({ coords: { longitude, latitude } } as unknown as GeolocationPosition);
  });
};
const failWith = (code: number) => {
  act(() => {
    getCurrentPosition.mock.lastCall![1]?.({ code } as unknown as GeolocationPositionError);
  });
};

const list = () => screen.getByRole('list', { name: 'List' });
const shown = () =>
  within(list())
    .queryAllByRole('heading')
    .map((name) => Number(name.textContent?.split(' ')[1]));
const chip = () => screen.getByRole('button', { name: /^(near me|locating…)$/i });
const mapButton = () => screen.getByRole('button', { name: 'Find my location' });
const turnOn = async (button = chip()) => {
  fireEvent.click(button);
  answerWith(HERE);
  await settle();
};
const forgetMoves = () => {
  fitBounds.mockClear();
  flyTo.mockClear();
};
const expectNoMove = () => {
  expect(fitBounds).not.toHaveBeenCalled();
  expect(flyTo).not.toHaveBeenCalled();
};
const expectOff = () => {
  expect(shown()).toEqual(BY_RATING);
  expect(chip()).toHaveAttribute('aria-pressed', 'false');
  expect(chip()).toHaveTextContent('Near me');
  expect(screen.queryByText(/ km$/)).not.toBeInTheDocument();
  expectNoMove();
};

describe('MainPage: Near me', () => {
  beforeEach(async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    setGeolocation({ getCurrentPosition });
    Object.defineProperty(navigator, 'permissions', { configurable: true, value: { query: queryPermission } });
    queryPermission.mockResolvedValue({ state: 'prompt' });
    // The map's own code is loaded lazily; later than that it would eat into the tests' waits.
    await import('widgets/Map/ui/MainMap');
  });

  afterEach(() => {
    cleanup();
    openMap('/?q=another-map');
    openMap('/');
    revalidatePlaces();
    useLocatedStore.setState({ located: null });
    useGuestFavoritesStore.setState({ ids: [], infoShown: false });
    forgetMoves();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
    toast.remove();
  });

  it('puts the nearest first with their distances, and brings the map to the person and the five nearest', async () => {
    await openSite();
    expect(getCurrentPosition).not.toHaveBeenCalled();

    fireEvent.click(chip());
    expect(chip()).toHaveTextContent('Locating…');
    fireEvent.click(chip());
    fireEvent.click(mapButton());
    expect(getCurrentPosition).toHaveBeenCalledOnce();
    expect(getCurrentPosition.mock.lastCall![2]).toMatchObject({ timeout: 10_000 });
    expect(shown()).toEqual(BY_RATING);

    answerWith(HERE);
    await settle();
    expect(shown()).toEqual(BY_DISTANCE);
    expect(list().querySelector('li')).toHaveTextContent('680 m away');
    expect(screen.getByText('2.0 km')).toBeInTheDocument();
    expect(chip()).toHaveAttribute('aria-pressed', 'true');
    expect(address()).toBe('/?sort=near');
    expect(screen.getByRole('status', { name: 'The person' })).toHaveTextContent('13.3 52.5');
    expect(fitBounds).toHaveBeenCalledOnce();
    expect(fitBounds.mock.calls[0][0]).toEqual([HERE, [13.35, 52.5]]);
  });

  it('is not a Filter: it is not counted, and the row says how many Places there are', async () => {
    await openSite();
    await turnOn();

    expect(screen.getByRole('button', { name: 'Open filters' })).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Filters' })).getByText('7 places')).toBeInTheDocument();
  });

  it('is turned on by the map’s button too, which then finds the person anew and never turns it off', async () => {
    await openSite();
    await turnOn(mapButton());
    expect(chip()).toHaveAttribute('aria-pressed', 'true');
    const key = list().dataset.key;
    forgetMoves();

    fireEvent.click(mapButton());
    answerWith([13.37, 52.5]);
    await settle();
    expect(shown()).toEqual([7, 6, 5, 4, 3, 2, 1]);
    expect(list().dataset.key).not.toBe(key);
    expect(fitBounds).toHaveBeenCalledOnce();
    expect(chip()).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(chip());
    expect(address()).toBe('/');
    expect(shown()).toEqual(BY_RATING);
  });

  it.each([
    ['the chip', () => fireEvent.click(chip())],
    ['“Clear all”', () => fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))],
    [
      'Back',
      () => {
        goTo(-1);
      },
    ],
  ])('turned off by %s leaves the map where it is', async (_, turnOff) => {
    await openSite();
    await turnOn();
    forgetMoves();

    turnOff();
    await settle();
    expect(address()).toBe('/');
    expectOff();
    expect(screen.queryByRole('status', { name: 'The person' })).not.toBeInTheDocument();

    // The map has settled there: a later set moves it as ever.
    goTo('/?rating=4');
    await settle();
    expect(fitBounds).toHaveBeenCalledOnce();
  });

  it('turned off beside Filters leaves the map where it is, while new Filters move it to the nearest', async () => {
    await openSite();
    await turnOn();
    forgetMoves();

    goTo('/?rating=4&sort=near');
    await settle();
    expect(shown()).toEqual([2, 4, 7]);
    expect(fitBounds.mock.calls[0][0]).toEqual([HERE, [13.37, 52.5]]);
    forgetMoves();

    fireEvent.click(chip());
    await settle();
    expect(address()).toBe('/?rating=4');
    expect(shown()).toEqual([7, 2, 4]);
    expectNoMove();
  });

  it('puts the nearest first in Search, whether the name matches or the address, and in Favorites', async () => {
    useGuestFavoritesStore.setState({ ids: ['6', '3'] });
    await openSite('/?q=roast');
    expect(shown()).toEqual([6, 5, 7, 1, 3]);
    await turnOn();
    expect(address()).toBe('/?q=roast&sort=near');
    expect(shown()).toEqual([1, 3, 5, 6, 7]);

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
    act(() => {
      setShowFavorites(true);
    });
    expect(shown()).toEqual([3, 6]);
  });

  it.each([
    [
      'refused',
      () => {
        failWith(1);
      },
      /browser’s settings/,
    ],
    [
      'not available',
      () => {
        failWith(2);
      },
      /isn’t available/,
    ],
    [
      'not found in time',
      () => {
        failWith(3);
      },
      /too long/,
    ],
    [
      'far from Berlin',
      () => {
        answerWith([9.99, 53.55]);
      },
      'You seem to be far from Berlin',
    ],
  ])('says that the location is %s, and changes nothing else', async (_, end, message) => {
    await openSite();
    fireEvent.click(chip());
    end();
    await settle();

    expect(screen.getByText(message)).toBeInTheDocument();
    expect(address()).toBe('/');
    expectOff();

    // It can be tried again.
    await turnOn();
    expect(shown()).toEqual(BY_DISTANCE);
  });

  it('stays as it was when finding the person anew fails', async () => {
    await openSite();
    await turnOn();
    forgetMoves();
    fireEvent.click(mapButton());
    failWith(3);
    await settle();

    expect(shown()).toEqual(BY_DISTANCE);
    expect(chip()).toHaveAttribute('aria-pressed', 'true');
    expectNoMove();
  });

  it('says so where the browser has no geolocation', async () => {
    setGeolocation(undefined);
    await openSite();
    fireEvent.click(chip());
    await settle();

    expect(screen.getByText(/isn’t available/)).toBeInTheDocument();
    expectOff();
  });

  it.each(['prompt', 'denied'])('never asks for the location by itself: the permission is "%s"', async (state) => {
    queryPermission.mockResolvedValue({ state });
    await openSite('/?sort=near');

    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(address()).toBe('/?sort=near');
    expectOff();

    await turnOn();
    expect(shown()).toEqual(BY_DISTANCE);
  });

  it('uses the location at once in an address when that was allowed before', async () => {
    queryPermission.mockResolvedValue({ state: 'granted' });
    await openSite('/?sort=near');
    answerWith(HERE);
    await settle();

    expect(shown()).toEqual(BY_DISTANCE);
    expect(chip()).toHaveAttribute('aria-pressed', 'true');
  });

  it('keeps the order and the view on a return from a Place, without finding the person again', async () => {
    await openSite();
    await turnOn();
    const key = list().dataset.key;
    act(() => {
      const target = { getCenter: () => ({ lng: 13.35, lat: 52.51 }), getZoom: () => 14 };
      const move: unknown = { target };
      mapProps.mock.lastCall![0].onMove?.(move as Parameters<NonNullable<MapProps['onMove']>>[0]);
    });
    forgetMoves();

    goTo('/place/1');
    goTo(-1);
    await settle();
    expect(shown()).toEqual(BY_DISTANCE);
    expect(list().dataset.key).toBe(key);
    expect(mapProps.mock.lastCall![0].initialViewState).toMatchObject({ zoom: 14 });
    expect(getCurrentPosition).toHaveBeenCalledOnce();
    expectNoMove();
  });

  it('doesn’t bring the person back to the main page they left while it was finding them', async () => {
    await openSite();
    fireEvent.click(chip());
    goTo('/place/1');
    answerWith(HERE);
    await settle();
    expect(address()).toBe('/place/1');
  });

  it('ends the view of one Place, as Search does', async () => {
    await openSite('/?place=5');
    expect(shown()).toEqual([5]);

    await turnOn(mapButton());
    expect(address()).toBe('/?sort=near');
    expect(shown()).toEqual(BY_DISTANCE);
    expect(fitBounds.mock.calls[0][0]).toEqual([HERE, [13.35, 52.5]]);
  });

  it('leaves Favorites and the map alone when Back only turns it off', async () => {
    useGuestFavoritesStore.setState({ ids: ['6', '3'] });
    await openSite();
    act(() => {
      setShowFavorites(true);
    });
    await turnOn(mapButton());
    expect(shown()).toEqual([3, 6]);
    forgetMoves();

    goTo(-1);
    await settle();
    expect(address()).toBe('/');
    expect(shown()).toEqual([6, 3]);
    expectNoMove();
  });

  it('is not turned on after “Clear all” pressed while it was finding the person', async () => {
    await openSite('/?rating=4');
    fireEvent.click(chip());
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(chip()).toHaveTextContent('Near me');
    answerWith(HERE);
    await settle();
    expect(address()).toBe('/');
    expect(shown()).toEqual(BY_RATING);
  });

  it('joins what was applied while it was finding the person', async () => {
    await openSite();
    fireEvent.click(chip());
    goTo('/?rating=4');
    await settle();
    answerWith(HERE);
    await settle();
    expect(address()).toBe('/?rating=4&sort=near');
    expect(shown()).toEqual([2, 4, 7]);
  });

  it('waits for the Places before it says that none is near', async () => {
    await openSite('/', { moreDelay: 80 });
    fireEvent.click(chip());
    answerWith([14.1, 52.5]);
    await settle(10);
    expect(chip()).toHaveTextContent('Locating…');
    await waitFor(() => {
      expect(screen.getByText('You seem to be far from Berlin')).toBeInTheDocument();
    });
  });

  it('keeps the coordinates out of the address, the storage and the history', async () => {
    await openSite();
    await turnOn();
    const kept = address() + JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage });
    expect(kept).not.toMatch(/13\.3|52\.5/);
    expect(list().dataset.key).not.toMatch(/13\.3|52\.5/);
  });
});
