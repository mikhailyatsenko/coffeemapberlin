import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CollectionTotalsDocument,
  FilteredPlacesDocument,
  GetPlacesDocument,
  type FilteredPlacesQueryVariables,
  type GetPlacesQuery,
} from 'shared/generated/graphql';
import {
  resetFilters,
  setMinRating,
  setNeighborhood,
  setSearchQuery,
  setSelectedFeatureIds,
} from 'shared/stores/filters';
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

const filteredResult = vi.fn(() => ({
  data: {
    filteredPlaces: {
      __typename: 'FilteredPlacesResult',
      places: [
        {
          ...place('dog'),
          properties: {
            ...place('dog').properties,
            ratingCount: 3,
            favoriteCount: 0,
            ownRating: null,
          },
        },
      ],
      total: 1,
    },
  },
}));

const ALL_FILTERS_VARIABLES: FilteredPlacesQueryVariables = {
  minRating: 4,
  neighborhood: ['Mitte'],
  featureIds: ['dogsAllowed'],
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

const renderMap = (
  filteredVariables: FilteredPlacesQueryVariables = ALL_FILTERS_VARIABLES,
  totals: MockedResponse = totalsMock(),
) =>
  render(
    <MockedProvider
      mocks={[
        getPlacesMock({ limit: 60, offset: 0 }, [place('a'), place('b'), place('dog')]),
        getPlacesMock({ offset: 60 }, []),
        {
          request: {
            query: FilteredPlacesDocument,
            variables: filteredVariables,
          },
          result: filteredResult,
        },
        totals,
      ]}
    >
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/cafes/:ortsteil/:theme" element={<VisitedCollection />} />
        </Routes>
      </MemoryRouter>
    </MockedProvider>,
  );

const mapPlaces = () =>
  within(screen.getByRole('list', { name: 'Map' }))
    .queryAllByRole('listitem')
    .map((item) => item.textContent);

describe('MainPage', () => {
  afterEach(() => {
    resetFilters();
    setSearchQuery('');
    setShowFavorites(false);
    filteredResult.mockClear();
    usePlacesStore.setState({
      places: [],
      filteredPlaces: null,
      hasInitialBatchLoaded: false,
      hasMoreBatchLoaded: false,
    });
  });

  it('shows the filtered Places at once when it opens with Filters already active', async () => {
    setNeighborhood(['Mitte']);
    setSelectedFeatureIds(['dogsAllowed']);
    setMinRating(4);
    renderMap();

    await vi.waitFor(() => {
      expect(mapPlaces()).toEqual(['Place dog']);
    });
    expect(filteredResult).toHaveBeenCalledTimes(1);
  });

  it('drops the results of earlier Filters instead of showing them until the new ones load', async () => {
    usePlacesStore.setState({ filteredPlaces: [place('stale')] });
    setNeighborhood(['Mitte']);
    setSelectedFeatureIds(['dogsAllowed']);
    setMinRating(4);
    renderMap();

    expect(mapPlaces()).not.toContain('Place stale');
    await vi.waitFor(() => {
      expect(mapPlaces()).toEqual(['Place dog']);
    });
  });

  it('shows every Place and fetches nothing filtered when it opens without Filters', async () => {
    renderMap();

    await vi.waitFor(() => {
      expect(mapPlaces()).toEqual(['Place a', 'Place b', 'Place dog']);
    });
    expect(filteredResult).not.toHaveBeenCalled();
  });

  it('shows on the filter button how many kinds of Filters are active', async () => {
    setMinRating(4);
    renderMap({ minRating: 4 });

    const button = await screen.findByRole('button', { name: 'Open filters, 1 active' });
    expect(button.textContent).toBe('1');
  });

  it('counts the Features as one kind of Filter however many are selected', async () => {
    setNeighborhood(['Mitte']);
    setSelectedFeatureIds(['dogsAllowed', 'wifi']);
    setMinRating(4);
    renderMap({ minRating: 4, neighborhood: ['Mitte'], featureIds: ['dogsAllowed', 'wifi'] });

    const button = await screen.findByRole('button', { name: 'Open filters, 3 active' });
    expect(button.textContent).toBe('3');
  });

  it('shows no count on the filter button when no Filters are active', async () => {
    renderMap();

    await vi.waitFor(() => {
      expect(mapPlaces()).toEqual(['Place a', 'Place b', 'Place dog']);
    });
    expect(screen.getByRole('button', { name: 'Open filters' }).textContent).toBe('');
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
      renderMap(undefined, totalsMock(7));

      expect(within(await findRow()).queryByRole('link', { name: /Neukölln/ })).toBeNull();
    });

    it('tells the Collection that the visit comes from the main page', async () => {
      renderMap();

      await userEvent.click(within(await findRow()).getByRole('link', { name: /Mitte/ }));

      expect(screen.getByText('/cafes/mitte/dog-friendly from main')).toBeTruthy();
    });

    it.each([
      [
        'a minimum Average rating',
        () => {
          setMinRating(4);
        },
        resetFilters,
      ],
      [
        'a Neighborhood',
        () => {
          setNeighborhood(['Mitte']);
        },
        resetFilters,
      ],
      [
        'a Feature',
        () => {
          setSelectedFeatureIds(['dogsAllowed']);
        },
        resetFilters,
      ],
      [
        'Search',
        () => {
          setSearchQuery('place');
        },
        () => {
          setSearchQuery('');
        },
      ],
      [
        'Favorites',
        () => {
          usePlacesStore.setState(({ places }) => ({
            places: places.map((item) => ({ ...item, properties: { ...item.properties, isFavorite: true } })),
          }));
          setShowFavorites(true);
        },
        () => {
          setShowFavorites(false);
        },
      ],
    ])('is hidden while %s is on and comes back after', async (_, turnOn, turnOff) => {
      renderMap();
      await findRow();
      await vi.waitFor(() => {
        expect(mapPlaces()).toHaveLength(3);
      });

      act(turnOn);
      expect(queryRow()).toBeNull();

      act(turnOff);
      expect(await findRow()).toBeTruthy();
    });

    it.each<[string, MockedResponse]>([
      ['the counts fail', { request: { query: CollectionTotalsDocument }, error: new Error('Failed') }],
      [
        'no popular Collection can be shown',
        { request: { query: CollectionTotalsDocument }, result: { data: { collections: [] } } },
      ],
    ])('is left out when %s, and the page works as before', async (_, totals) => {
      renderMap(undefined, totals);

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
