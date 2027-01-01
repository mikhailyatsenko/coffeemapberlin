import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Link,
  MemoryRouter,
  type NavigateFunction,
  Route,
  Routes,
  type To,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AvailableNeighborhoodsDocument,
  CollectionTotalsDocument,
  FeatureGroupsDocument,
  FilteredPlaceIdsDocument,
  FilteredPlacesCountDocument,
  FilteredPlacesDocument,
  GetPlacesDocument,
  type FilteredPlacesQueryVariables,
  type GetPlacesQuery,
} from 'shared/generated/graphql';
import { WEEK_DAYS } from 'shared/lib/openingHours';
import { setFilterPanelOpen } from 'shared/stores/filters';
import { setShowFavorites, usePlacesStore } from 'shared/stores/places';
import { MainPage } from './MainPage';

type Place = GetPlacesQuery['places']['places'][number];

/** Stands in for the map: lists the Places it is given. */
vi.mock('widgets/Map', () => ({
  MainMapLazy: ({ placesGeo }: { placesGeo: { features: Place[] } }) => (
    <ul aria-label="Map">
      {placesGeo.features.map((place) => (
        <li key={place.id}>{place.properties.name}</li>
      ))}
    </ul>
  ),
}));
vi.mock('widgets/PlacesList', () => ({ PlacesList: () => null }));
vi.mock('shared/constants/collections', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  PUBLISHED_COLLECTIONS: [
    { ortsteil: 'mitte', theme: 'dog-friendly' },
    { ortsteil: 'kreuzberg', theme: 'work' },
    { ortsteil: 'kreuzberg', theme: 'breakfast-brunch' },
    { ortsteil: 'neukoelln', theme: 'work' },
  ],
  // Not in the order of our lists; Prenzlauer Berg isn't published.
  POPULAR_COLLECTIONS: [
    { ortsteil: 'kreuzberg', theme: 'breakfast-brunch' },
    { ortsteil: 'prenzlauer-berg', theme: 'work' },
    { ortsteil: 'neukoelln', theme: 'work' },
    { ortsteil: 'mitte', theme: 'dog-friendly' },
  ],
}));

/** The hours of some Places on every day; the others' aren't known. */
const HOURS: Record<string, string> = { a: '8 AM to 6 PM', dog: '8 AM to 10 PM', few: '8 PM to 11 PM' };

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
    openingHours: HOURS[id]
      ? WEEK_DAYS.map((day) => ({ __typename: 'OpeningHour' as const, day, hours: HOURS[id] }))
      : [],
    neighborhood: 'Mitte',
  },
});

const getPlacesMock = (variables: Record<string, unknown>, places: Place[]): MockedResponse => ({
  request: { query: GetPlacesDocument, variables },
  result: { data: { places: { __typename: 'PlacesResult', places, total: places.length } } },
});

/** What the server answers to Filters, by the ids of the Places; Filters it has no answer for find nothing. */
const FILTERED: Array<[FilteredPlacesQueryVariables, string[]]> = [
  [{ minRating: 4, neighborhood: ['Mitte'], featureIds: ['dogsAllowed'] }, ['dog']],
  [{ neighborhood: ['Mitte'] }, ['dog', 'mitte']],
  [{ minRating: 4 }, ['a', 'dog']],
  [{ neighborhood: ['Mitte', 'Pankow'] }, ['dog', 'mitte']],
  [{ minRating: 4.5 }, ['a']],
  [{ minRating: 3 }, ['z', 'few', 'a']],
];
const asKey = ({ minRating, neighborhood, featureIds }: FilteredPlacesQueryVariables) =>
  JSON.stringify([minRating, neighborhood, featureIds]);
const filteredRequest = vi.fn();

const filteredMock = (delay = 0): MockedResponse<Record<string, unknown>, FilteredPlacesQueryVariables> => ({
  request: { query: FilteredPlacesDocument },
  variableMatcher: () => true,
  delay,
  maxUsageCount: Number.POSITIVE_INFINITY,
  result: (variables) => {
    filteredRequest(variables);
    const ids = FILTERED.find(([filters]) => asKey(filters) === asKey(variables))?.[1] ?? [];
    return {
      data: {
        filteredPlaces: {
          __typename: 'FilteredPlacesResult',
          places: ids.map((id) => ({
            ...place(id),
            properties: { ...place(id).properties, favoriteCount: 0, ownRating: null },
          })),
          total: ids.length,
        },
      },
    };
  },
});

const neighborhoodsRequest = vi.fn();
const featuresRequest = vi.fn();

const neighborhoodsMock: MockedResponse = {
  request: { query: AvailableNeighborhoodsDocument },
  result: () => {
    neighborhoodsRequest();
    return {
      data: {
        availableNeighborhoods: {
          __typename: 'AvailableNeighborhoodsResponse',
          neighborhoods: ['Mitte', 'Pankow'],
          total: 2,
        },
      },
    };
  },
};

const featuresMock: MockedResponse = {
  request: { query: FeatureGroupsDocument },
  result: () => {
    featuresRequest();
    return {
      data: {
        featureGroups: [
          {
            __typename: 'FeatureGroup',
            id: 'company',
            label: "Who's coming",
            features: [
              { __typename: 'Feature', id: 'kidFriendly', label: 'Kid-friendly' },
              { __typename: 'Feature', id: 'dogsAllowed', label: 'Dogs allowed' },
            ],
          },
        ],
      },
    };
  },
};

const countMock: MockedResponse = {
  request: { query: FilteredPlacesCountDocument },
  variableMatcher: () => true,
  maxUsageCount: Number.POSITIVE_INFINITY,
  result: { data: { filteredPlaces: { __typename: 'PlacesResponse', total: 12 } } },
};

