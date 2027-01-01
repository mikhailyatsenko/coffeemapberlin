import { ApolloClient, ApolloLink, ApolloProvider, InMemoryCache, Observable } from '@apollo/client';
import { act, renderHook, waitFor } from '@testing-library/react';
import { type ReactNode } from 'react';
import toast from 'react-hot-toast';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ZERO_CHARACTERISTIC_COUNTS } from 'shared/constants';
import {
  Characteristic,
  type CharacteristicCounts,
  FilteredPlacesDocument,
  PlaceDocument,
  type PlaceQuery,
  PlaceReviewsDocument,
  type PlaceReviewsQuery,
} from 'shared/generated/graphql';
import { clearGuestIdentity, writeGuestIdentity } from 'shared/lib/guest';
import { type DeleteOptions } from 'shared/lib/reviewCache';
import { setUser } from 'shared/stores/auth';
import { ModalContentVariant } from 'shared/stores/modal/constants';
import { useModalStore } from 'shared/stores/modal/hooks';
import {
  holdDeletion,
  releaseDeletion,
  sendDeletions,
  undoDeletion,
  usePendingDeletionsStore,
} from 'shared/stores/pendingDeletions';
import { type Place, revalidatePlaces, setPlaces, usePlacesStore } from 'shared/stores/places';
import { useDeleteReview } from './useDeleteReview';
import { useToggleCharacteristic } from './useToggleCharacteristic';

const placeId = 'place-1';
const reviewId = 'review-1';

type Review = PlaceReviewsQuery['placeReviews']['reviews'][number];

const review = (parts: Partial<Review> = {}): Review => ({
  __typename: 'Review',
  id: reviewId,
  text: 'Great coffee',
  userId: null,
  userName: 'A Guest',
  userAvatar: null,
  createdAt: '2026-09-01T00:00:00.000Z',
  userRating: 4,
  characteristics: null,
  isOwnReview: true,
  photoNumbers: [],
  isGoogleReview: false,
  ...parts,
});

const counts = (freeWifi: { pressed: boolean; count: number }): CharacteristicCounts => ({
  ...ZERO_CHARACTERISTIC_COUNTS,
  __typename: 'CharacteristicCounts',
  freeWifi: { __typename: 'CharacteristicData', ...freeWifi },
  petFriendly: { __typename: 'CharacteristicData', pressed: false, count: 7 },
});

const placeData = (numbers: object, characteristicCounts: CharacteristicCounts) => ({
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
      instagram: '',
      isFavorite: false,
      neighborhood: 'Mitte',
      ortsteil: null,
      googleId: null,
      businessStatus: null,
      openingHours: [],
      additionalInfo: null,
      features: [],
      phone: null,
      website: null,
      characteristicCounts,
      ...numbers,
    },
  },
});

const reviewsData = (reviews: Review[]) => ({
  placeReviews: { __typename: 'PlaceReviews', id: placeId, reviews },
});

const filteredVariables = { neighborhood: 'mitte' };

/** The answers wait until the test lets them come, by the name of the operation. */
let answers: Record<string, (data: unknown) => void>;
let failures: Record<string, () => void>;
let asked: string[];
let contexts: Array<Record<string, unknown>>;

