import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { TooltipCardOnMap } from './TooltipCardOnMap';

// The favorite button owns its own data access; the rating doesn't depend on it.
vi.mock('shared/ui/AddToFavButton', () => ({ AddToFavButton: () => null }));

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const renderCard = (averageRating: number, ratingCount: number) =>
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
          openingHours: DAYS.map((day) => ({ __typename: 'OpeningHour', day, hours: 'Open 24 hours' })),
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

  it('says that a Place has no Ratings', () => {
    renderCard(0, 0);

    expect(screen.getByText('No ratings yet — be the first')).toBeInTheDocument();
  });
});
