import { ApolloClient, ApolloLink, ApolloProvider, InMemoryCache, Observable } from '@apollo/client';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { toast, Toaster } from 'react-hot-toast';
import {
  type Location,
  MemoryRouter,
  type NavigateFunction,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DetailedPlace } from 'widgets/DetailedPlace';
import { UndoDeletion } from 'features/UndoDeletion';
import { ZERO_CHARACTERISTIC_COUNTS } from 'shared/constants';
import { type OwnReview } from 'shared/lib/reviewCache';
import { useAuthStore } from 'shared/stores/auth';
import { usePendingDeletionsStore } from 'shared/stores/pendingDeletions';
import { type User } from 'shared/types';
import { MyReviews } from './MyReviews';

vi.mock('shared/lib/analytics', () => ({ trackEvent: vi.fn() }));

const review = (id: string, parts: Partial<OwnReview> = {}): OwnReview => ({
  __typename: 'UserReviewActivity',
  id,
  userRating: null,
  text: null,
  photoNumbers: [],
  characteristics: [],
  createdAt: '2026-09-01T00:00:00.000Z',
  placeId: `place-${id}`,
  placeName: `Cafe ${id}`,
  placeAddress: 'Wiener Str. 62, 10999',
  placeImage: 'main.jpg',
  ...parts,
});

const FULL = review('full', {
  userRating: 4,
  text: 'Great coffee',
  photoNumbers: [1, 3],
  characteristics: ['freeWifi'] as OwnReview['characteristics'],
});
const RATING = review('rating', { userRating: 2, placeImage: '' });
const PHOTOS = review('photos', { photoNumbers: [2] });
const TOP = review('top', { userRating: 5, text: 'The best' });

/** What the server has, the latest first. */
let own: OwnReview[];
let sent: string[];
let failing: string[];
/** How long the next answer with the list takes; the server reads it at once. */
let listDelay: number;

const placeAnswer = (placeId: string) => ({
  place: {
    __typename: 'Place',
    id: placeId,
    geometry: { __typename: 'Geometry', type: 'Point', coordinates: [13.4, 52.5] },
    properties: {
      __typename: 'PlaceProperties',
      id: placeId,
      name: `Page of ${placeId}`,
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
      averageRating: 5,
      ratingCount: 2,
      characteristicCounts: {
        ...Object.fromEntries(
          Object.keys(ZERO_CHARACTERISTIC_COUNTS).map((key) => [
            key,
            { __typename: 'CharacteristicData', pressed: false, count: 0 },
          ]),
        ),
        __typename: 'CharacteristicCounts',
      },
    },
  },
});

const reviewsAnswer = (placeId: string) => ({
  placeReviews: {
    __typename: 'PlaceReviews',
    id: placeId,
    reviews: own
      .filter((item) => item.placeId === placeId)
      .map(({ id, text, userRating, photoNumbers, characteristics, createdAt }) => ({
        __typename: 'Review',
        id,
        text,
        userId: 'user-1',
        userName: 'A User',
        userAvatar: null,
        createdAt,
        userRating,
        characteristics,
        isOwnReview: true,
        photoNumbers,
        isGoogleReview: false,
      })),
  },
});

const answer = (name: string, variables: Record<string, unknown>): Record<string, unknown> => {
  switch (name) {
    case 'Place':
      return placeAnswer(variables.placeId as string);
    case 'PlaceReviews':
      return reviewsAnswer(variables.placeId as string);
    case 'DeleteReview':
      own = own.filter(({ id }) => id !== variables.reviewId);
      return {
        deleteReview: {
          __typename: 'DeleteReviewResult',
          reviewId: variables.reviewId,
          averageRating: 5,
          ratingCount: 1,
        },
      };
    default:
      return { collections: [] };
  }
};

const link = new ApolloLink(
  ({ operationName, variables }) =>
    new Observable((observer) => {
      sent.push(operationName);
      const isList = operationName === 'UserReviewActivity';
      const list = own;
      const delay = isList ? listDelay : 20;
      listDelay = 20;
      setTimeout(() => {
        if (failing.includes(operationName)) {
          observer.error(new Error('Network down'));
          return;
        }
        observer.next({ data: isList ? { userReviewActivity: list } : answer(operationName, variables) });
        observer.complete();
      }, delay);
    }),
);

