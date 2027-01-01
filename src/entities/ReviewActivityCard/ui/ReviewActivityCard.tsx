import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';
import { IMAGEKIT_CDN_URL } from 'shared/constants';
import { type UserReviewActivityQuery } from 'shared/generated/graphql';
import { shortAddress } from 'shared/lib/address';
import { EDIT_REVIEW } from 'shared/lib/editReview';
import { getPlacePath } from 'shared/lib/paths';
import { getReviewPhotos } from 'shared/lib/reviewPhotos';
import { characteristicsMap } from 'shared/ui/CharacteristicCountsIcon';
import { CharacteristicIcon } from 'shared/ui/CharacteristicIcon';
import { ImgWithLoader } from 'shared/ui/ImgWithLoader';
import BeanIcon from 'shared/ui/RatingWidget/ui/BeanIcon';
import cls from './ReviewActivityCard.module.scss';

const DEFAULT_PHOTO = '/places-images/default-place-img.jpg';

interface ReviewActivityCardProps {
  review: UserReviewActivityQuery['userReviewActivity'][number];
  onDelete: () => void;
}

/** The person's own Review together with the Place it is about. What the Review doesn't have is left out. */
export const ReviewActivityCard = ({ review, onDelete }: ReviewActivityCardProps) => {
  const { id, userRating, photoNumbers, characteristics, createdAt, placeId, placeName, placeAddress, placeImage } =
    review;
  const text = review.text?.trim();
  const path = getPlacePath(placeId);
  const titleId = `own-review-${id}`;

  return (
    <article className={cls.card} aria-labelledby={titleId}>
      <Link to={path} className={cls.photo} tabIndex={-1} aria-hidden="true">
        <ImgWithLoader
          loading="lazy"
          src={placeImage ? `${IMAGEKIT_CDN_URL}/places-main-img/${placeId}/main.jpg?tr=w-240,h-240` : DEFAULT_PHOTO}
          alt=""
          errorFallbackUrl={DEFAULT_PHOTO}
        />
      </Link>
      <div className={cls.info}>
        <h2 id={titleId} className={cls.name}>
          <Link to={path}>{placeName}</Link>
        </h2>
        {placeAddress && <p className={cls.address}>{shortAddress(placeAddress)}</p>}
        {!!userRating && (
          <p className={cls.rating}>
            Your rating{' '}
            <span className={cls.ratingValue}>
              <BeanIcon filled />
              {userRating}
            </span>
          </p>
        )}
        <time className={cls.date} dateTime={createdAt}>
          {formatDistanceToNow(new Date(createdAt), { addSuffix: true })}
        </time>
      </div>
      {(text || photoNumbers.length > 0 || characteristics.length > 0) && (
        <div className={cls.details}>
          {text && <p className={cls.text}>{text}</p>}
          {photoNumbers.length > 0 && (
            <ul className={cls.photos} aria-label="Your photos">
              {getReviewPhotos(placeId, id, photoNumbers).map(({ photoNumber, thumbnailUrl }, index) => (
                <li key={photoNumber}>
                  <img src={thumbnailUrl} alt={`Photo ${index + 1}`} loading="lazy" className={cls.thumbnail} />
                </li>
              ))}
            </ul>
          )}
          {characteristics.length > 0 && (
            <ul className={cls.marks} aria-label="Your marks">
              {characteristics.map((characteristic) => (
                <li key={characteristic}>
                  <CharacteristicIcon characteristic={characteristic} />
                  <span className="sr-only">{characteristicsMap.get(characteristic)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className={cls.actions}>
        <Link to={path} state={EDIT_REVIEW} className={cls.action} aria-label={`Edit your review of ${placeName}`}>
          Edit
        </Link>
        <button
          type="button"
          className={cls.action}
          onClick={onDelete}
          aria-label={`Delete your review of ${placeName}`}
        >
          Delete
        </button>
      </div>
    </article>
  );
};
