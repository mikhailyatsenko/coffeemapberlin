import toast from 'react-hot-toast';
import {
  DeleteReviewDocument,
  type DeleteReviewMutation,
  PlaceReviewsDocument,
  type PlaceReviewsQuery,
} from 'shared/generated/graphql';
import { refreshPlaceLists } from 'shared/lib/placeLists';
import { askPlaceAgain, hidePendingReviewParts, removeOwnReviewParts, removeReviewParts } from 'shared/lib/reviewCache';
import { setPlaceNumbers } from 'shared/stores/places';
import { usePendingDeletionsStore } from '../hooks';
import { type PendingDeletion } from '../types';

/** How long a deletion can be undone. */
const UNDO_MS = 7000;

let lastId = 0;
/** The requests on their way, by the id of their deletion. */
const requests = new Map<number, Promise<void>>();
/** The time of the waiting deletion; without a timer it stands still. */
let timer: ReturnType<typeof setTimeout> | undefined;
let endsAt = 0;
let msLeft = 0;

const getWaiting = () => usePendingDeletionsStore.getState().deletions.find(({ status }) => status === 'waiting');

const setStatus = (id: number, status: PendingDeletion['status']) => {
  usePendingDeletionsStore.setState(({ deletions }) => ({
    deletions: deletions.map((deletion) => (deletion.id === id ? { ...deletion, status } : deletion)),
  }));
};

const forget = (id: number) => {
  usePendingDeletionsStore.setState(({ deletions }) => ({
    deletions: deletions.filter((deletion) => deletion.id !== id),
  }));
};

const isStillThere = (deletion: PendingDeletion) => {
  const { client, placeId, reviewId } = deletion;
  const reviews = client.cache.readQuery<PlaceReviewsQuery>({ query: PlaceReviewsDocument, variables: { placeId } })
    ?.placeReviews.reviews;
  const review = reviews?.find(({ id }) => id === reviewId);
  if (!reviews) return true;
  return !!review && hidePendingReviewParts([review], [deletion])[0] !== review;
};

const request = async (deletion: PendingDeletion) => {
  const { client, placeId, reviewId, deleteOptions } = deletion;
  try {
    const { data } = await client.mutate<DeleteReviewMutation>({
      mutation: DeleteReviewDocument,
      variables: { reviewId, deleteOptions },
      // The request outlives the page, should the person leave the site now.
      context: { fetchOptions: { keepalive: true } },
      // At once: until then the old Review would show, and a new mark, being a toggle, would turn the wrong way.
      update: (cache, result) => {
        if (result.data) removeReviewParts(cache, placeId, result.data.deleteReview, deleteOptions);
      },
    });
    if (!data) return;
    void askPlaceAgain(client, placeId);
    setPlaceNumbers(placeId, data.deleteReview);
    refreshPlaceLists(client);
  } catch (error) {
    console.error('Error deleting review:', error);
    // The answer alone may have been lost, e.g. with a page that was left, so the server says what is there.
    await askPlaceAgain(client, placeId);
    if (isStillThere(deletion)) {
      toast.error(
        deleteOptions === 'deleteRating'
          ? "We couldn't remove your rating. Please try again."
          : "We couldn't delete your review. Please try again.",
      );
    } else {
      removeOwnReviewParts(client.cache, deletion);
      refreshPlaceLists(client);
    }
  }
};

const stopTime = () => {
  clearTimeout(timer);
  timer = undefined;
};

/** Sends the waiting deletion now, if there is one. */
const sendWaiting = () => {
  const deletion = getWaiting();
  if (!deletion) return;
  stopTime();
  setStatus(deletion.id, 'sending');
  requests.set(
    deletion.id,
    request(deletion).finally(() => {
      requests.delete(deletion.id);
      // Only now: the cache has the answer, so the old Review never flashes up.
      forget(deletion.id);
    }),
  );
};

const startTime = (ms: number) => {
  stopTime();
  msLeft = ms;
  endsAt = Date.now() + ms;
  timer = setTimeout(sendWaiting, ms);
};

/** Shows the Review, or a part of it, as gone at once, and sends the deletion when the time to undo it is over. */
export const deleteLater = (deletion: Omit<PendingDeletion, 'id' | 'status'>) => {
  sendWaiting();
  lastId += 1;
  const waiting: PendingDeletion = { ...deletion, id: lastId, status: 'waiting' };
  usePendingDeletionsStore.setState(({ deletions }) => ({ deletions: [...deletions, waiting] }));
  startTime(UNDO_MS);
  // Adding it again changes nothing.
  window.addEventListener('pagehide', sendWaiting);
};

export const undoDeletion = () => {
  const deletion = getWaiting();
  if (!deletion) return;
  stopTime();
  deletion.onUndo?.();
  forget(deletion.id);
};

/** Stops the time to undo, while the person is at the toast. */
export const holdDeletion = () => {
  if (timer === undefined) return;
  msLeft = Math.max(0, endsAt - Date.now());
  stopTime();
};

export const releaseDeletion = () => {
  if (timer === undefined && getWaiting()) startTime(msLeft);
};

/**
 * Sends what waits and resolves when nothing is on its way any more, failed or not. Before the person becomes someone
 * else: the server takes a deletion only from the one whose Review it is.
 */
export const sendDeletions = async () => {
  sendWaiting();
  await Promise.all(requests.values());
};

/** The same for one Place, before something new is saved there: the deletion would take it along. */
export const settleDeletions = async (placeId: string) => {
  if (getWaiting()?.placeId === placeId) sendWaiting();
  const { deletions } = usePendingDeletionsStore.getState();
  await Promise.all(
    deletions.filter((deletion) => deletion.placeId === placeId).map(async ({ id }) => await requests.get(id)),
  );
};

/**
 * A new Rating takes the place of a waiting removal of the Rating: nothing is deleted. The old Rating stays hidden
 * until the returned function is called, once the new one is saved or has failed. Null when no such removal waits.
 */
export const replaceRatingDeletion = (placeId: string) => {
  const deletion = getWaiting();
  if (deletion?.placeId !== placeId || deletion.deleteOptions !== 'deleteRating') return null;
  stopTime();
  setStatus(deletion.id, 'replaced');
  return () => {
    forget(deletion.id);
  };
};