const setUp = (own: Review) => {
  const link = new ApolloLink(
    (operation) =>
      new Observable((observer) => {
        const { operationName } = operation;
        asked.push(operationName);
        if (operationName === 'DeleteReview') contexts.push(operation.getContext());
        failures[operationName] = () => {
          observer.error(new Error('Network down'));
        };
        answers[operationName] = (data) => {
          observer.next({ data: data as Record<string, unknown> });
          observer.complete();
        };
      }),
  );
  const client = new ApolloClient({ link, cache: new InMemoryCache() });
  const { cache } = client;
  cache.writeQuery({
    query: PlaceDocument,
    variables: { placeId },
    data: placeData({ averageRating: 4.5, ratingCount: 3 }, counts({ pressed: true, count: 3 })),
  });
  cache.writeQuery({
    query: PlaceReviewsDocument,
    variables: { placeId },
    data: reviewsData([own, review({ id: 'other', isOwnReview: false })]),
  });
  cache.writeQuery({
    query: FilteredPlacesDocument,
    variables: filteredVariables,
    data: { filteredPlaces: { __typename: 'FilteredPlacesResult', places: [], total: 0 } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ApolloProvider client={client}>{children}</ApolloProvider>
  );
  const { result } = renderHook(() => ({ ...useDeleteReview(placeId), ...useToggleCharacteristic(placeId) }), {
    wrapper,
  });

  const remove = async (...args: Parameters<typeof result.current.handleDeleteReview>) => {
    await act(async () => {
      result.current.handleDeleteReview(...args);
      const removed = sendDeletions();
      await vi.waitFor(() => {
        expect(asked).toContain('DeleteReview');
      });
      answers.DeleteReview({
        deleteReview: { __typename: 'DeleteReviewResult', reviewId, averageRating: 3, ratingCount: 2 },
      });
      await removed;
    });
  };
  const properties = () =>
    cache.readQuery<PlaceQuery>({ query: PlaceDocument, variables: { placeId } }, true)!.place.properties;
  const ownReview = () =>
    cache
      .readQuery<PlaceReviewsQuery>({ query: PlaceReviewsDocument, variables: { placeId } })!
      .placeReviews.reviews.find(({ id }) => id === reviewId);
  const readOwnRating = () => cache.extract()[`PlaceProperties:${placeId}`]?.ownRating;
  return { client, cache, result, remove, properties, ownReview, readOwnRating };
};

describe('useDeleteReview', () => {
  beforeEach(() => {
    answers = {};
    failures = {};
    asked = [];
    contexts = [];
    setUser(null);
    writeGuestIdentity({ guestId: 'guest-1', guestSecret: 'secret-1' });
    useModalStore.setState({ modalContentVariant: ModalContentVariant.Hidden });
  });

  afterEach(() => {
    vi.useRealTimers();
    usePendingDeletionsStore.setState({ deletions: [] });
    clearGuestIdentity();
    revalidatePlaces();
  });

  it('takes the whole Review away at once: the numbers, the marks and their counts follow', async () => {
    const { remove, properties, ownReview } = setUp(review({ photoNumbers: [1, 3] }));

    await remove(reviewId);

    // Nothing of the background requests has come yet.
    expect(properties()).toMatchObject({ averageRating: 3, ratingCount: 2 });
    expect(properties().characteristicCounts).toMatchObject({
      freeWifi: { pressed: false, count: 2 },
      petFriendly: { pressed: false, count: 7 },
    });
    expect(ownReview()).toBeUndefined();
    await waitFor(() => {
      expect(asked).toEqual(['DeleteReview', 'Place', 'PlaceReviews']);
    });
    expect(useModalStore.getState().modalContentVariant).toBe(ModalContentVariant.Hidden);
  });

  it.each<[DeleteOptions, Partial<Review>, Partial<Review> | undefined]>([
    ['deleteRating', { text: 'Great coffee' }, { text: 'Great coffee', userRating: null }],
    ['deleteRating', { text: null, photoNumbers: [1, 3] }, { photoNumbers: [1, 3], userRating: null }],
    ['deleteRating', { text: null }, undefined],
    ['deleteReviewText', { photoNumbers: [1, 3] }, { text: '', photoNumbers: [], userRating: 4 }],
    ['deleteReviewText', { userRating: null, photoNumbers: [1, 3] }, undefined],
  ])('after %s of %o leaves %o', async (deleteOptions, parts, rest) => {
    const { remove, properties, ownReview } = setUp(review(parts));

    await remove(reviewId, deleteOptions);

    if (rest) expect(ownReview()).toMatchObject(rest);
    else expect(ownReview()).toBeUndefined();
    // The marks are parts of their own.
    expect(properties().characteristicCounts?.freeWifi).toMatchObject({ pressed: true, count: 3 });
  });

  it.each([
    ['deleteAll', null],
    ['deleteRating', null],
    ['deleteReviewText', 4],
  ] as const)('after %s the person’s Rating on the cards is %s', async (deleteOptions, rating) => {
    const { cache, remove, readOwnRating } = setUp(review());
    cache.restore({
      ...cache.extract(),
      [`PlaceProperties:${placeId}`]: { ...cache.extract()[`PlaceProperties:${placeId}`], ownRating: 4 },
    });

    await remove(reviewId, deleteOptions);

    expect(readOwnRating()).toBe(rating);
  });

  it('sets a mark right after the deletion, whenever the Place asked for again comes', async () => {
    const { result, remove, properties } = setUp(review());
    await remove(reviewId);
    await waitFor(() => {
      expect(asked).toContain('Place');
    });

    let saved: Promise<void>;
    act(() => {
      saved = result.current.toggleChar(Characteristic.freeWifi);
    });
    await waitFor(() => {
      expect(asked).toContain('ToggleCharacteristic');
    });
    expect(properties().characteristicCounts?.freeWifi).toMatchObject({ pressed: true, count: 3 });

    // The server has the mark already, but its answer to the mark itself comes later.
    await act(async () => {
      answers.Place(placeData({ averageRating: 3, ratingCount: 2 }, counts({ pressed: true, count: 3 })));
    });
    expect(properties().characteristicCounts?.freeWifi).toMatchObject({ pressed: true, count: 3 });
    await act(async () => {
      answers.ToggleCharacteristic({ toggleCharacteristic: { __typename: 'ToggleResult', success: true } });
      await saved;
    });
    expect(properties().characteristicCounts?.freeWifi).toMatchObject({ pressed: true, count: 3 });
  });

  it('keeps the mark when the Place was read before it but comes after', async () => {
    const { result, remove, properties } = setUp(review());
    await remove(reviewId);

    await act(async () => {
      const saved = result.current.toggleChar(Characteristic.freeWifi);
      await vi.waitFor(() => {
        expect(asked).toContain('ToggleCharacteristic');
      });
      answers.ToggleCharacteristic({ toggleCharacteristic: { __typename: 'ToggleResult', success: true } });
      await saved;
      answers.Place(placeData({ averageRating: 3, ratingCount: 2 }, counts({ pressed: false, count: 2 })));
      answers.PlaceReviews(reviewsData([]));
    });

    await waitFor(() => {
      expect(properties().characteristicCounts?.freeWifi).toMatchObject({ pressed: true, count: 3 });
    });
  });

  it('throws away an answer that a later change has overtaken', async () => {
    const { remove, properties, ownReview } = setUp(review({ text: 'Great coffee' }));
    await remove(reviewId, 'deleteRating');
    const answerLate = answers.PlaceReviews;
    asked = [];
    await remove(reviewId);

    await act(async () => {
      answerLate(reviewsData([review({ userRating: null })]));
    });

    expect(ownReview()).toBeUndefined();
    expect(properties().ratingCount).toBe(2);
  });

  it('puts the numbers on the map’s cards and drops the lists, without loading any', async () => {
    const { cache, remove } = setUp(review());
    const shownPlace: unknown = { id: placeId, properties: { averageRating: 4.5, ratingCount: 3 } };
    setPlaces([shownPlace as Place]);

    await remove(reviewId);

    const { places, refreshId } = usePlacesStore.getState();
    expect(places[0].properties).toMatchObject({ averageRating: 3, ratingCount: 2 });
    expect(refreshId).not.toBeNull();
    expect(cache.readQuery({ query: FilteredPlacesDocument, variables: filteredVariables })).toBeNull();
    await waitFor(() => {
      expect(asked).toEqual(['DeleteReview', 'Place', 'PlaceReviews']);
    });
  });

  it('shows the login prompt and sends nothing when there is no User and no Guest identity', async () => {
    clearGuestIdentity();
    const { result, ownReview } = setUp(review());

    result.current.handleDeleteReview(reviewId, 'deleteAll');

    expect(useModalStore.getState().modalContentVariant).toBe(ModalContentVariant.LoginRequired);
    expect(asked).toEqual([]);
    expect(ownReview()).toBeDefined();
  });

  describe('while it waits', () => {
    const waiting = () => usePendingDeletionsStore.getState().deletions;
    const pass = async (ms: number) => {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
      });
    };
    const setUpWaiting = () => {
      vi.useFakeTimers();
      const site = setUp(review());
      act(() => {
        site.result.current.handleDeleteReview(reviewId);
      });
      return site;
    };
    const answerDeletion = async () => {
      await act(async () => {
        answers.DeleteReview({
          deleteReview: { __typename: 'DeleteReviewResult', reviewId, averageRating: 3, ratingCount: 2 },
        });
        await vi.advanceTimersByTimeAsync(0);
      });
    };

    it('sends nothing for 7 seconds, then once, and waits no more after the answer', async () => {
      const { ownReview } = setUpWaiting();

      await pass(6900);
      expect(asked).toEqual([]);
      expect(ownReview()).toBeDefined();
      await pass(200);
      expect(asked).toEqual(['DeleteReview']);
      expect(waiting()).toMatchObject([{ status: 'sending' }]);

      await answerDeletion();
      expect(waiting()).toEqual([]);
      expect(ownReview()).toBeUndefined();
      await pass(10_000);
      expect(asked.filter((name) => name === 'DeleteReview')).toHaveLength(1);
    });

    it('sends nothing at all after Undo', async () => {
      const { ownReview } = setUpWaiting();

      act(undoDeletion);
      await pass(10_000);

      expect(asked).toEqual([]);
      expect(waiting()).toEqual([]);
      expect(ownReview()).toBeDefined();
    });

    it('stands still while it is held, then runs for what was left', async () => {
      setUpWaiting();

      await pass(5000);
      holdDeletion();
      await pass(60_000);
      expect(asked).toEqual([]);
      releaseDeletion();
      await pass(1900);
      expect(asked).toEqual([]);
      await pass(200);
      expect(asked).toEqual(['DeleteReview']);
    });

    it('sends the first when a second comes', async () => {
      const { result } = setUpWaiting();

      act(() => {
        result.current.handleDeleteReview('review-2');
      });
      await pass(0);

      expect(asked).toEqual(['DeleteReview']);
      expect(waiting()).toMatchObject([
        { reviewId, status: 'sending' },
        { reviewId: 'review-2', status: 'waiting' },
      ]);
    });

    it('is sent at once when the site is left, and only then', async () => {
      setUpWaiting();

      window.dispatchEvent(new Event('pagehide'));
      await pass(0);
      expect(asked).toEqual(['DeleteReview']);
      // Survives the page it was sent from.
      expect(contexts[0]).toMatchObject({ fetchOptions: { keepalive: true } });

      // Back from the browser's cache: neither sent again nor to be undone.
      act(undoDeletion);
      window.dispatchEvent(new Event('pagehide'));
      await pass(10_000);
      expect(asked).toEqual(['DeleteReview']);
      expect(waiting()).toMatchObject([{ status: 'sending' }]);
    });

    it('brings the Review back and says so when it fails', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      const say = vi.spyOn(toast, 'error');
      const { ownReview } = setUpWaiting();
      await pass(7000);

      await act(async () => {
        failures.DeleteReview();
        await vi.advanceTimersByTimeAsync(0);
        failures.Place();
        failures.PlaceReviews();
        await vi.advanceTimersByTimeAsync(0);
      });

      expect(waiting()).toEqual([]);
      expect(ownReview()).toMatchObject({ text: 'Great coffee', userRating: 4 });
      expect(say).toHaveBeenCalledWith("We couldn't delete your review. Please try again.");
    });

    it('says nothing when only the answer was lost', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      const say = vi.spyOn(toast, 'error').mockClear();
      const { ownReview } = setUpWaiting();
      await pass(7000);

      await act(async () => {
        failures.DeleteReview();
        await vi.advanceTimersByTimeAsync(0);
        answers.Place(placeData({ averageRating: 3, ratingCount: 2 }, counts({ pressed: false, count: 2 })));
        answers.PlaceReviews(reviewsData([]));
        await vi.advanceTimersByTimeAsync(0);
      });

      expect(waiting()).toEqual([]);
      expect(ownReview()).toBeUndefined();
      expect(say).not.toHaveBeenCalled();
    });

    it('goes first when a mark is set, which then is set and not unset', async () => {
      const { result, properties } = setUpWaiting();

      let saved: Promise<void>;
      act(() => {
        saved = result.current.toggleChar(Characteristic.freeWifi);
      });
      await pass(0);
      expect(asked).toEqual(['DeleteReview']);

      await answerDeletion();
      expect(asked).toContain('ToggleCharacteristic');
      await act(async () => {
        answers.ToggleCharacteristic({ toggleCharacteristic: { __typename: 'ToggleResult', success: true } });
        await saved;
      });
      expect(properties().characteristicCounts?.freeWifi).toMatchObject({ pressed: true, count: 3 });
    });

    it('leaves a mark alone that is there again because the deletion failed', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      const { result, properties } = setUpWaiting();

      await act(async () => {
        const saved = result.current.toggleChar(Characteristic.freeWifi);
        await vi.advanceTimersByTimeAsync(0);
        failures.DeleteReview();
        await vi.advanceTimersByTimeAsync(0);
        failures.Place();
        failures.PlaceReviews();
        await saved;
      });

      expect(asked).not.toContain('ToggleCharacteristic');
      expect(properties().characteristicCounts?.freeWifi).toMatchObject({ pressed: true, count: 3 });
    });
  });
});
