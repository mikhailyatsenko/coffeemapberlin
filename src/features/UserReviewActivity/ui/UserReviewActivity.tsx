import { Link } from 'react-router-dom';
import { ReviewActivityCard, ReviewActivityCardSkeleton } from 'entities/ReviewActivityCard';
import { RoutePaths } from 'shared/constants';
import { RegularButton } from 'shared/ui/RegularButton';
import { REVIEW_ORDERS, type ReviewOrder } from '../constants/reviewOrders';
import { useListFocus } from '../hooks/useListFocus';
import { useOwnReviews } from '../model/useOwnReviews';
import cls from './UserReviewActivity.module.scss';

/** Enough to fill the first screen. */
const SKELETON_CARDS = 4;

export const UserReviewActivity = () => {
  const { isSignedIn, reviews, hasFailed, retry, order, changeOrder, deleteReview } = useOwnReviews();
  const { headingRef, listRef, focusHeading, leaveCard, awaitCard } = useListFocus(reviews?.map(({ id }) => id) ?? []);

  if (!isSignedIn) return <p>You need to be logged in to perform this action.</p>;

  return (
    <main className={`container ${cls.page}`}>
      <div className={cls.header}>
        <h1 ref={headingRef} tabIndex={-1} className={cls.title}>
          My reviews{!!reviews?.length && ` (${reviews.length})`}
        </h1>
        {reviews && reviews.length > 1 && (
          <label className={cls.order}>
            Sort by
            <select
              className={cls.select}
              value={order}
              onChange={(event) => {
                changeOrder(event.target.value as ReviewOrder);
              }}
            >
              {REVIEW_ORDERS.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {reviews && reviews.length > 0 && (
        <ul ref={listRef} className={cls.list}>
          {reviews.map((review, index) => (
            <li key={review.id}>
              <ReviewActivityCard
                review={review}
                onDelete={() => {
                  leaveCard(index);
                  deleteReview(review.placeId, review.id, () => {
                    awaitCard(review.id);
                  });
                }}
              />
            </li>
          ))}
        </ul>
      )}

      {reviews?.length === 0 && (
        <div className={cls.message}>
          <p>You haven&apos;t rated or reviewed any places yet. Been somewhere good? Tell others about it.</p>
          <Link to={RoutePaths.main} className={cls.mapLink}>
            Find a place on the map
          </Link>
        </div>
      )}

      {hasFailed && (
        <div className={cls.message}>
          <p role="alert">We couldn&apos;t load your reviews.</p>
          <RegularButton
            size="lg"
            onClick={() => {
              // The button goes while the Reviews load.
              focusHeading();
              retry();
            }}
          >
            Try again
          </RegularButton>
        </div>
      )}

      {!reviews && !hasFailed && (
        <>
          <p role="status" className="sr-only">
            Loading your reviews…
          </p>
          <div className={cls.list} aria-hidden="true">
            {Array.from({ length: SKELETON_CARDS }, (_, index) => (
              <ReviewActivityCardSkeleton key={index} />
            ))}
          </div>
        </>
      )}
    </main>
  );
};
