import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AvailableNeighborhoodsDocument,
  FilteredPlaceIdsDocument,
  FilteredPlacesCountDocument,
  FeatureGroupsDocument,
  type FeatureGroupsQuery,
  type FilteredPlacesCountQueryVariables,
} from 'shared/generated/graphql';
import { type Filters, NO_FILTERS } from 'shared/lib/mapAddress';
import { WEEK_DAYS } from 'shared/lib/openingHours';
import { setFilterPanelOpen, useFiltersStore } from 'shared/stores/filters';
import { type Place, usePlacesStore } from 'shared/stores/places';
import { FilterPanel } from './FilterPanel';

const NEIGHBORHOODS = ['Mitte', 'Pankow', 'Charlottenburg-Wilmersdorf'];

// Server order, on purpose not alphabetical
const FEATURE_GROUPS: FeatureGroupsQuery['featureGroups'] = [
  {
    __typename: 'FeatureGroup',
    id: 'work',
    label: 'Work',
    features: [
      { __typename: 'Feature', id: 'wifi', label: 'Wi-Fi' },
      { __typename: 'Feature', id: 'laptopFriendly', label: 'Good for laptops' },
    ],
  },
  {
    __typename: 'FeatureGroup',
    id: 'company',
    label: "Who's coming",
    features: [
      { __typename: 'Feature', id: 'kidFriendly', label: 'Kid-friendly' },
      { __typename: 'Feature', id: 'dogsAllowed', label: 'Dogs allowed' },
    ],
  },
];

const featureGroupsMock = (result: FeatureGroupsQuery['featureGroups'] | Error): MockedResponse => ({
  request: { query: FeatureGroupsDocument },
  ...(result instanceof Error ? { error: result } : { result: { data: { featureGroups: result } } }),
});

const countMock = (
  variables: FilteredPlacesCountQueryVariables,
  result: { total: number } | Error,
): MockedResponse => ({
  request: { query: FilteredPlacesCountDocument, variables },
  ...(result instanceof Error
    ? { error: result }
    : { result: { data: { filteredPlaces: { __typename: 'PlacesResponse', total: result.total } } } }),
  maxUsageCount: Number.POSITIVE_INFINITY,
});

const COUNT_MOCKS = [
  countMock({}, { total: 408 }),
  countMock({ neighborhood: ['Mitte'] }, { total: 24 }),
  countMock({ neighborhood: ['Mitte'], featureIds: ['dogsAllowed'] }, { total: 0 }),
  countMock({ featureIds: ['wifi', 'dogsAllowed'] }, { total: 7 }),
  countMock({ neighborhood: ['Pankow'] }, { total: 1 }),
  // Any other selection, for the tests that don't look at the count
  {
    request: { query: FilteredPlacesCountDocument },
    variableMatcher: () => true,
    result: { data: { filteredPlaces: { __typename: 'PlacesResponse', total: 12 } } },
    maxUsageCount: Number.POSITIVE_INFINITY,
  },
];

const renderPanel = ({
  countMocks = COUNT_MOCKS,
  featureGroups = featureGroupsMock(FEATURE_GROUPS),
  onApplyFilters = vi.fn(),
  applied = {},
}: {
  countMocks?: MockedResponse[];
  featureGroups?: MockedResponse;
  onApplyFilters?: (filters: Filters) => void;
  applied?: Partial<Filters>;
} = {}) =>
  render(
    <MockedProvider
      mocks={[
        ...countMocks,
        featureGroups,
        {
          request: { query: AvailableNeighborhoodsDocument },
          result: {
            data: {
              availableNeighborhoods: {
                __typename: 'AvailableNeighborhoodsResponse',
                neighborhoods: NEIGHBORHOODS,
                total: NEIGHBORHOODS.length,
              },
            },
          },
        },
      ]}
    >
      <FilterPanel
        appliedFilters={{ ...NO_FILTERS, ...applied }}
        addressKey="/"
        onApplyFilters={onApplyFilters}
        onResetFilters={vi.fn()}
      />
    </MockedProvider>,
  );

