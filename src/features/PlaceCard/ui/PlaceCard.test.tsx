import { render, screen, within } from '@testing-library/react';
import { type ComponentProps } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ShortlistId } from 'shared/generated/graphql';
import { WEEK_DAYS } from 'shared/lib/openingHours';
import { PlaceCard } from './PlaceCard';

// The favorite button owns its own data access; the rating row doesn't depend on it.
vi.mock('shared/ui/AddToFavButton', () => ({ AddToFavButton: () => null }));

type Properties = ComponentProps<typeof PlaceCard>['properties'];

const properties = (averageRating: number | null, ratingCount: number): Properties => ({
  __typename: 'PlaceProperties',
  id: 'a',
  name: 'Place a',
  description: '',
  address: '',
  image: '',
  instagram: '',
  averageRating,
  ratingCount,
  isFavorite: false,
  neighborhood: 'Mitte',
  googleId: null,
  shortlistIds: [],
  openingHours: WEEK_DAYS.map((day) => ({ __typename: 'OpeningHour', day, hours: 'Open 24 hours' })),
});

const renderCard = (averageRating: number | null, ratingCount: number) =>
  render(
    <MemoryRouter>
      <PlaceCard properties={properties(averageRating, ratingCount)} index={0} />
    </MemoryRouter>,
  );

describe('PlaceCard', () => {
  it('shows the Average rating and how many Ratings it comes from', () => {
    renderCard(4, 6);

    expect(screen.getByText('4.0')).toBeInTheDocument();
    expect(screen.getByText('(6 ratings)')).toBeInTheDocument();
  });

  it('says whether the Place is open', () => {
    renderCard(4, 6);

    expect(screen.getByText('Open 24 hours')).toBeInTheDocument();
  });

  it.each([
    [
      'all',
      [ShortlistId.work, ShortlistId.dogFriendly, ShortlistId.outdoorSeating, ShortlistId.breakfastBrunch],
      ['Laptop-friendly', 'Dog-friendly', 'Outdoor seating', 'Breakfast & brunch'],
    ],
    ['some', [ShortlistId.dogFriendly, ShortlistId.breakfastBrunch], ['Dog-friendly', 'Breakfast & brunch']],
  ])('names the icons of a Place with %s of the Amenities, in the order of the API', (_, shortlistIds, names) => {
    render(
      <MemoryRouter>
        <PlaceCard properties={{ ...properties(4, 6), shortlistIds }} index={0} />
      </MemoryRouter>,
    );

    const icons = within(screen.getByRole('list', { name: 'Amenities' })).getAllByRole('img');
    expect(icons.map((icon) => icon.getAttribute('aria-label'))).toEqual(names);
  });

  it('shows no list of icons for a Place with none of the Amenities', () => {
    renderCard(4, 6);

    expect(screen.queryByRole('list', { name: 'Amenities' })).not.toBeInTheDocument();
  });

  it('says an unrated Place has no Ratings yet', () => {
    renderCard(null, 0);

    expect(screen.getByText('No ratings yet — be the first')).toBeInTheDocument();
  });
});
