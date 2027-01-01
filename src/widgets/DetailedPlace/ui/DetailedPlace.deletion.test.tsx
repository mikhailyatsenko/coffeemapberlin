import { ApolloClient, ApolloLink, ApolloProvider, InMemoryCache, Observable } from '@apollo/client';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { toast, Toaster } from 'react-hot-toast';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UndoDeletion } from 'features/UndoDeletion';
import { ZERO_CHARACTERISTIC_COUNTS } from 'shared/constants';
import { type PlaceReviewsQuery } from 'shared/generated/graphql';
import { clearGuestIdentity, writeGuestIdentity } from 'shared/lib/guest';
import { setUser } from 'shared/stores/auth';
import { usePendingDeletionsStore } from 'shared/stores/pendingDeletions';
import { DetailedPlace } from './DetailedPlace';

vi.mock('shared/lib/analytics', () => ({ trackEvent: vi.fn() }));

const placeId = 'place-1';
const reviewId = 'review-1';

interface OwnReview {
  rating: number | null;
  text: string | null;
  photos: number;
  hasMark: boolean;
}

/** What the server has of the person's Review. Besides, there are two Ratings of 5 and one Friendly staff mark. */
let own: OwnReview;
/** The changes that reached the server, in order. */
let changes: string[];
let failing: string[];

const numbers = () => {
  const ratings = [5, 5, ...(own.rating ? [own.rating] : [])];
  return {
    averageRating: ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length,
    ratingCount: ratings.length,
  };
};

const placeAnswer = () => ({
  place: {
    __typename: 'Place',
    id: placeId,
    geometry: { __typename: 'Geometry', type: 'Point', coordinates: [13.4, 52.5] },
    properties: {
      __typename: 'PlaceProperties',
      id: placeId,
      name: 'Bonanza',
      description: '',
      address: '',
      images: [],
      instagram: null,
      isFavorite: false,
      neighborhood: '',
      ortsteil: null,
      googleId: null,
      businessStatus: null,
      openingHours: [],
      additionalInfo: null,
      features: [],
      phone: null,
      website: null,
      characteristicCounts: {
        ...Object.fromEntries(
          Object.keys(ZERO_CHARACTERISTIC_COUNTS).map((key) => [
            key,
            { __typename: 'CharacteristicData', pressed: false, count: 0 },
          ]),
        ),
        __typename: 'CharacteristicCounts',
        friendlyStaff: { __typename: 'CharacteristicData', pressed: own.hasMark, count: own.hasMark ? 2 : 1 },
      },
      ...numbers(),
    },
  },
});

const reviewsAnswer = (): PlaceReviewsQuery => ({
  placeReviews: {
    __typename: 'PlaceReviews',
    id: placeId,
    reviews:
      own.rating || own.text || own.photos
        ? [
            {
              __typename: 'Review',
              id: reviewId,
              text: own.text,
              userId: null,
              userName: 'A Guest',
              userAvatar: null,
              createdAt: '2026-09-01T00:00:00.000Z',
              userRating: own.rating,
              characteristics: [],
              isOwnReview: true,
              reviewImages: own.photos,
              isGoogleReview: false,
            },
          ]
        : [],
  },
});

const answer = (name: string, variables: Record<string, unknown>): Record<string, unknown> => {
  switch (name) {
    case 'Place':
      return placeAnswer();
    case 'PlaceReviews':
      return { ...reviewsAnswer() };
    case 'DeleteReview':
      own =
        variables.deleteOptions === 'deleteRating'
          ? { ...own, rating: null }
          : { rating: null, text: null, photos: 0, hasMark: false };
      return { deleteReview: { __typename: 'DeleteReviewResult', reviewId, ...numbers() } };
    case 'AddRating':
      own = { ...own, rating: variables.rating as number };
      return { addRating: { __typename: 'AddRatingResult', reviewId, userRating: own.rating, ...numbers() } };
    case 'AddTextReview':
      own = { ...own, text: variables.text as string };
      return { addTextReview: { __typename: 'AddTextReviewResponse', reviewId, text: own.text } };
    default:
      return { collections: [] };
  }
};

