import { formatDistanceToNow } from 'date-fns';
import React, { useState, useMemo, useRef } from 'react';
import Lightbox, { type ZoomRef } from 'yet-another-react-lightbox';
import { Zoom } from 'yet-another-react-lightbox/plugins';
import { type Characteristic } from 'shared/generated/graphql';
import { CharacteristicIcon } from 'shared/ui/CharacteristicIcon';
import BeanIcon from 'shared/ui/RatingWidget/ui/BeanIcon';
import DeleteIcon from '../../../assets/delete-icon.svg?react';
import EditIcon from '../../../assets/edit-icon.svg?react';
import { getReviewImages } from '../utils/getReviewImages';
import cls from './ReviewCard.module.scss';
import 'yet-another-react-lightbox/styles.css';
interface ReviewCardProps {
  placeId: string;
  reviewId: string;
  userAvatar?: string;
  userName: string;
  reviewText?: string;
  rating?: number;
  reviewImages: number;
  isOwnReview?: boolean;
  /** Whether the viewer proved ownership (signed-in User or stored Guest identity). */
  canDelete?: boolean;
  handleDeleteReview?: (id: string) => void;
  createdAt: string;
  onEditReview?: (reviewText: string) => void;
  isGoogleReview: boolean;
  characteristics?: Characteristic[];
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
  placeId,
  reviewId,
  isGoogleReview,
  userAvatar,
  userName,
  reviewText,
  rating,
  reviewImages,
  isOwnReview,
  canDelete,
  handleDeleteReview,
  createdAt,
  onEditReview,
  characteristics,
}) => {
  const [openLightbox, setOpenLightbox] = useState(false);
  const [imgLightboxIndex, setImgLightboxIndex] = useState(0);
  const zoomRef = useRef<ZoomRef>(null);
  const reviewImagesList = useMemo(
    () => getReviewImages(placeId, reviewId, reviewImages),
    [placeId, reviewId, reviewImages],
  );
  return (
    (reviewText || reviewImages > 0) && (
      <div className={`${cls.reviewCard} ${isOwnReview ? cls.ownReview : ''}`}>
        {isGoogleReview && <div className={cls.googleReviewInfo}>This review was imported from Google Maps.</div>}
        <div className={cls.userInfo}>
          <img
            src={userAvatar || (isGoogleReview ? '/google-maps.svg' : '/user-default-icon.svg')}
            alt={userName}
            className={cls.avatar}
            referrerPolicy="no-referrer"
          />
          <span className={cls.userName}>{userName}</span>
          {rating && (
            <div className={cls.userRate}>
              <BeanIcon filled />
              <div className={cls.userRateNumber}>{rating}</div>
            </div>
          )}
        </div>

        <p className={cls.reviewText}>{!reviewText && rating ? `Rated: ${rating}` : reviewText}</p>

        {!!reviewImagesList && (
          <>
            <div className={cls.reviewImages}>
              {reviewImagesList.map((url, idx) => (
                <img
                  key={url}
                  src={`${url}?tr=if-ar_gt_1,w-200,if-else,h-200,if-end`}
                  alt=""
                  className={cls.reviewImage}
                  onClick={() => {
                    setImgLightboxIndex(idx);
                    setOpenLightbox(true);
                  }}
                />
              ))}
            </div>
            <Lightbox
              zoom={{ ref: zoomRef, maxZoomPixelRatio: 2, doubleClickMaxStops: 3 }}
              plugins={[Zoom]}
              open={openLightbox}
              close={() => {
                setOpenLightbox(false);
              }}
              slides={reviewImagesList.map((url) => ({ src: url }))}
              index={imgLightboxIndex}
              on={{
                view: ({ index }) => {
                  setImgLightboxIndex(index);
                },
              }}
            />
          </>
        )}
        <div className={cls.charCounts}>
          {characteristics?.map((characteristic) => (
            <CharacteristicIcon key={characteristic} characteristic={characteristic} />
          ))}
        </div>
        <div className={cls.dateAndButtons}>
          <p className={cls.createdAt}>{formatDistanceToNow(new Date(createdAt), { addSuffix: true })}</p>
          {isOwnReview && (
            <div className={cls.buttons}>
              <button
                type="button"
                onClick={() => {
                  onEditReview?.(reviewText || '');
                }}
                className={cls.button}
                title="Edit my feedback"
              >
                <EditIcon className={cls.buttonIcon} aria-hidden />
              </button>

              {canDelete && handleDeleteReview && (
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteReview(reviewId);
                  }}
                  className={cls.button}
                  title="Delete my review"
                >
                  <DeleteIcon className={cls.buttonIcon} aria-hidden />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    )
  );
};
