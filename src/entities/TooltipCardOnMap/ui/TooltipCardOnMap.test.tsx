import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ShortlistId } from 'shared/generated/graphql';
import { WEEK_DAYS } from 'shared/lib/openingHours';
import { TooltipCardOnMap } from './TooltipCardOnMap';

// The favorite button owns its own data access; the rating doesn't depend on it.
vi.mock('shared/ui/AddToFavButton', () => ({ AddToFavButton: () => null }));

const renderCard = (averageRating: number, ratingCount: number, shortlistIds: ShortlistId[] = []) =>
  render(
    <MemoryRouter>
      <TooltipCardOnMap
        properties={{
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
          shortlistIds,
          openingHours: WEEK_DAYS.map((day) => ({ __typename: 'OpeningHour', day, hours: 'Open 24 hours' })),
        }}
      />
    </MemoryRouter>,
  );

describe('TooltipCardOnMap', () => {
  it('says how many Ratings the Average rating comes from', () => {
    renderCard(5, 2);

    expect(screen.getByText('5.0')).toBeInTheDocument();
    expect(screen.getByText('(only 2 ratings)')).toBeInTheDocument();
  });

  it('says whether the Place is open', () => {
    renderCard(5, 2);

    expect(screen.getByText('Open 24 hours')).toBeInTheDocument();
  });

  it('names the Amenities of a Place outside its links, and shows nothing for one without any', () => {
    const { unmount } = renderCard(5, 2, [ShortlistId.dogFriendly]);
    expect(screen.getByRole('img', { name: 'Dog-friendly' }).closest('a')).toBeNull();
    unmount();

    renderCard(5, 2);
    expect(screen.queryByRole('list', { name: 'Amenities' })).not.toBeInTheDocument();
  });

  it('says that a Place has no Ratings', () => {
    renderCard(0, 0);

    expect(screen.getByText('No ratings yet — be the first')).toBeInTheDocument();
  });
});