let navigate: NavigateFunction;
let location: Location;

const History = () => {
  navigate = useNavigate();
  location = useLocation();
  return null;
};

const PlaceRoute = () => <DetailedPlace placeId={useParams().id ?? ''} notFound={<p>Not found</p>} />;

const pass = async (ms: number) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

const openPage = (reviews: OwnReview[]) => {
  own = reviews;
  const client = new ApolloClient({ link, cache: new InMemoryCache() });
  render(
    <ApolloProvider client={client}>
      <MemoryRouter initialEntries={['/my-reviews']}>
        <History />
        <Routes>
          <Route path="/my-reviews" element={<MyReviews />} />
          <Route path="/place/:id" element={<PlaceRoute />} />
        </Routes>
        <UndoDeletion />
        <Toaster />
      </MemoryRouter>
    </ApolloProvider>,
  );
};

const openLoadedPage = async (reviews: OwnReview[]) => {
  openPage(reviews);
  await pass(100);
};

const cards = () => screen.queryAllByRole('article');
const names = () => cards().map((card) => within(card).getByRole('heading').textContent);
const card = (name: string) => screen.getByRole('article', { name });
const deletedCount = () => sent.filter((name) => name === 'DeleteReview').length;

const edit = async (name: string) => {
  fireEvent.click(within(card(name)).getByRole('link', { name: /^Edit/ }));
  await pass(200);
};
const remove = (name: string) => {
  fireEvent.click(within(card(name)).getByRole('button', { name: /^Delete/ }));
};
const undo = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
};
const go = (to: number) => {
  act(() => {
    navigate(to);
  });
};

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
  // jsdom has neither.
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  Element.prototype.scrollIntoView = vi.fn();
  sent = [];
  failing = [];
  listDelay = 20;
  const user: User = {
    id: 'user-1',
    displayName: 'A User',
    email: 'a@b.invalid',
    isGoogleUserUserWithoutPassword: false,
  };
  useAuthStore.setState({ user, isAuthLoading: false });
});

