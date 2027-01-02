// import { driver } from 'driver.js';
import clsx from 'clsx';
import React, { useCallback, useMemo, useState, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackToMapLink } from 'features/BackToMapLink';
import { RateBlock } from 'features/RateNow';
import { SendReportInaccuracyForm } from 'features/SendReportInaccuracyForm';
import { ZERO_CHARACTERISTIC_COUNTS } from 'shared/constants';
import { usePlaceQuery } from 'shared/generated/graphql';
import { getMapPath } from 'shared/lib/mapAddress';
import { buildPlaceTags, getCurrentHours, isPermanentlyClosed } from 'shared/lib/pageTags';
import { hidePendingMarks } from 'shared/lib/reviewCache';
import { usePendingDeletions } from 'shared/stores/pendingDeletions';
import { Modal } from 'shared/ui/Modal';
import { PageHead, PendingPageHead } from 'shared/ui/PageHead';
import { usePlaceReviews } from '../api/usePlaceReviews';
import { ErrorPlace } from '../components/ErrorPlace';
import { ImageSlider } from '../components/ImageSlider';
import { MoreLikeThis } from '../components/MoreLikeThis';
import { NearbyPlaces } from '../components/NearbyPlaces';
import { NewDetailedPlaceCardSkeleton } from '../components/NewDetailedPlaceCardSkeleton';
import { PlaceActions } from '../components/PlaceActions';
import { PlaceFacts } from '../components/PlaceFacts';
import { PlaceFeatures } from '../components/PlaceFeatures';
import { PlaceInfo } from '../components/PlaceInfo';
import { RateBlockPlaceholder } from '../components/RateBlockPlaceholder';
import { ReviewsBlock } from '../components/ReviewsBlock';
import { REVIEW_TEXT_SELECTOR } from '../constants/reviewText';
import { getAmenityNames } from '../lib/getAmenityNames';
import { isMissingPlace } from '../lib/isMissingPlace';
import { useEditOnArrival } from '../model/useEditOnArrival';
import { useFocusBeans } from '../model/useFocusBeans';
import { useHoldsBlocksBelow } from '../model/useHoldsBlocksBelow';
import { usePlaceCollections } from '../model/usePlaceCollections';
import { useShowsRateBlock } from '../model/useShowsRateBlock';
import { useStartAtTop } from '../model/useStartAtTop';
import cls from './DetailedPlace.module.scss';
import 'driver.js/dist/driver.css';

interface DetailedPlaceProps {
  placeId: string;
  /** Shown when there is no such Place. */
  notFound: React.ReactElement;
}