describe('FilterPanel', () => {
  afterEach(() => {
    setFilterPanelOpen(false);
  });

  it('shows a spinner while the Features load, then the Features', async () => {
    setFilterPanelOpen(true);
    renderPanel();

    expect(screen.getByRole('status', { name: /loading features/i })).toBeInTheDocument();
    expect(screen.queryByText('Loading features...')).not.toBeInTheDocument();

    expect(await screen.findByText('Dogs allowed')).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: /loading features/i })).not.toBeInTheDocument();
  });

  it('shows the Neighborhoods as a group with "All" pressed when nothing is selected', async () => {
    setFilterPanelOpen(true);
    renderPanel();

    const group = await screen.findByRole('group', { name: 'Neighborhood' });
    expect(await within(group).findByRole('button', { name: 'Mitte' })).toBeInTheDocument();

    expect(within(group).getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
    for (const name of NEIGHBORHOODS) {
      expect(within(group).getByRole('button', { name })).toHaveAttribute('aria-pressed', 'false');
    }
  });

  it('toggles Neighborhoods, and "All" clears the selection', async () => {
    const user = userEvent.setup();
    setFilterPanelOpen(true);
    renderPanel();

    const group = await screen.findByRole('group', { name: 'Neighborhood' });
    const all = within(group).getByRole('button', { name: 'All' });
    const mitte = await within(group).findByRole('button', { name: 'Mitte' });
    const pankow = within(group).getByRole('button', { name: 'Pankow' });

    await user.click(mitte);
    await user.click(pankow);
    expect(mitte).toHaveAttribute('aria-pressed', 'true');
    expect(pankow).toHaveAttribute('aria-pressed', 'true');
    expect(all).toHaveAttribute('aria-pressed', 'false');

    await user.click(mitte);
    expect(mitte).toHaveAttribute('aria-pressed', 'false');
    expect(pankow).toHaveAttribute('aria-pressed', 'true');

    await user.click(all);
    expect(all).toHaveAttribute('aria-pressed', 'true');
    for (const name of NEIGHBORHOODS) {
      expect(within(group).getByRole('button', { name })).toHaveAttribute('aria-pressed', 'false');
    }
  });

  describe('Features', () => {
    it('shows the groups and their Features in the server order, each group named by its heading', async () => {
      setFilterPanelOpen(true);
      renderPanel();
      await screen.findByRole('group', { name: 'Work' });

      const headings = screen.getAllByRole('heading').map((heading) => heading.textContent);
      expect(headings.slice(headings.indexOf('Features (meets all selected)'))).toEqual([
        'Features (meets all selected)',
        'Work',
        "Who's coming",
        // Long, so it comes last.
        'Neighborhood',
      ]);
      const featuresOf = (name: string) =>
        within(screen.getByRole('group', { name }))
          .getAllByRole('button')
          .map((button) => button.textContent);
      expect(featuresOf('Work')).toEqual(['Wi-Fi', 'Good for laptops']);
      expect(featuresOf("Who's coming")).toEqual(['Kid-friendly', 'Dogs allowed']);
    });

    it('has no Features search and no "Show all"', async () => {
      setFilterPanelOpen(true);
      renderPanel();
      await screen.findByRole('group', { name: 'Work' });

      expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /show all/i })).not.toBeInTheDocument();
    });

    it('toggles Features and counts the Places that have every one selected', async () => {
      const user = userEvent.setup();
      setFilterPanelOpen(true);
      renderPanel();
      const wifi = await screen.findByRole('button', { name: 'Wi-Fi' });
      const dogs = screen.getByRole('button', { name: 'Dogs allowed' });
      expect(wifi).toHaveAttribute('aria-pressed', 'false');

      await user.click(wifi);
      await user.click(dogs);
      expect(wifi).toHaveAttribute('aria-pressed', 'true');
      expect(dogs).toHaveAttribute('aria-pressed', 'true');
      expect(await screen.findByText('7 places match')).toBeInTheDocument();

      await user.click(wifi);
      expect(wifi).toHaveAttribute('aria-pressed', 'false');
      expect(dogs).toHaveAttribute('aria-pressed', 'true');
    });

    it('opens with the Features selected before still pressed', async () => {
      setFilterPanelOpen(true);
      renderPanel({ applied: { selectedFeatureIds: ['kidFriendly'] } });

      expect(await screen.findByRole('button', { name: 'Kid-friendly' })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: 'Wi-Fi' })).toHaveAttribute('aria-pressed', 'false');
    });

    it('closes the modal on Escape', async () => {
      const user = userEvent.setup();
      setFilterPanelOpen(true);
      renderPanel();
      await user.click(await screen.findByRole('button', { name: 'Wi-Fi' }));

      await user.keyboard('{Escape}');
      expect(useFiltersStore.getState().isFilterPanelOpen).toBe(false);
      expect(screen.queryByRole('heading', { name: 'Filters' })).not.toBeInTheDocument();
    });

    it.each([
      ['fails to load', new Error('Network down')],
      ['is empty', []],
    ])('leaves the section out when the catalogue %s; Rating and Neighborhood still work', async (_, result) => {
      const user = userEvent.setup();
      setFilterPanelOpen(true);
      const onApplyFilters = vi.fn();
      renderPanel({ featureGroups: featureGroupsMock(result), onApplyFilters });

      await waitFor(() => {
        expect(screen.queryByRole('status', { name: /loading features/i })).not.toBeInTheDocument();
      });
      expect(screen.queryByRole('heading', { name: /features/i })).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: '4+' }));
      await user.click(await screen.findByRole('button', { name: 'Mitte' }));
      await user.click(screen.getByRole('button', { name: 'Apply Filters' }));
      expect(onApplyFilters).toHaveBeenCalledWith({ ...NO_FILTERS, minRating: 4, neighborhood: ['Mitte'] });
    });
  });

  it('resets a choice that isn’t applied yet too', async () => {
    const user = userEvent.setup();
    setFilterPanelOpen(true);
    renderPanel();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled();

    const mitte = await screen.findByRole('button', { name: 'Mitte' });
    await user.click(mitte);
    await user.click(screen.getByRole('button', { name: 'Reset' }));

    expect(mitte).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled();
  });

  describe('Live result count', () => {
    it('reads "Counting places…" on open, then the total of every Place', async () => {
      setFilterPanelOpen(true);
      renderPanel();

      expect(screen.getByText('Counting places…')).toBeInTheDocument();
      const count = await screen.findByText('408 places match');
      expect(count.closest('[role="status"]')).not.toBeNull();
      expect(screen.queryByText('Counting places…')).not.toBeInTheDocument();
    });

    it('counts again on every open instead of showing the count from the last time', async () => {
      setFilterPanelOpen(true);
      renderPanel();
      await screen.findByText('408 places match');

      act(() => {
        setFilterPanelOpen(false);
      });
      act(() => {
        setFilterPanelOpen(true);
      });

      expect(screen.getByText('Counting places…')).toBeInTheDocument();
      expect(await screen.findByText('408 places match')).toBeInTheDocument();
    });

    it('updates the count after picking a Neighborhood, and says when nothing matches', async () => {
      const user = userEvent.setup();
      setFilterPanelOpen(true);
      renderPanel();
      await screen.findByText('408 places match');

      const group = screen.getByRole('group', { name: 'Neighborhood' });
      await user.click(await within(group).findByRole('button', { name: 'Mitte' }));
      expect(await screen.findByText('24 places match')).toBeInTheDocument();

      await user.click(await screen.findByRole('button', { name: 'Dogs allowed' }));
      expect(await screen.findByText('No places match these filters')).toBeInTheDocument();
      expect(screen.getByText('Try removing a feature or lowering the rating')).toBeInTheDocument();
    });

    it('reads "1 place matches" for a single Place', async () => {
      setFilterPanelOpen(true);
      renderPanel({ applied: { neighborhood: ['Pankow'] } });

      expect(await screen.findByText('1 place matches')).toBeInTheDocument();
    });

    it('shows no count when the request fails, and Apply still applies the Filters', async () => {
      const user = userEvent.setup();
      const onApplyFilters = vi.fn();
      setFilterPanelOpen(true);
      renderPanel({ countMocks: [countMock({}, new Error('Network down'))], onApplyFilters });

      await waitFor(() => expect(screen.queryByText('Counting places…')).not.toBeInTheDocument());
      expect(screen.queryByText(/places? match/)).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Apply Filters' }));
      expect(onApplyFilters).toHaveBeenCalledTimes(1);
    });

    it('counts again after a failed request once the Filters change', async () => {
      const user = userEvent.setup();
      setFilterPanelOpen(true);
      renderPanel({
        countMocks: [countMock({}, new Error('Network down')), countMock({ neighborhood: ['Mitte'] }, { total: 24 })],
      });
      await waitFor(() => expect(screen.queryByText('Counting places…')).not.toBeInTheDocument());

      const group = screen.getByRole('group', { name: 'Neighborhood' });
      await user.click(await within(group).findByRole('button', { name: 'Mitte' }));
      expect(screen.getByText('Counting places…')).toBeInTheDocument();
      expect(await screen.findByText('24 places match')).toBeInTheDocument();
    });
  });

  describe('Open now', () => {
    const withHours = (id: string, hours: string) =>
      ({ id, properties: { openingHours: WEEK_DAYS.map((day) => ({ day, hours })) } }) as unknown as Place;
    const idsRequest = vi.fn();
    const idsMock: MockedResponse<Record<string, unknown>, FilteredPlacesCountQueryVariables> = {
      request: { query: FilteredPlaceIdsDocument },
      variableMatcher: () => true,
      maxUsageCount: Number.POSITIVE_INFINITY,
      result: (variables) => {
        idsRequest(variables);
        const places = ['day', 'night', 'elsewhere'].map((id) => ({ __typename: 'Place', id }));
        return { data: { filteredPlaces: { __typename: 'PlacesResponse', places } } };
      },
    };
    const setLoaded = (hasMoreBatchLoaded: boolean) => {
      act(() => {
        usePlacesStore.setState({
          places: [
            withHours('day', '8 AM to 6 PM'),
            withHours('long', '8 AM to 10 PM'),
            withHours('night', '8 to 11 PM'),
          ],
          hasInitialBatchLoaded: true,
          hasMoreBatchLoaded,
        });
      });
    };
    const tick = (time: string) => {
      vi.setSystemTime(new Date(time));
      act(() => {
        document.dispatchEvent(new Event('visibilitychange'));
      });
    };

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2027-01-06T11:00:00+01:00'));
      setLoaded(true);
      setFilterPanelOpen(true);
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.clearAllMocks();
      usePlacesStore.setState({ places: [], hasInitialBatchLoaded: false, hasMoreBatchLoaded: false });
    });

    it('is a switch that Apply takes along and Reset turns off', async () => {
      const user = userEvent.setup();
      const onApplyFilters = vi.fn();
      renderPanel({ onApplyFilters });
      const openNow = screen.getByRole('switch', { name: 'Open now' });
      expect(openNow).not.toBeChecked();

      await user.click(openNow);
      expect(openNow).toBeChecked();
      await user.click(screen.getByRole('button', { name: 'Apply Filters' }));
      expect(onApplyFilters).toHaveBeenCalledWith({ ...NO_FILTERS, openNow: true });

      setFilterPanelOpen(true);
      await user.click(await screen.findByRole('switch', { name: 'Open now' }));
      await user.click(screen.getByRole('button', { name: 'Reset' }));
      expect(screen.getByRole('switch', { name: 'Open now' })).not.toBeChecked();
    });

    it('alone is counted here, without a request, and the count follows the clock', async () => {
      renderPanel({ countMocks: [], applied: { openNow: true } });

      expect(await screen.findByText('2 places match')).toBeInTheDocument();
      tick('2027-01-06T18:00:00+01:00');
      expect(screen.getByText('1 place matches')).toBeInTheDocument();
      tick('2027-01-06T23:30:00+01:00');
      expect(screen.getByText('No places match these filters')).toBeInTheDocument();
      expect(screen.getByText(/Try turning off “Open now”/)).toBeInTheDocument();
    });

    it('with other Filters counts the open ones among those the server finds', async () => {
      const user = userEvent.setup();
      renderPanel({ countMocks: [idsMock, ...COUNT_MOCKS], applied: { neighborhood: ['Mitte'] } });
      expect(await screen.findByText('24 places match')).toBeInTheDocument();

      await user.click(screen.getByRole('switch', { name: 'Open now' }));
      expect(await screen.findByText('1 place matches')).toBeInTheDocument();
      expect(idsRequest).toHaveBeenCalledWith({ neighborhood: ['Mitte'] });

      await user.click(screen.getByRole('switch', { name: 'Open now' }));
      expect(await screen.findByText('24 places match')).toBeInTheDocument();
    });

    it('gives no count before every Place has loaded', async () => {
      setLoaded(false);
      renderPanel({ countMocks: [], applied: { openNow: true } });
      await screen.findByText('Dogs allowed');
      expect(screen.getByText('Counting places…')).toBeInTheDocument();

      setLoaded(true);
      expect(screen.getByText('2 places match')).toBeInTheDocument();
    });
  });
});