afterEach(() => {
  toast.remove();
  usePendingDeletionsStore.setState({ deletions: [] });
  useAuthStore.setState({ user: null });
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('MyReviews', () => {
  it('shows the Place, the Rating, the text, the Photos and the marks of a Review', async () => {
    await openLoadedPage([FULL]);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('My reviews (1)');
    const full = card('Cafe full');
    expect(within(full).getByRole('link', { name: 'Cafe full' })).toHaveAttribute('href', '/place/place-full');
    expect(full).toHaveTextContent('Wiener Str. 62');
    expect(full).not.toHaveTextContent('10999');
    expect(full).toHaveTextContent(/Your rating\s*4/);
    expect(full).toHaveTextContent('Great coffee');
    expect(full).toHaveTextContent('ago');
    const photos = within(within(full).getByRole('list', { name: 'Your photos' })).getAllByRole('img');
    expect(photos.map((photo) => photo.getAttribute('src'))).toEqual([
      expect.stringContaining('/place-full/full/image_1.jpg?tr='),
      expect.stringContaining('/place-full/full/image_3.jpg?tr='),
    ]);
    expect(within(full).getByRole('list', { name: 'Your marks' })).toHaveTextContent('Free Wi-Fi');
    expect(full.querySelector('img')).toHaveAttribute(
      'src',
      expect.stringContaining('/places-main-img/place-full/main.jpg?tr='),
    );
  });

  it('leaves out what a Review doesn’t have', async () => {
    await openLoadedPage([RATING, PHOTOS]);

    const rating = card('Cafe rating');
    expect(rating).toHaveTextContent(/Your rating\s*2/);
    expect(within(rating).queryByRole('list')).not.toBeInTheDocument();
    expect(rating.querySelector('img')).toHaveAttribute('src', '/places-images/default-place-img.jpg');

    const photos = card('Cafe photos');
    expect(photos).not.toHaveTextContent('Your rating');
    expect(within(photos).getAllByRole('list')).toHaveLength(1);
  });

  it('sorts by Rating, with Reviews without one last', async () => {
    await openLoadedPage([PHOTOS, FULL, RATING, TOP]);
    const order = screen.getByRole('combobox', { name: 'Sort by' });
    expect(order).toHaveDisplayValue('Newest');
    expect(names()).toEqual(['Cafe photos', 'Cafe full', 'Cafe rating', 'Cafe top']);

    fireEvent.change(order, { target: { value: 'highest' } });
    expect(names()).toEqual(['Cafe top', 'Cafe full', 'Cafe rating', 'Cafe photos']);

    fireEvent.change(order, { target: { value: 'lowest' } });
    expect(names()).toEqual(['Cafe rating', 'Cafe full', 'Cafe top', 'Cafe photos']);

    fireEvent.change(order, { target: { value: 'newest' } });
    expect(names()).toEqual(['Cafe photos', 'Cafe full', 'Cafe rating', 'Cafe top']);
  });

  it('offers no order for a single Review', async () => {
    await openLoadedPage([FULL]);

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('takes a deleted card away at once and brings it back in its place with Undo', async () => {
    await openLoadedPage([FULL, RATING, TOP]);

    remove('Cafe rating');
    expect(names()).toEqual(['Cafe full', 'Cafe top']);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('My reviews (2)');
    expect(screen.getByRole('link', { name: 'Cafe top' })).toHaveFocus();

    undo();
    expect(names()).toEqual(['Cafe full', 'Cafe rating', 'Cafe top']);
    expect(screen.getByRole('link', { name: 'Cafe rating' })).toHaveFocus();
    await pass(10_000);
    expect(deletedCount()).toBe(0);
  });

  it('deletes the Review when nobody undoes it, never shows it again, and the Place page agrees', async () => {
    await openLoadedPage([FULL, TOP]);
    remove('Cafe top');
    expect(screen.getByRole('link', { name: 'Cafe full' })).toHaveFocus();
    await pass(6990);
    expect(deletedCount()).toBe(0);

    for (let step = 0; step < 40; step += 1) {
      await pass(5);
      expect(names()).toEqual(['Cafe full']);
    }
    expect(deletedCount()).toBe(1);

    act(() => {
      navigate('/place/place-top');
    });
    await pass(200);
    expect(screen.getByRole('heading', { name: 'Been here? Rate it' })).toBeInTheDocument();
    expect(screen.queryByText('The best')).not.toBeInTheDocument();
  });

  it('brings the card back when the deletion fails', async () => {
    await openLoadedPage([FULL, TOP]);
    failing = ['DeleteReview'];
    remove('Cafe full');
    await pass(7200);

    expect(names()).toEqual(['Cafe full', 'Cafe top']);
    expect(screen.getByText(/couldn't delete your review/)).toBeInTheDocument();
  });

  it('keeps the card away when only the answer to the deletion was lost', async () => {
    await openLoadedPage([FULL, TOP]);
    failing = ['DeleteReview'];
    remove('Cafe full');
    own = [TOP];
    await pass(7200);

    expect(names()).toEqual(['Cafe top']);
    expect(screen.queryByText(/couldn't delete your review/)).not.toBeInTheDocument();
  });

  it('says something friendly and leads to the map when there is nothing, also after the last card went', async () => {
    await openLoadedPage([RATING]);
    remove('Cafe rating');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^My reviews$/);
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.getByText(/haven't rated or reviewed any places yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Find a place on the map' })).toHaveAttribute('href', '/');

    for (let step = 0; step < 75; step += 1) {
      await pass(100);
      expect(screen.getByText(/haven't rated or reviewed any places yet/)).toBeInTheDocument();
    }
    expect(deletedCount()).toBe(1);
  });

  it('says that it loads, and after an error loads again', async () => {
    failing = ['UserReviewActivity'];
    openPage([FULL]);
    expect(screen.getByText('Loading your reviews…')).toBeInTheDocument();
    await pass(100);
    expect(screen.getByRole('alert')).toHaveTextContent("We couldn't load your reviews.");
    expect(screen.queryByText('Loading your reviews…')).not.toBeInTheDocument();

    failing = [];
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await pass(1);
    expect(screen.getByText('Loading your reviews…')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    await pass(100);
    expect(names()).toEqual(['Cafe full']);
  });

  it('opens the form for a Review with text or Photos, once', async () => {
    await openLoadedPage([FULL, PHOTOS]);

    await edit('Cafe full');
    expect(screen.getByRole('textbox', { name: /Edit your review/ })).toHaveValue('Great coffee');
    // A reload would find nothing in the history.
    expect(location.pathname).toBe('/place/place-full');
    expect(location.state).toBeNull();

    go(-1);
    expect(names()).toEqual(['Cafe full', 'Cafe photos']);
    go(1);
    await pass(200);
    expect(screen.queryByRole('textbox', { name: /Edit your review/ })).not.toBeInTheDocument();
    go(-1);

    await edit('Cafe photos');
    expect(screen.getByRole('textbox', { name: /Edit your review/ })).toHaveValue('');
  });

  it('opens the rate block for a Rating alone', async () => {
    await openLoadedPage([RATING, FULL]);

    await edit('Cafe rating');
    expect(screen.getByRole('heading', { name: 'Been here? Rate it' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '2 of 5' })).toHaveFocus();
    expect(screen.queryByRole('textbox', { name: /Edit your review/ })).not.toBeInTheDocument();
  });

  it('opens nothing on a plain visit to the Place page', async () => {
    await openLoadedPage([FULL]);

    fireEvent.click(screen.getByRole('link', { name: 'Cafe full' }));
    await pass(200);
    expect(screen.getByRole('heading', { name: 'Page of place-full' })).toBeInTheDocument();
    expect(screen.getByText('Great coffee')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('is as it was left after Back, the order included, with what changed meanwhile', async () => {
    await openLoadedPage([FULL, RATING, TOP]);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'highest' } });
    await edit('Cafe rating');
    own = [FULL, { ...RATING, userRating: 3, text: 'Better now' }, TOP];

    go(-1);
    // At once, so that the browser finds the height it scrolls back to.
    expect(names()).toEqual(['Cafe top', 'Cafe full', 'Cafe rating']);
    expect(screen.getByRole('combobox')).toHaveDisplayValue('Highest rated');
    await pass(100);
    expect(card('Cafe rating')).toHaveTextContent('Better now');
  });

  it('keeps a deleted card away when the list was asked for before the deletion and comes after it', async () => {
    await openLoadedPage([FULL, TOP]);
    remove('Cafe full');
    await pass(3000);
    act(() => {
      navigate('/place/place-top');
    });
    await pass(3900);
    listDelay = 500;
    go(-1);

    for (let step = 0; step < 80; step += 1) {
      await pass(10);
      expect(names()).toEqual(['Cafe top']);
    }
    expect(deletedCount()).toBe(1);
  });

  it('doesn’t say that there is nothing before it knows, nor when it can’t know', async () => {
    await openLoadedPage([]);
    act(() => {
      navigate('/place/place-full');
    });
    await pass(200);
    own = [FULL];
    failing = ['UserReviewActivity'];

    go(-1);
    expect(screen.getByText('Loading your reviews…')).toBeInTheDocument();
    await pass(100);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText(/haven't rated/)).not.toBeInTheDocument();

    failing = [];
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await pass(100);
    expect(names()).toEqual(['Cafe full']);
  });

  it('opens nothing later when the Reviews of the Place failed to load', async () => {
    await openLoadedPage([FULL]);
    failing = ['PlaceReviews'];
    await edit('Cafe full');
    failing = [];

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Great coffee' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit review' }));
    await pass(1000);
    expect(screen.queryByRole('textbox', { name: /Edit your review/ })).not.toBeInTheDocument();
  });
});