const link = new ApolloLink(
  ({ operationName, variables }) =>
    new Observable((observer) => {
      setTimeout(() => {
        if (/^(Delete|Add)/.test(operationName)) changes.push(operationName);
        if (failing.includes(operationName)) {
          observer.error(new Error('Network down'));
          return;
        }
        observer.next({ data: answer(operationName, variables) });
        observer.complete();
      }, 20);
    }),
);

const pass = async (ms: number) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

const openPlace = async (review: Partial<OwnReview>) => {
  own = { rating: null, text: null, photos: 0, hasMark: false, ...review };
  const client = new ApolloClient({ link, cache: new InMemoryCache() });
  const site = (isPlaceOpen: boolean) => (
    <ApolloProvider client={client}>
      <MemoryRouter>
        {isPlaceOpen ? <DetailedPlace placeId={placeId} notFound={<p>Not found</p>} /> : <p>Another page</p>}
        <UndoDeletion />
        <Toaster />
      </MemoryRouter>
    </ApolloProvider>
  );
  const view = render(site(true));
  await pass(100);
  return {
    leavePlace: () => {
      view.rerender(site(false));
    },
    returnToPlace: () => {
      view.rerender(site(true));
    },
  };
};

const button = (name: string) => screen.getByRole('button', { name });
const queryButton = (name: string) => screen.queryByRole('button', { name });
const beansHeading = () => screen.queryByRole('heading', { name: 'Been here? Rate it' });
const bean = (rating: number) => screen.getByRole('radio', { name: `${rating} of 5` });
const marks = () => screen.queryByRole('list', { name: 'Your marks' });
const numbersShown = () => document.querySelector('.briefInfo')?.textContent;
const toastSays = (text: string) =>
  screen.getAllByRole('status').some((status) => status.classList.contains('sr-only') && status.textContent === text);

