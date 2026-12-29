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
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AvailableNeighborhoodsDocument,
  CollectionTotalsDocument,
  FeatureGroupsDocument,
  FilteredPlacesCountDocument,
  FilteredPlacesDocument,
  GetPlacesDocument,
  type FilteredPlacesQueryVariables,
  type GetPlacesQuery,
} from 'shared/generated/graphql';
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
            properties: { ...place(id).properties, favoriteCount: 0, ownRating: null, shortlistIds: [] },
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
            features: [{ __typename: 'Feature', id: 'dogsAllowed', label: 'Dogs allowed' }],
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

      await user.click(await filterButton());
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

  describe('a link to the map', () => {
    const everyPlaceIsFavorite = () => {
      act(() => {
        usePlacesStore.setState(({ places }) => ({
          places: places.map((item) => ({ ...item, properties: { ...item.properties, isFavorite: true } })),
        }));
        setShowFavorites(true);
      });
    };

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

      act(() => {
        usePlacesStore.setState(({ places }) => ({
          places: places.map((item) => ({ ...item, properties: { ...item.properties, isFavorite: true } })),
        }));
        setShowFavorites(true);
      });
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