const countRequest = vi.fn();
const countsMock = (
  getTotal: (variables: FilteredPlacesQueryVariables) => number,
): MockedResponse<Record<string, unknown>, FilteredPlacesQueryVariables> => ({
  request: { query: FilteredPlacesCountDocument },
  variableMatcher: () => true,
  maxUsageCount: Number.POSITIVE_INFINITY,
  result: (variables) => {
    countRequest(variables);
    return { data: { filteredPlaces: { __typename: 'PlacesResponse', total: getTotal(variables) } } };
  },
});

const totalsMock = (neukoelln = 19): MockedResponse => {
  const row = (id: string, theme: string, total: number) => ({
    __typename: 'CollectionSummary',
    ortsteil: { __typename: 'Ortsteil', id },
    theme,
    total,
  });
  return {
    request: { query: CollectionTotalsDocument },
    result: {
      data: {
        collections: [
          row('mitte', 'dogFriendly', 30),
          row('prenzlauer-berg', 'work', 32),
          row('kreuzberg', 'work', 26),
          row('kreuzberg', 'breakfastBrunch', 43),
          row('neukoelln', 'work', neukoelln),
        ],
      },
    },
  };
};

const VisitedCollection = () => {
  const { pathname, state } = useLocation();
  return (
    <p>
      {pathname} from {state?.source}
    </p>
  );
};

let navigate: NavigateFunction;
const Address = () => {
  navigate = useNavigate();
  const { pathname, search } = useLocation();
  return (
    <>
      <output aria-label="Address">{decodeURIComponent(pathname + search)}</output>
      <Link to="/">Logo</Link>
      <Link to="/place/a">A Place</Link>
    </>
  );
};
const address = () => screen.getByRole('status', { name: 'Address' }).textContent;
const goTo = (to: To | number) => {
  act(() => {
    if (typeof to === 'number') navigate(to);
    else navigate(to);
  });
};

const renderMap = (path = '/', { totals = totalsMock(), mocks = [] as MockedResponse[] } = {}) =>
  render(
    <MockedProvider
      mocks={[
        // The first mock that fits answers, so a test's own go before the usual ones.
        ...mocks,
        getPlacesMock({ limit: 60, offset: 0 }, [place('a'), place('b'), place('dog')]),
        getPlacesMock({ offset: 60 }, []),
        filteredMock(),
        neighborhoodsMock,
        featuresMock,
        countMock,
        totals,
      ]}
    >
      <MemoryRouter initialEntries={[path]}>
        <Address />
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/place/:id" element={<p>Place page</p>} />
          <Route path="/cafes/:ortsteil/:theme" element={<VisitedCollection />} />
        </Routes>
      </MemoryRouter>
    </MockedProvider>,
  );

const EVERY_PLACE = ['Place a', 'Place b', 'Place dog'];
/** The quick chips, in their order. */
const QUICK = ['Open now', 'Near me', 'Laptop-friendly', 'Outdoor seating', 'Dog-friendly'];
const ALL_FILTERS = '/?neighborhood=Mitte&rating=4&features=dogsAllowed';
const searchInput = () => screen.getByRole('searchbox', { name: /search coffee shops/i });
const filterButton = async (active?: number) =>
  await screen.findByRole('button', { name: active ? `Open filters, ${active} active` : 'Open filters' });

const mapPlaces = () =>
  within(screen.getByRole('list', { name: 'Map' }))
    .queryAllByRole('listitem')
    .map((item) => item.textContent);

const expectPlaces = async (names: string[]) => {
  await waitFor(() => {
    expect(mapPlaces()).toEqual(names);
  });
};
const settle = async (ms = 20) => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
};

const everyPlaceIsFavorite = () => {
  act(() => {
    usePlacesStore.setState(({ places }) => ({
      places: places.map((item) => ({ ...item, properties: { ...item.properties, isFavorite: true } })),
    }));
    setShowFavorites(true);
  });
};