const DetailedPlaceComponent: React.FC<DetailedPlaceProps> = ({ placeId, notFound }) => {
  const navigate = useNavigate();
  useStartAtTop();

  const [isEditingReview, setIsEditingReview] = useState(false);
  const [editInitialText, setEditInitialText] = useState('');
  const [showReportInaccuracyModal, setShowReportInaccuracyModal] = useState(false);

  const {
    data: placeData,
    loading: isPlaceLoading,
    error: placeError,
  } = usePlaceQuery({
    variables: { placeId },
    skip: !placeId,
  });

  const { collections, isLoading: areCollectionsLoading } = usePlaceCollections(placeData?.place?.properties);

  const { data: placeReviewsData, error: placeReviewsError } = usePlaceReviews(
    placeData?.place?.properties ? placeId : null,
  );
  const pendingDeletions = usePendingDeletions(placeId);
  const ownReview = placeReviewsData?.placeReviews.ownReview;
  const showsRateBlock = useShowsRateBlock({
    placeId,
    hasReviews: Boolean(placeReviewsData),
    hasReviewsError: Boolean(placeReviewsError),
  });
  const holdsBlocksBelow = useHoldsBlocksBelow({
    placeId,
    hasPlace: Boolean(placeData?.place?.properties),
    showsRateBlock,
  });
  const displayedReviews = useMemo(() => {
    const own = placeReviewsData?.placeReviews.ownReview;
    const others = placeReviewsData?.placeReviews.othersSorted ?? [];
    if (isEditingReview && own) return others;
    return own ? [own, ...others] : others;
  }, [isEditingReview, placeReviewsData]);

  const handleEditReviewInline = useCallback((text: string) => {
    setEditInitialText(text || '');
    setIsEditingReview(true);
  }, []);

  const { rateBlockRef, focusBeans } = useFocusBeans(placeId);

  useEditOnArrival({
    isSettled: Boolean(placeReviewsData) || Boolean(placeReviewsError),
    ownReview,
    onEditReview: handleEditReviewInline,
    onEditRating: focusBeans,
  });

  const openOnMap = useCallback(() => {
    navigate(getMapPath({ placeId }));
  }, [navigate, placeId]);

  const openOnGoogleMaps = useCallback(() => {
    if (placeData?.place?.properties?.googleId) {
      window.open(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          placeData.place.properties.name || '',
        )}&query_place_id=${placeData.place.properties.googleId}`,
        '_blank',
        'noopener,noreferrer',
      );
    }
  }, [placeData?.place?.properties?.googleId, placeData?.place?.properties?.name]);

  // useEffect(() => {
  //   // temporary turn tour off
  //   return;

  //   if (isPlaceLoading || !placeData?.place?.properties) {
  //     return;
  //   }

  //   const TOUR_STORAGE_KEY = 'detailed-place-tour-completed';
  //   const hasSeenTour = localStorage.getItem(TOUR_STORAGE_KEY) === 'true';

  //   if (hasSeenTour) {
  //     return;
  //   }

  //   const driverObj = driver({
  //     showProgress: true,
  //     showButtons: ['next', 'previous', 'close'],
  //     steps: [
  //       {
  //         element: '#favorite-button',
  //         popover: {
  //           title: 'Add to favorites',
  //           description: 'Save places you love for quick access later',
  //         },
  //       },
  //       {
  //         element: '#rate-place',
  //         popover: { title: 'Rate this place', description: 'Share your experience and rate the coffee shop' },
  //       },
  //       {
  //         element: '#review-form',
  //         popover: {
  //           title: 'Write a review',
  //           description: 'Share your thoughts and help others discover great coffee',
  //         },
  //       },
  //       {
  //         element: '#google-maps',
  //         popover: { title: 'Open in Google Maps', description: 'Get directions or view in Google Maps' },
  //       },
  //     ],
  //     onPopoverRender: () => {
  //       localStorage.setItem(TOUR_STORAGE_KEY, 'true');
  //     },
  //     onCloseClick: (_element, _step, opts) => {
  //       localStorage.setItem(TOUR_STORAGE_KEY, 'true');
  //       opts.driver.destroy();
  //     },
  //     onNextClick: (_element, _step, opts) => {
  //       if (opts.driver.isLastStep()) {
  //         localStorage.setItem(TOUR_STORAGE_KEY, 'true');
  //         opts.driver.destroy();
  //       } else {
  //         opts.driver.moveNext();
  //       }
  //     },
  //   });

  //   driverObj.drive();

  //   return () => {
  //     driverObj.destroy();
  //   };
  // }, [isPlaceLoading, placeData?.place?.properties]);

  if (placeError && isMissingPlace(placeError)) return notFound;

  if (placeError) {
    return (
      <>
        <PendingPageHead />
        <ErrorPlace error={placeError} />
      </>
    );
  }

  if (isPlaceLoading || !placeData?.place?.properties) {
    return (
      <>
        <PendingPageHead />
        <NewDetailedPlaceCardSkeleton />
      </>
    );
  }

  const {
    averageRating,
    description,
    name,
    address,
    instagram,
    isFavorite,
    neighborhood,
    images,
    website,
    ratingCount,
    characteristicCounts: rawCharacteristicCounts,
    openingHours,
    phone,
    googleId,
    features,
    additionalInfo,
    businessStatus,
  } = placeData.place.properties;
  // Filled by `place` only; falls back to all-zero counts elsewhere (see PlaceProperties.characteristicCounts).
  const characteristicCounts = hidePendingMarks(
    rawCharacteristicCounts ?? ZERO_CHARACTERISTIC_COUNTS,
    pendingDeletions,
  );
  const { coordinates } = placeData.place.geometry;
  const currentHours = getCurrentHours({ businessStatus, openingHours });

  return (
    <div className={cls.page}>
      <PageHead
        tags={buildPlaceTags({
          ...placeData.place.properties,
          id: placeData.place.id,
          coordinates,
        })}
      />
      <header className={cls.top}>
        <div className={cls.placePhoto}>
          <ImageSlider key={placeId} placeId={placeId} images={images || []} placeName={name} />
        </div>

        <PlaceFacts
          placeId={placeId}
          name={name}
          businessStatus={businessStatus}
          averageRating={averageRating}
          ratingCount={ratingCount}
          openingHours={currentHours}
          address={address}
          neighborhood={neighborhood}
          description={description}
          characteristicCounts={characteristicCounts}
          actions={
            <PlaceActions
              placeId={placeId}
              destination={{ name, address, coordinates, googleId }}
              isFavorite={isFavorite}
              rating={ownReview?.userRating}
              onRate={focusBeans}
            />
          }
        />

        <div className={cls.rateBlock}>
          {showsRateBlock ? (
            <RateBlock
              ref={rateBlockRef}
              key={placeId}
              placeId={placeId}
              rating={ownReview?.userRating}
              characteristicCounts={characteristicCounts}
              hasReviewText={Boolean(ownReview?.text)}
              ownReviewId={ownReview?.id}
              ownReviewPhotoNumbers={ownReview?.photoNumbers}
              onAddReviewText={() => {
                document.querySelector<HTMLTextAreaElement>(REVIEW_TEXT_SELECTOR)?.focus();
              }}
            />
          ) : (
            <RateBlockPlaceholder />
          )}
        </div>
      </header>

      <div className={clsx(cls.layout, holdsBlocksBelow && cls.held)}>
        <PlaceInfo
          address={address}
          phone={phone}
          googleId={googleId}
          instagram={instagram}
          website={website}
          openingHours={currentHours}
          openOnMap={openOnMap}
          openOnGoogleMaps={openOnGoogleMaps}
          setShowReportInaccuracyModal={setShowReportInaccuracyModal}
        />

        <main className={cls.main}>
          <ReviewsBlock
            placeId={placeId}
            isEditingReview={isEditingReview}
            ownReview={ownReview}
            editInitialText={editInitialText}
            displayedReviews={displayedReviews ?? []}
            onSubmitted={() => {
              setIsEditingReview(false);
            }}
            onCancel={() => {
              setIsEditingReview(false);
            }}
            onEditReview={handleEditReviewInline}
          />
        </main>

        <aside className={cls.more}>
          <PlaceFeatures key={placeId} features={features} amenityNames={getAmenityNames(additionalInfo)} />
        </aside>
      </div>

      <div className={clsx(cls.nearby, holdsBlocksBelow && cls.held)}>
        <NearbyPlaces placeId={placeId} coordinates={coordinates} canLoad={showsRateBlock} />
        <MoreLikeThis
          collections={collections}
          isLoading={areCollectionsLoading}
          // The facts of a Place that closed for good lead there already.
          neighborhood={isPermanentlyClosed(businessStatus) ? null : neighborhood}
        />
      </div>

      <div className={cls.breadcrumbs}>
        <BackToMapLink className={cls.backBtn} aria-label="Back to map">
          <span>←</span>
          <span>Back to map</span>
        </BackToMapLink>
      </div>

      {showReportInaccuracyModal && placeId && (
        <Modal
          onClose={() => {
            setShowReportInaccuracyModal(false);
          }}
          closeOnEsc={true}
          widthOnDesktop={600}
        >
          <SendReportInaccuracyForm placeId={placeId} placeName={name} />
        </Modal>
      )}
    </div>
  );
};

export const DetailedPlace = memo(DetailedPlaceComponent);