describe('DetailedPlace when the person removes their Rating or Review', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    // jsdom has none, and the toasts ask it about reduced motion.
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    changes = [];
    failing = [];
    setUser(null);
    writeGuestIdentity({ guestId: 'guest-1', guestSecret: 'secret-1' });
  });

  afterEach(() => {
    toast.remove();
    usePendingDeletionsStore.setState({ deletions: [] });
    clearGuestIdentity();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('removes a Rating without text at once and brings it back with Undo', async () => {
    await openPlace({ rating: 2 });
    const before = numbersShown();

    fireEvent.click(button('remove'));

    expect(beansHeading()).toBeInTheDocument();
    expect(toastSays('Rating removed')).toBe(true);
    expect(bean(1)).toHaveFocus();
    expect(document.querySelectorAll('.RateBlock .filledStar')).toHaveLength(0);
    expect(button('Rate place')).toBeInTheDocument();
    // The numbers are never guessed.
    expect(numbersShown()?.replace('Rate place', '')).toBe(before?.replace('Your rating: 2', ''));

    fireEvent.click(button('Undo'));
    expect(button('change')).toHaveFocus();
    expect(button('change').closest('p')).toHaveTextContent('Your rating: 2 · change · remove');
    await pass(10_000);
    expect(changes).toEqual([]);
    expect(queryButton('Undo')).not.toBeInTheDocument();
  });

  it('shows the new numbers when the Rating is gone from the server', async () => {
    await openPlace({ rating: 2 });
    expect(numbersShown()).toContain('3');

    fireEvent.click(button('remove'));
    await pass(6900);
    expect(changes).toEqual([]);
    await pass(300);

    expect(changes).toEqual(['DeleteReview']);
    expect(own.rating).toBeNull();
    expect(numbersShown()).toMatch(/5.*2/);
    expect(beansHeading()).toBeInTheDocument();
    expect(usePendingDeletionsStore.getState().deletions).toEqual([]);
  });

  it('keeps the text, the Photos and the marks when the Rating goes', async () => {
    await openPlace({ rating: 2, text: 'Too loud', photos: 2, hasMark: true });

    fireEvent.click(button('remove'));
    await pass(7200);

    expect(screen.getByText('Too loud')).toBeInTheDocument();
    expect(marks()).toBeInTheDocument();
    expect(own).toEqual({ rating: null, text: 'Too loud', photos: 2, hasMark: true });
  });

  it('deletes a whole Review without a question, and Undo brings everything back', async () => {
    const ask = vi.spyOn(window, 'confirm');
    await openPlace({ rating: 4, text: 'Great coffee', photos: 2, hasMark: true });
    const before = numbersShown();
    const photos = () => document.querySelectorAll('img[src*="review-images"]').length;
    expect(photos()).toBe(2);

    fireEvent.click(button('Delete my review'));

    expect(ask).not.toHaveBeenCalled();
    expect(toastSays('Review deleted')).toBe(true);
    expect(screen.queryByText('Great coffee')).not.toBeInTheDocument();
    expect(photos()).toBe(0);
    expect(marks()).not.toBeInTheDocument();
    expect(beansHeading()).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /Write your review/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Reviews' })).toHaveFocus();

    fireEvent.click(button('Undo'));

    expect(screen.getByText('Great coffee')).toBeInTheDocument();
    expect(photos()).toBe(2);
    expect(within(marks()!).getByRole('button', { name: /Remove Friendly staff/i })).toBeInTheDocument();
    expect(numbersShown()).toBe(before);
    expect(screen.getByRole('heading', { name: 'Reviews' })).toHaveFocus();
    await pass(10_000);
    expect(changes).toEqual([]);
  });

  it('never shows the deleted Review again on the way to the server’s answer', async () => {
    await openPlace({ rating: 4, text: 'Great coffee', hasMark: true });
    fireEvent.click(button('Delete my review'));
    await pass(6990);

    for (let step = 0; step < 40; step += 1) {
      await pass(5);
      expect(screen.queryByText('Great coffee')).not.toBeInTheDocument();
      expect(marks()).not.toBeInTheDocument();
      expect(queryButton('change')).not.toBeInTheDocument();
    }
    expect(changes).toEqual(['DeleteReview']);
  });

  it('deletes nothing when a new Rating comes instead', async () => {
    await openPlace({ rating: 2, text: 'Too loud' });
    fireEvent.click(button('remove'));

    fireEvent.click(bean(5));
    expect(button('change').closest('p')).toHaveTextContent('Your rating: 5');
    expect(queryButton('remove')).not.toBeInTheDocument();
    for (let step = 0; step < 20; step += 1) {
      await pass(5);
      expect(button('change').closest('p')).toHaveTextContent('Your rating: 5');
    }
    await pass(200);
    expect(queryButton('Undo')).not.toBeInTheDocument();
    await pass(10_000);

    expect(changes).toEqual(['AddRating']);
    expect(own).toMatchObject({ rating: 5, text: 'Too loud' });
    expect(button('remove')).toBeInTheDocument();
  });

  it('brings the old Rating back when the new one fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    failing = ['AddRating'];
    await openPlace({ rating: 2 });
    fireEvent.click(button('remove'));
    fireEvent.click(bean(5));
    await pass(10_000);

    expect(changes).toEqual(['AddRating']);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(bean(2)).toBeChecked();
  });

  it('deletes the whole Review before a new Rating is saved', async () => {
    await openPlace({ rating: 2, text: 'Too loud' });
    fireEvent.click(button('Delete my review'));

    fireEvent.click(bean(5));
    await pass(10_000);

    expect(changes).toEqual(['DeleteReview', 'AddRating']);
    expect(own).toMatchObject({ rating: 5, text: null });
    expect(button('change').closest('p')).toHaveTextContent('Your rating: 5');
    expect(screen.queryByText('Too loud')).not.toBeInTheDocument();
  });

  it.each([
    ['the whole Review', 'Delete my review', { rating: null, text: 'Better now' }],
    ['the Rating', 'remove', { rating: null, text: 'Better now' }],
  ])('deletes %s before a new text is saved', async (_, name, rest) => {
    await openPlace({ rating: 2, text: 'Too loud' });
    fireEvent.click(button(name));
    if (queryButton('Edit my feedback')) fireEvent.click(button('Edit my feedback'));

    fireEvent.change(screen.getByRole('textbox', { name: /your review/ }), { target: { value: 'Better now' } });
    fireEvent.click(button(name === 'remove' ? 'Update review' : 'Submit review'));
    await pass(10_000);

    expect(changes).toEqual(['DeleteReview', 'AddTextReview']);
    expect(own).toMatchObject(rest);
    expect(screen.getByText('Better now')).toBeInTheDocument();
  });

  it('can be undone from another page', async () => {
    const { leavePlace, returnToPlace } = await openPlace({ rating: 2, text: 'Too loud' });
    fireEvent.click(button('Delete my review'));
    await pass(3000);
    leavePlace();

    fireEvent.click(button('Undo'));
    await pass(10_000);
    expect(changes).toEqual([]);

    returnToPlace();
    await pass(100);
    expect(screen.getByText('Too loud')).toBeInTheDocument();
  });

  it('happens once after the person went to another page', async () => {
    const { leavePlace, returnToPlace } = await openPlace({ rating: 2, text: 'Too loud' });
    fireEvent.click(button('Delete my review'));
    await pass(3000);
    leavePlace();
    await pass(1000);
    expect(changes).toEqual([]);

    await pass(10_000);
    returnToPlace();
    await pass(10_000);
    expect(changes).toEqual(['DeleteReview']);
    expect(screen.queryByText('Too loud')).not.toBeInTheDocument();
  });

  it('brings a Rating back and tells when it could not be removed', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    failing = ['DeleteReview'];
    await openPlace({ rating: 2 });
    fireEvent.click(button('remove'));
    await pass(7300);

    expect(button('change').closest('p')).toHaveTextContent('Your rating: 2');
    expect(button('change')).toHaveFocus();
    expect(screen.getByText("We couldn't remove your rating. Please try again.")).toBeInTheDocument();
  });

  it('has Undo one Tab away, where the time stands still, and the next Tab goes back', async () => {
    await openPlace({ rating: 2 });
    fireEvent.click(button('remove'));
    const start = document.activeElement!;

    fireEvent.keyDown(start, { key: 'Tab' });
    expect(button('Undo')).toHaveFocus();
    await pass(60_000);
    expect(changes).toEqual([]);

    fireEvent.keyDown(button('Undo'), { key: 'Tab' });
    expect(start).toHaveFocus();
    await pass(7300);
    expect(changes).toEqual(['DeleteReview']);
  });

  it('has Undo one Tab away on another page too', async () => {
    const { leavePlace } = await openPlace({ rating: 2 });
    fireEvent.click(button('remove'));
    leavePlace();

    fireEvent.keyDown(document.body, { key: 'Tab' });
    expect(button('Undo')).toHaveFocus();
  });

  it('waits while the pointer is on the toast', async () => {
    await openPlace({ rating: 2 });
    fireEvent.click(button('remove'));
    const box = button('Undo').parentElement!;

    fireEvent.pointerEnter(box);
    await pass(60_000);
    expect(changes).toEqual([]);
    fireEvent.pointerLeave(box);
    await pass(7300);
    expect(changes).toEqual(['DeleteReview']);
  });

  it('offers "remove" only for a saved Rating and to someone with a proven identity', async () => {
    await openPlace({});
    fireEvent.click(bean(4));
    await pass(5);
    expect(queryButton('remove')).not.toBeInTheDocument();
    await pass(200);
    expect(button('remove')).toBeInTheDocument();
  });

  it('offers no "remove" while Photos are on their way', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    URL.createObjectURL = vi.fn(() => 'blob:photo');
    URL.revokeObjectURL = vi.fn();
    await openPlace({ rating: 4 });
    expect(button('remove')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Choose photos'), {
      target: { files: [new File(['original'], 'a.jpg', { type: 'image/jpeg' })] },
    });
    expect(queryButton('remove')).not.toBeInTheDocument();
    await pass(1000);
    expect(button('remove')).toBeInTheDocument();
  });

  it('offers no "remove" without a User or a Guest identity', async () => {
    clearGuestIdentity();
    await openPlace({ rating: 4 });

    expect(button('change')).toBeInTheDocument();
    expect(queryButton('remove')).not.toBeInTheDocument();
  });
});