describe('MainPage', () => {
  afterEach(() => {
    // Before the stores are reset: a page still mounted would fill them again.
    cleanup();
    setFilterPanelOpen(false);
    setShowFavorites(false);
    vi.clearAllMocks();
    usePlacesStore.setState({ places: [], hasInitialBatchLoaded: false, hasMoreBatchLoaded: false });
  });

  describe('opened from an address', () => {
    it('shows every Place without parameters and asks for nothing more', async () => {
      renderMap('/?utm_source=newsletter');

      await expectPlaces(EVERY_PLACE);
      await settle();
      expect((await filterButton()).textContent).toBe('');
      expect(filteredRequest).not.toHaveBeenCalled();
      expect(neighborhoodsRequest).not.toHaveBeenCalled();
      expect(featuresRequest).not.toHaveBeenCalled();
      expect(address()).toBe('/?utm_source=newsletter');
    });

    it('shows the Places of its Filters and Search, the count on the button and the text in Search', async () => {
      renderMap(`${ALL_FILTERS}&q=dog`);

      expect(searchInput()).toHaveValue('dog');
      await expectPlaces(['Place dog']);
      expect((await filterButton(3)).textContent).toBe('3');
      expect(filteredRequest).toHaveBeenCalledTimes(1);
    });

    it('never shows every Place as the result while its Filters load', async () => {
      renderMap('/?neighborhood=Mitte', { mocks: [filteredMock(500)] });

      await waitFor(() => {
        expect(usePlacesStore.getState().places).toHaveLength(3);
      });
      expect(mapPlaces()).toEqual([]);
      expect(screen.queryByText(/no coffee shops found|no places found/i)).toBeNull();
      await expectPlaces(['Place dog', 'Place mitte']);
    });

    it('drops values that don’t exist instead of finding nothing', async () => {
      renderMap('/?neighborhood=Mitte&neighborhood=Atlantis&features=teleport&rating=99');

      await expectPlaces(['Place dog', 'Place mitte']);
      expect(await filterButton(1)).toBeInTheDocument();
    });

    it('shows every Place when none of its values exist', async () => {
      renderMap('/?neighborhood=Atlantis&rating=abc');

      await expectPlaces(EVERY_PLACE);
      expect(await filterButton()).toBeInTheDocument();
    });

    it('uses the values as they are when the lists to check them against fail', async () => {
      renderMap(ALL_FILTERS, {
        mocks: [
          { request: { query: AvailableNeighborhoodsDocument }, error: new Error('down') },
          { request: { query: FeatureGroupsDocument }, error: new Error('down') },
        ],
      });

      await expectPlaces(['Place dog']);
      expect(await filterButton(3)).toBeInTheDocument();
    });

    it('says that loading failed rather than showing other Places when the request fails', async () => {
      renderMap('/?rating=4', {
        mocks: [{ request: { query: FilteredPlacesDocument }, variableMatcher: () => true, error: new Error('down') }],
      });

      expect(await screen.findByRole('heading', { name: 'Unable to Load Places' })).toBeInTheDocument();
    });
  });

  describe('the order of the API', () => {
    const rated = (id: string, averageRating: number, ratingCount: number) => {
      const item = place(id);
      return { ...item, properties: { ...item.properties, averageRating, ratingCount } };
    };
    const FIRST = getPlacesMock({ limit: 60, offset: 0 }, [rated('z', 4.8, 40), rated('few', 5, 2)]);
    const REST = getPlacesMock({ offset: 60 }, [rated('low', 4.1, 9), rated('dog', 0, 0)]);
    const ORDER = ['Place z', 'Place few', 'Place low', 'Place dog'];

    it.each([
      ['the first batch', [FIRST, { ...REST, delay: 50 }]],
      ['the rest', [{ ...FIRST, delay: 50 }, REST]],
    ])('is kept for every Place and Favorites when %s comes first', async (_, mocks) => {
      renderMap('/', { mocks });
      await expectPlaces(ORDER);

      everyPlaceIsFavorite();

      expect(mapPlaces()).toEqual(ORDER);
    });

    it('is kept for the Places of Filters', async () => {
      renderMap('/?rating=3');

      await expectPlaces(['Place z', 'Place few', 'Place a']);
    });

    it('is kept for the Places that Search finds', async () => {
      renderMap('/?q=place', { mocks: [FIRST, REST] });

      await expectPlaces(ORDER);
    });
  });

  describe('Filters', () => {
    it('go to the address on Apply, not before, and Back and Forward go through them', async () => {
      const user = userEvent.setup();
      renderMap();
      await expectPlaces(EVERY_PLACE);

      await user.click(await filterButton());
      await user.click(await screen.findByRole('button', { name: 'Mitte' }));
      expect(address()).toBe('/');
      await user.click(screen.getByRole('button', { name: 'Apply Filters' }));
      expect(address()).toBe('/?neighborhood=Mitte');
      await expectPlaces(['Place dog', 'Place mitte']);

      await user.click(await filterButton(1));
      await user.click(await screen.findByRole('button', { name: 'Dogs allowed' }));
      await user.click(screen.getByRole('button', { name: '4+' }));
      await user.click(screen.getByRole('button', { name: 'Apply Filters' }));
      expect(address()).toBe(ALL_FILTERS);
      await expectPlaces(['Place dog']);

      goTo(-1);
      await expectPlaces(['Place dog', 'Place mitte']);
      await user.click(await filterButton(1));
      expect(await screen.findByRole('button', { name: 'Mitte' })).toHaveAttribute('aria-pressed', 'true');
      expect(await screen.findByRole('button', { name: 'Dogs allowed' })).toHaveAttribute('aria-pressed', 'false');
      await user.click(screen.getByRole('button', { name: 'Close filters' }));

      goTo(-1);
      await expectPlaces(EVERY_PLACE);
      expect(await filterButton()).toBeInTheDocument();

      goTo(2);
      await expectPlaces(['Place dog']);
      expect(await filterButton(3)).toBeInTheDocument();
    });

    it('chosen but not applied are forgotten when the panel closes', async () => {
      const user = userEvent.setup();
      renderMap();

      await user.click(await filterButton());
      await user.click(await screen.findByRole('button', { name: 'Mitte' }));
      await user.click(screen.getByRole('button', { name: 'Close filters' }));
      await user.click(await filterButton());

      expect(await screen.findByRole('button', { name: 'Mitte' })).toHaveAttribute('aria-pressed', 'false');
      expect(address()).toBe('/');
    });

    it('chosen while the address is still being checked are kept', async () => {
      const user = userEvent.setup();
      renderMap('/?neighborhood=Mitte&features=teleport', { mocks: [{ ...featuresMock, delay: 500 }] });

      await user.click(await filterButton(2));
      await user.click(screen.getByRole('button', { name: '4+' }));
      await screen.findByRole('button', { name: 'Dogs allowed' });
      await user.click(screen.getByRole('button', { name: 'Apply Filters' }));

      expect(address()).toContain('rating=4');
    });

    it('leave the address on Reset, which Back undoes; Search and the parameters of others stay', async () => {
      const user = userEvent.setup();
      renderMap('/?utm_source=a&q=dog&neighborhood=Mitte');
      await expectPlaces(['Place dog']);

      await user.click(await filterButton(1));
      await user.click(screen.getByRole('button', { name: 'Reset' }));
      expect(address()).toBe('/?utm_source=a&q=dog');
      expect(await filterButton()).toBeInTheDocument();

      goTo(-1);
      expect(address()).toBe('/?utm_source=a&q=dog&neighborhood=Mitte');
      expect(await filterButton(1)).toBeInTheDocument();
    });

    it('that find nothing can be reset from the message', async () => {
      renderMap('/?neighborhood=Pankow');

      await userEvent.click(await screen.findByRole('button', { name: 'Reset Filters' }));

      expect(address()).toBe('/');
      await expectPlaces(EVERY_PLACE);
    });

    it('applied unchanged add no step to go back through, however the address was written', async () => {
      const user = userEvent.setup();
      renderMap('/');
      goTo('/?rating=4&fbclid=1');

      await user.click(await filterButton(1));
      await user.click(screen.getByRole('button', { name: 'Apply Filters' }));
      goTo(-1);

      expect(address()).toBe('/');
    });
  });

  describe('Open now', () => {
    const MORNING = '2027-01-06T11:00:00+01:00';
    const EVENING = '2027-01-06T18:00:00+01:00';
    const NIGHT = '2027-01-06T23:30:00+01:00';
    /** As when the minute turns. */
    const turnClock = (time: string) => {
      vi.setSystemTime(new Date(time));
      act(() => {
        document.dispatchEvent(new Event('visibilitychange'));
      });
    };
    const idsMock = (ids: string[]): MockedResponse => ({
      request: { query: FilteredPlaceIdsDocument },
      variableMatcher: () => true,
      maxUsageCount: Number.POSITIVE_INFINITY,
      result: {
        data: {
          filteredPlaces: { __typename: 'PlacesResponse', places: ids.map((id) => ({ __typename: 'Place', id })) },
        },
      },
    });

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(MORNING));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('alone narrows every Place without asking the server, and is counted on the button', async () => {
      renderMap('/?open=now');

      await expectPlaces(['Place a', 'Place dog']);
      expect(await filterButton(1)).toBeInTheDocument();
      expect(await screen.findByText('2 places', { selector: 'section p' })).toBeInTheDocument();
      expect(filteredRequest).not.toHaveBeenCalled();
    });

    it('gives no number before every Place has loaded', async () => {
      renderMap('/?open=now', { mocks: [{ ...getPlacesMock({ offset: 60 }, [place('few')]), delay: 300 }] });

      await expectPlaces(['Place a', 'Place dog']);
      expect(screen.getByText('Loading…')).toBeInTheDocument();
      expect(await screen.findByText('2 places', { selector: 'section p' })).toBeInTheDocument();
    });

    it('narrows what other Filters and Search leave', async () => {
      renderMap('/?open=now&neighborhood=Mitte');
      await expectPlaces(['Place dog']);

      goTo('/?open=now&q=place');
      await expectPlaces(['Place a', 'Place dog']);
    });

    it('follows the clock, in the list and in the number', async () => {
      renderMap('/?open=now');
      await expectPlaces(['Place a', 'Place dog']);

      turnClock(EVENING);

      expect(mapPlaces()).toEqual(['Place dog']);
      expect(screen.getByText('1 place', { selector: 'section p' })).toBeInTheDocument();
    });

    it('leaves Favorites alone', async () => {
      renderMap('/?open=now');
      await expectPlaces(['Place a', 'Place dog']);

      everyPlaceIsFavorite();

      await expectPlaces(EVERY_PLACE);
    });

    it('goes with a press on its chip', async () => {
      renderMap('/?open=now&rating=4');

      await userEvent.click(await screen.findByRole('button', { name: 'Open now', pressed: true }));

      expect(address()).toBe('/?rating=4');
    });

    it('offers its removal when nothing is open', async () => {
      vi.setSystemTime(new Date(NIGHT));
      renderMap('/?open=now');

      await userEvent.click(await screen.findByRole('button', { name: 'Remove open now12 places' }));

      expect(address()).toBe('/');
      await expectPlaces(EVERY_PLACE);
    });

    it('counts what the removal of another Filter would bring by what is open then', async () => {
      renderMap('/?open=now&neighborhood=Pankow&rating=4.5', { mocks: [idsMock(['a', 'b', 'few', 'dog'])] });
      await screen.findByRole('button', { name: 'Remove Pankow2 places' });
      expect(screen.getByRole('button', { name: 'Remove rating 4.5+2 places' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Remove open now12 places' })).toBeInTheDocument();

      turnClock(EVENING);
      expect(screen.getByRole('button', { name: 'Remove Pankow1 place' })).toBeInTheDocument();
    });

    it('left alone by a removal is counted without a request', async () => {
      renderMap('/?open=now&neighborhood=Pankow');

      expect(await screen.findByRole('button', { name: 'Remove Pankow2 places' })).toBeInTheDocument();
    });
  });

  describe('Search', () => {
    it('goes to the address once typing stops, in place of the entry', async () => {
      renderMap('/place/a');
      goTo('/?rating=4');
      await expectPlaces(['Place a', 'Place dog']);

      fireEvent.change(searchInput(), { target: { value: 'd' } });
      fireEvent.change(searchInput(), { target: { value: 'dog' } });
      expect(address()).toBe('/?rating=4');
      await expectPlaces(['Place dog']);
      await waitFor(() => {
        expect(address()).toBe('/?q=dog&rating=4');
      });
      expect(searchInput()).toHaveValue('dog');

      goTo(-1);
      expect(address()).toBe('/place/a');
    });

    it('cleans the address when cleared', async () => {
      renderMap('/?q=dog');

      await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));

      expect(address()).toBe('/');
      await expectPlaces(EVERY_PLACE);
    });

    it('is written before the main page is left, so that Back brings it back', async () => {
      renderMap();
      await expectPlaces(EVERY_PLACE);

      fireEvent.change(searchInput(), { target: { value: 'dog' } });
      await userEvent.click(screen.getByRole('link', { name: 'A Place' }));
      expect(address()).toBe('/place/a');
      await settle(400);
      expect(address()).toBe('/place/a');

      goTo(-1);
      expect(address()).toBe('/?q=dog');
      expect(searchInput()).toHaveValue('dog');
    });

    it('typed before Apply stays with the entry it was typed in', async () => {
      const user = userEvent.setup();
      renderMap('/');
      await expectPlaces(EVERY_PLACE);
      fireEvent.change(searchInput(), { target: { value: 'dog' } });

      await user.click(await filterButton());
      await user.click(screen.getByRole('button', { name: '4+' }));
      await user.click(screen.getByRole('button', { name: 'Apply Filters' }));
      expect(address()).toBe('/?q=dog&rating=4');

      goTo(-1);
      expect(address()).toBe('/?q=dog');
    });

    it('follows Back, which drops what was being typed', async () => {
      renderMap('/?q=bon');
      goTo('/?q=dog');
      expect(searchInput()).toHaveValue('dog');

      fireEvent.change(searchInput(), { target: { value: 'dogs' } });
      goTo(-1);
      expect(searchInput()).toHaveValue('bon');
      await settle(400);
      expect(address()).toBe('/?q=bon');
      expect(searchInput()).toHaveValue('bon');
    });

    it('doesn’t say that nothing is found before every Place has loaded', async () => {
      renderMap('/?q=zzz', { mocks: [{ ...getPlacesMock({ offset: 60 }, [place('zzz')]), delay: 500 }] });

      await waitFor(() => {
        expect(usePlacesStore.getState().places).toHaveLength(3);
      });
      expect(screen.queryByText(/found/i)).toBeNull();
    });
  });

  describe('suggestions while typing', () => {
    const suggestions = () => screen.queryByRole('region', { name: 'Search suggestions' });
    const suggested = () => {
      const row = suggestions();
      return row
        ? within(row)
            .getAllByRole('listitem')
            .map((item) => item.textContent)
        : [];
    };

    it('offer the Neighborhood and Collections, and are announced', async () => {
      renderMap();
      await expectPlaces(EVERY_PLACE);

      await userEvent.type(searchInput(), 'm');
      expect(suggestions()).toBeNull();
      await userEvent.type(searchInput(), 'itte');

      expect(suggested()).toEqual(['Neighborhood: Mitte', 'Dog-friendly cafes in Mitte']);
      expect(screen.getByText('2 suggestions')).toHaveAttribute('role', 'status');
      await expectPlaces(EVERY_PLACE);
    });

    it('apply the Neighborhood by keyboard, keep the other Filters and clear Search; Back undoes it', async () => {
      const user = userEvent.setup();
      renderMap('/?neighborhood=Pankow&rating=4');
      await filterButton(2);

      await user.type(searchInput(), 'mitte');
      expect(suggested()[0]).toBe('Neighborhood: Mitte');
      expect(screen.queryByRole('region', { name: 'Filters' })).toBeNull();
      // Past "Clear search" and the Filters button.
      await user.tab();
      await user.tab();
      await user.tab();
      expect(screen.getByRole('button', { name: 'Neighborhood: Mitte' })).toHaveFocus();
      await user.keyboard('{Enter}');

      expect(address()).toBe('/?neighborhood=Mitte&rating=4');
      expect(searchInput()).toHaveValue('');
      expect(suggestions()).toBeNull();
      expect(await filterButton(2)).toHaveFocus();
      expect(screen.getByRole('button', { name: 'Remove filter: Mitte' })).toBeInTheDocument();

      goTo(-1);
      expect(address()).toBe('/?q=mitte&neighborhood=Pankow&rating=4');
      expect(searchInput()).toHaveValue('mitte');
      expect(suggestions()).toBeNull();
      expect(screen.getByRole('region', { name: 'Filters' })).toBeInTheDocument();
    });

    it('lead to the page of a Collection', async () => {
      const user = userEvent.setup();
      renderMap();

      await user.type(searchInput(), 'dog mitte');
      await user.click(await screen.findByRole('link', { name: 'Dog-friendly cafes in Mitte' }));

      expect(screen.getByText('/cafes/mitte/dog-friendly from main')).toBeInTheDocument();
    });

    it('offer no Collection when the counts fail', async () => {
      renderMap('/', { totals: { request: { query: CollectionTotalsDocument }, error: new Error('down') } });
      await expectPlaces(EVERY_PLACE);

      await userEvent.type(searchInput(), 'mitte');
      await settle();

      expect(suggested()).toEqual(['Neighborhood: Mitte']);
    });

    it('give the row back to the applied Filters once the person turns to something else', async () => {
      const user = userEvent.setup();
      renderMap('/?rating=4');
      await filterButton(1);
      await user.type(searchInput(), 'mitte');
      expect(suggestions()).toBeInTheDocument();

      // As a phone does when its keyboard is closed.
      act(() => {
        searchInput().blur();
      });
      expect(suggestions()).toBeInTheDocument();

      await user.click(screen.getByRole('list', { name: 'Map' }));
      expect(suggestions()).toBeNull();
      expect(screen.getByRole('region', { name: 'Filters' })).toBeInTheDocument();

      await user.click(searchInput());
      expect(suggestions()).toBeInTheDocument();
    });

    it('don’t show, nor ask for anything, for an address that is only opened', async () => {
      const totalsRequest = vi.fn();
      const { result, ...mock } = totalsMock();
      renderMap('/?q=mitte', {
        totals: {
          ...mock,
          result: () => {
            totalsRequest();
            return result as object;
          },
        },
      });
      await expectPlaces(EVERY_PLACE);
      await settle();

      expect(suggestions()).toBeNull();
      expect(totalsRequest).not.toHaveBeenCalled();
    });

    it.each(['/', '/?neighborhood=Mitte'])('leave Favorites for the Neighborhood at %s', async (path) => {
      const user = userEvent.setup();
      renderMap(path);
      await expectPlaces(path === '/' ? EVERY_PLACE : ['Place dog', 'Place mitte']);
      await waitFor(() => {
        expect(usePlacesStore.getState().places).toHaveLength(3);
      });
      everyPlaceIsFavorite();

      await user.type(searchInput(), 'mitte');
      await user.click(screen.getByRole('button', { name: 'Neighborhood: Mitte' }));

      expect(usePlacesStore.getState().showFavorites).toBe(false);
      expect(address()).toBe('/?neighborhood=Mitte');
      await expectPlaces(['Place dog', 'Place mitte']);
      expect(await filterButton(1)).toHaveFocus();
    });
  });

  describe('a link to the map', () => {
    it('without parameters resets Filters, Search and Favorites', async () => {
      renderMap('/?rating=4&q=dog');
      await expectPlaces(['Place dog']);
      everyPlaceIsFavorite();

      await userEvent.click(screen.getByRole('link', { name: 'Logo' }));

      expect(address()).toBe('/');
      expect(searchInput()).toHaveValue('');
      await expectPlaces(EVERY_PLACE);
      expect(usePlacesStore.getState().showFavorites).toBe(false);
    });

    it('resets Search typed a moment ago too', async () => {
      renderMap();
      await expectPlaces(EVERY_PLACE);
      fireEvent.change(searchInput(), { target: { value: 'dog' } });

      await userEvent.click(screen.getByRole('link', { name: 'Logo' }));
      await settle(400);

      expect(address()).toBe('/');
      expect(searchInput()).toHaveValue('');
    });

    it('with Filters turns Favorites off', async () => {
      renderMap();
      await expectPlaces(EVERY_PLACE);
      goTo('/place/a');
      everyPlaceIsFavorite();

      goTo('/?rating=4');

      await expectPlaces(['Place a', 'Place dog']);
      expect(usePlacesStore.getState().showFavorites).toBe(false);
    });

    it('is not needed to turn Favorites off: Back to other Filters does it too', async () => {
      renderMap();
      await expectPlaces(EVERY_PLACE);
      goTo('/?rating=4');
      await expectPlaces(['Place a', 'Place dog']);
      everyPlaceIsFavorite();

      goTo(-1);

      expect(usePlacesStore.getState().showFavorites).toBe(false);
      expect(await filterButton()).toBeInTheDocument();
    });

    it('leaves Favorites on for Search inside them and for Back', async () => {
      renderMap();
      await expectPlaces(EVERY_PLACE);
      everyPlaceIsFavorite();

      fireEvent.change(searchInput(), { target: { value: 'dog' } });
      await waitFor(() => {
        expect(address()).toBe('/?q=dog');
      });
      goTo('/place/a');
      goTo(-1);

      expect(usePlacesStore.getState().showFavorites).toBe(true);
    });
  });

  describe('the row of Filters', () => {
    const findRow = async () => await screen.findByRole('region', { name: 'Filters' });
    const queryRow = () => screen.queryByRole('region', { name: 'Filters' });
    const buttons = (row: HTMLElement) =>
      within(row)
        .getAllByRole('button')
        .map(({ textContent }) => textContent);
    const chip = (name: string) => screen.getByRole('button', { name: `Remove filter: ${name}` });

    it('shows the number of Places and every value, as many as the count on the button', async () => {
      renderMap('/?neighborhood=Mitte&rating=4&features=kidFriendly&features=dogsAllowed');

      const row = await findRow();
      expect(await within(row).findByText('0 places')).toBeInTheDocument();
      expect(await within(row).findByRole('button', { name: 'Remove filter: Kid-friendly' })).toBeInTheDocument();
      expect(buttons(row)).toEqual(['Mitte', '4+', 'Kid-friendly', ...QUICK, 'Clear all']);
      expect(within(row).getByRole('button', { pressed: true })).toHaveAccessibleName('Dog-friendly');
      expect(await filterButton(4)).toBeInTheDocument();
      expect(featuresRequest).toHaveBeenCalledTimes(1);
    });

    it('counts values on the button, not kinds of Filters', async () => {
      renderMap('/?neighborhood=Mitte&neighborhood=Pankow');

      expect((await filterButton(2)).textContent).toBe('2');
      expect(await within(await findRow()).findByText('2 places')).toBeInTheDocument();
    });

    it('removes a value through the address, which Back undoes, and moves the focus to the next one', async () => {
      const user = userEvent.setup();
      renderMap('/?neighborhood=Mitte&rating=4');
      await findRow();

      await user.click(chip('rating 4+'));
      expect(address()).toBe('/?neighborhood=Mitte');
      expect(chip('Mitte')).toHaveFocus();
      await expectPlaces(['Place dog', 'Place mitte']);
      expect(await filterButton(1)).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Remove filter: rating 4+' })).toBeNull();

      goTo(-1);
      expect(address()).toBe('/?neighborhood=Mitte&rating=4');
      expect(chip('rating 4+')).toBeInTheDocument();
    });

    it('loses its last value and leaves the focus on the Filters button', async () => {
      const user = userEvent.setup();
      renderMap('/?rating=4');
      await findRow();

      chip('rating 4+').focus();
      await user.keyboard('{Enter}');

      expect(address()).toBe('/');
      expect(buttons(await findRow())).toEqual(QUICK);
      expect(await filterButton()).toHaveFocus();
      await expectPlaces(EVERY_PLACE);
    });

    it('clears every Filter at once and leaves Search', async () => {
      renderMap(`${ALL_FILTERS}&q=dog`);
      await findRow();

      await userEvent.click(screen.getByRole('button', { name: 'Clear all' }));

      expect(address()).toBe('/?q=dog');
      expect(buttons(await findRow())).toEqual(QUICK);
      expect(await filterButton()).toHaveFocus();
    });

    it('counts the Places that Search leaves', async () => {
      renderMap('/?neighborhood=Mitte&q=dog');

      expect(await within(await findRow()).findByText('1 place')).toBeInTheDocument();
    });

    it('works without the names of Features and doesn’t show their ids', async () => {
      renderMap('/?neighborhood=Mitte&features=kidFriendly', {
        mocks: [{ request: { query: FeatureGroupsDocument }, error: new Error('down') }],
      });
      const row = await findRow();
      await settle();

      expect(row).not.toHaveTextContent('kidFriendly');
      await userEvent.click(chip('a feature'));
      expect(address()).toBe('/?neighborhood=Mitte');
    });

    it('gives no number of the last Filters while others load', async () => {
      renderMap('/', { mocks: [filteredMock(500)] });
      await expectPlaces(EVERY_PLACE);
      goTo('/?rating=4');

      expect(within(await findRow()).getByText('Loading…')).toBeInTheDocument();
      expect(await within(await findRow()).findByText('2 places')).toBeInTheDocument();
    });

    it('is hidden while Favorites are shown', async () => {
      renderMap('/?rating=4');
      await findRow();
      await expectPlaces(['Place a', 'Place dog']);

      everyPlaceIsFavorite();

      expect(queryRow()).toBeNull();
    });

    it('has the quick chips at once, before anything has loaded, and the Collections after them', async () => {
      renderMap();

      const row = await findRow();
      expect(buttons(row)).toEqual(QUICK);
      expect(within(row).queryAllByRole('button', { pressed: true })).toEqual([]);
      const popular = await within(row).findByRole('navigation', { name: 'Popular' });
      expect(popular.previousElementSibling).toContainElement(screen.getByRole('button', { name: 'Dog-friendly' }));
      expect(screen.getByRole('heading', { name: 'Popular' })).toBeInTheDocument();
    });

    it('turns a quick chip on and off with a step of the history each, and the chip keeps the focus', async () => {
      const user = userEvent.setup();
      renderMap('/', { mocks: [featuresMock] });
      await expectPlaces(EVERY_PLACE);
      const row = await findRow();
      const dogs = screen.getByRole('button', { name: 'Dog-friendly' });

      dogs.focus();
      await user.keyboard('{Enter}');
      expect(address()).toBe('/?features=dogsAllowed');
      expect(dogs).toHaveAttribute('aria-pressed', 'true');
      expect(dogs).toHaveFocus();
      expect(buttons(row)).toEqual([...QUICK, 'Clear all']);
      expect(within(row).queryByRole('navigation')).toBeNull();
      expect(await filterButton(1)).toBeInTheDocument();

      await user.keyboard(' ');
      expect(address()).toBe('/');
      expect(dogs).toHaveAttribute('aria-pressed', 'false');
      expect(dogs).toHaveFocus();
      expect(queryRow()).toBe(row);
      await expectPlaces(EVERY_PLACE);

      goTo(-1);
      expect(address()).toBe('/?features=dogsAllowed');
      expect(dogs).toHaveAttribute('aria-pressed', 'true');
      goTo(-1);
      expect(address()).toBe('/');
      // Its name and id are ours.
      expect(featuresRequest).not.toHaveBeenCalled();
    });

    it('adds a quick chip to the other Filters and Search', async () => {
      renderMap('/?neighborhood=Mitte&q=dog');

      await userEvent.click(await screen.findByRole('button', { name: 'Open now' }));
      await userEvent.click(screen.getByRole('button', { name: 'Laptop-friendly' }));

      expect(address()).toBe('/?q=dog&open=now&neighborhood=Mitte&features=laptopFriendly');
    });

    it('shows the quick chips alone for Search without suggestions', async () => {
      renderMap();
      await screen.findByRole('navigation', { name: 'Popular' });

      fireEvent.change(searchInput(), { target: { value: 'zzz' } });

      expect(buttons(await findRow())).toEqual(QUICK);
      expect(screen.queryByRole('navigation', { name: 'Popular' })).toBeNull();
    });

    it('announces the result once it is there', async () => {
      const user = userEvent.setup();
      renderMap();
      await expectPlaces(EVERY_PLACE);
      const status = screen.getByRole('status', { name: '' });
      expect(status).toBeEmptyDOMElement();

      await user.click(await filterButton());
      await user.click(screen.getByRole('button', { name: '4+' }));
      await user.click(screen.getByRole('button', { name: 'Apply Filters' }));

      await waitFor(() => {
        expect(status).toHaveTextContent('2 places');
      });
    });
  });

  describe('Filters that find nothing', () => {
    const NOTHING_FOUND = '/?neighborhood=Pankow&rating=4.5&features=dogsAllowed';
    const removals = () =>
      screen.getAllByRole('button', { name: /^Remove (?!filter)/ }).map(({ textContent }) => textContent);

    it('are named, and one that brings Places can be removed in one press', async () => {
      renderMap(NOTHING_FOUND, {
        // Without Pankow 1, without the rating none, without the Feature 7.
        mocks: [countsMock(({ neighborhood, featureIds }) => (!neighborhood ? 1 : !featureIds ? 7 : 0))],
      });

      await screen.findByRole('button', { name: 'Reset Filters' });
      // The message and what a screen reader is told.
      expect(screen.getAllByText(/No places match:/).map(({ textContent }) => textContent)).toEqual([
        'No places match: Pankow, rating 4.5+, Dog-friendly',
        'No places match: Pankow, rating 4.5+, Dog-friendly',
      ]);
      expect(removals()).toEqual(['Remove Dog-friendly7 places', 'Remove Pankow1 place']);
      expect(countRequest).toHaveBeenCalledTimes(3);

      await userEvent.click(screen.getByRole('button', { name: /^Remove Pankow/ }));
      expect(address()).toBe('/?rating=4.5&features=dogsAllowed');
      expect(await filterButton(2)).toHaveFocus();
    });

    it('offer the three removals that bring the most', async () => {
      renderMap('/?neighborhood=Pankow&rating=4.5&features=a&features=b&features=c', {
        mocks: [
          { request: { query: FeatureGroupsDocument }, error: new Error('down') },
          countsMock(({ neighborhood, minRating, featureIds }) =>
            !neighborhood ? 5 : !minRating ? 9 : featureIds?.includes('a') ? 2 : 7,
          ),
        ],
      });

      await screen.findByRole('button', { name: 'Reset Filters' });
      expect(removals()).toEqual(['Remove rating 4.5+9 places', 'Remove a feature7 places', 'Remove Pankow5 places']);
    });

    it('offer only to clear all when no single removal helps', async () => {
      renderMap(NOTHING_FOUND, { mocks: [countsMock(() => 0)] });

      expect(await screen.findByText(/Removing one filter isn’t enough/)).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Reset Filters' }));

      expect(address()).toBe('/');
      expect(await filterButton()).toHaveFocus();
      await expectPlaces(EVERY_PLACE);
    });

    it('can still be reset when a count never comes', async () => {
      renderMap('/?neighborhood=Pankow', {
        mocks: [
          {
            request: { query: FilteredPlacesCountDocument },
            variableMatcher: () => true,
            delay: Number.POSITIVE_INFINITY,
          },
        ],
      });

      expect(await screen.findByRole('button', { name: 'Reset Filters' }, { timeout: 4000 })).toBeInTheDocument();
    });

    it('can still be reset when the counts fail', async () => {
      renderMap('/?neighborhood=Pankow', {
        mocks: [
          { request: { query: FilteredPlacesCountDocument }, variableMatcher: () => true, error: new Error('down') },
        ],
      });

      expect(await screen.findByRole('button', { name: 'Reset Filters' })).toBeInTheDocument();
      expect(screen.queryByText(/isn’t enough/)).toBeNull();
    });

    it('ask for no counts while there are Places, and don’t hide Favorites', async () => {
      renderMap('/?rating=4', { mocks: [countsMock(() => 1)] });
      await expectPlaces(['Place a', 'Place dog']);
      expect(countRequest).not.toHaveBeenCalled();

      goTo('/?neighborhood=Pankow');
      await screen.findByRole('button', { name: 'Reset Filters' });
      everyPlaceIsFavorite();

      expect(screen.queryByText(/No places match:/)).toBeNull();
      await expectPlaces(EVERY_PLACE);

      act(() => {
        setShowFavorites(false);
      });
      expect(await screen.findByRole('button', { name: 'Reset Filters' })).toBeInTheDocument();
      expect(countRequest).toHaveBeenCalledTimes(1);
    });

    it('step aside for Search, which offers every Place', async () => {
      renderMap('/?rating=4&q=b', { mocks: [countsMock(() => 1)] });

      expect(await screen.findByText(/with your filters on/, { selector: 'p:not([role])' })).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Suggest it' })).toBeNull();
      await userEvent.click(screen.getByRole('button', { name: 'Search all places' }));

      expect(address()).toBe('/?q=b');
      await expectPlaces(['Place b']);
      expect(await filterButton()).toHaveFocus();
      expect(countRequest).not.toHaveBeenCalled();
    });
  });

  describe('the row of popular Collections', () => {
    const findRow = async () => await screen.findByRole('navigation', { name: 'Popular' });
    const queryRow = () => screen.queryByRole('navigation', { name: 'Popular' });

    it('links to the published ones in the order they were picked', async () => {
      renderMap();

      const links = within(await findRow()).getAllByRole('link');
      expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
        ['Breakfast & brunch · Kreuzberg', '/cafes/kreuzberg/breakfast-brunch'],
        ['Laptop-friendly · Neukölln', '/cafes/neukoelln/work'],
        ['Dog-friendly · Mitte', '/cafes/mitte/dog-friendly'],
      ]);
    });

    it('leaves out a Collection with too few Places', async () => {
      renderMap('/', { totals: totalsMock(7) });

      expect(within(await findRow()).queryByRole('link', { name: /Neukölln/ })).toBeNull();
    });

    it('tells the Collection that the visit comes from the main page', async () => {
      renderMap();

      await userEvent.click(within(await findRow()).getByRole('link', { name: /Mitte/ }));

      expect(screen.getByText('/cafes/mitte/dog-friendly from main')).toBeTruthy();
    });

    it.each([
      ['a minimum Average rating', '/?rating=4'],
      ['a Neighborhood', '/?neighborhood=Mitte'],
      ['a Feature', '/?features=dogsAllowed'],
      ['Search', '/?q=place'],
    ])('is hidden while %s is on and comes back after', async (_, path) => {
      renderMap();
      await findRow();

      goTo(path);
      expect(queryRow()).toBeNull();

      goTo('/');
      expect(await findRow()).toBeTruthy();
    });

    it('is hidden while Favorites are on and comes back after', async () => {
      renderMap();
      await findRow();
      await expectPlaces(EVERY_PLACE);

      everyPlaceIsFavorite();
      expect(queryRow()).toBeNull();

      act(() => {
        setShowFavorites(false);
      });
      expect(await findRow()).toBeTruthy();
    });

    it.each<[string, MockedResponse]>([
      ['the counts fail', { request: { query: CollectionTotalsDocument }, error: new Error('Failed') }],
      [
        'no popular Collection can be shown',
        { request: { query: CollectionTotalsDocument }, result: { data: { collections: [] } } },
      ],
    ])('is left out when %s, and the page works as before', async (_, totals) => {
      renderMap('/', { totals });

      await vi.waitFor(() => {
        expect(mapPlaces()).toEqual(['Place a', 'Place b', 'Place dog']);
      });
      // The answer about the counts comes in the same turn as the Places or the next.
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
      });
      expect(queryRow()).toBeNull();
    });
  });
});
