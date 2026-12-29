import clsx from 'clsx';
import { throttle } from 'lodash';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lightbox, { type ZoomRef } from 'yet-another-react-lightbox';
import { Zoom, Thumbnails } from 'yet-another-react-lightbox/plugins';
import LeftArrowIcon from 'shared/assets/left-arrow-icon.svg?react';
import RightArrowIcon from 'shared/assets/right-arrow-icon.svg?react';
import { IMAGEKIT_CDN_URL } from 'shared/constants';
import { ImgWithLoader } from 'shared/ui/ImgWithLoader';
import cls from './ImageSlider.module.scss';
import 'yet-another-react-lightbox/plugins/thumbnails.css';

const PLACEHOLDER_URL = '/places-images/default-place-img.jpg';

interface ImageSliderProps {
  placeId: string;
  /** Empty also when the photo storage could not list them. */
  images: string[];
  placeName: string;
}

export const ImageSlider: React.FC<ImageSliderProps> = ({ placeId, images, placeName }) => {
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [openLightbox, setOpenLightbox] = useState(false);
  const [imgLightboxIndex, setImgLightboxIndex] = useState(0);
  const [isPlacePhotoMissing, setIsPlacePhotoMissing] = useState(false);
  const zoomRef = useRef<ZoomRef>(null);

  const hasList = images.length > 0;
  const placePhotos = hasList ? images : [`places-main-img/${placeId}/main.jpg`];
  // The list may still come with a refetch.
  const showsPlaceholder = !hasList && isPlacePhotoMissing;

  const updateScrollState = useCallback((scroller: Element) => {
    const { scrollLeft, scrollWidth, clientWidth } = scroller;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1); // -1 for rounding errors
  }, []);

  // Track scroll state for arrow visibility
  useEffect(() => {
    if (!images?.length) return;

    const scroller = document.querySelector(`.${cls.horizontalMediaScroller}`);
    if (!scroller) return;

    // Initial state
    updateScrollState(scroller);

    const handleScroll = throttle(() => {
      updateScrollState(scroller);
    }, 100);

    scroller.addEventListener('scroll', handleScroll);

    return () => {
      scroller.removeEventListener('scroll', handleScroll);
      handleScroll.cancel(); // Cancel any pending throttled calls
    };
  }, [images, updateScrollState]);

  return (
    <div className={cls.horizontalMediaScroller}>
      {placePhotos.map((image, index) => (
        <figure key={image} className={cls.scrollerItem}>
          <ImgWithLoader
            fetchPriority={hasList ? undefined : 'high'}
            loading={index === 0 ? 'eager' : 'lazy'}
            src={`${IMAGEKIT_CDN_URL}/${image}`}
            alt={`${placeName} image ${index + 1}`}
            className={clsx(cls.scrollerImage, showsPlaceholder && cls.placeholder)}
            errorFallbackUrl={PLACEHOLDER_URL}
            onError={() => {
              if (hasList) return;
              setIsPlacePhotoMissing(true);
              setOpenLightbox(false);
            }}
            onClick={
              showsPlaceholder
                ? undefined
                : () => {
                    setImgLightboxIndex(index);
                    setOpenLightbox(true);
                  }
            }
          />
        </figure>
      ))}

      {/* Navigation arrows */}
      {placePhotos.length > 1 && canScrollLeft && (
        <button
          className={cls.navArrowLeft}
          onClick={() => {
            const scroller = document.querySelector(`.${cls.horizontalMediaScroller}`);
            if (scroller) {
              scroller.scrollBy({ left: -scroller.clientWidth, behavior: 'smooth' });
            }
          }}
          aria-label="Previous image"
        >
          <LeftArrowIcon />
        </button>
      )}
      {placePhotos.length > 1 && canScrollRight && (
        <button
          className={cls.navArrowRight}
          onClick={() => {
            const scroller = document.querySelector(`.${cls.horizontalMediaScroller}`);
            if (scroller) {
              scroller.scrollBy({ left: scroller.clientWidth, behavior: 'smooth' });
            }
          }}
          aria-label="Next image"
        >
          <RightArrowIcon />
        </button>
      )}
      <Lightbox
        thumbnails={{ position: 'bottom', width: 80, height: 80, showToggle: true }}
        zoom={{ ref: zoomRef, maxZoomPixelRatio: 2, doubleClickMaxStops: 3 }}
        render={placePhotos.length > 1 ? undefined : { buttonPrev: () => null, buttonNext: () => null }}
        plugins={[Zoom, Thumbnails]}
        open={openLightbox}
        close={() => {
          setOpenLightbox(false);
        }}
        slides={placePhotos.map((url) => ({ src: `${IMAGEKIT_CDN_URL}/${url}` }))}
        index={imgLightboxIndex}
        on={{
          view: ({ index }) => {
            setImgLightboxIndex(index);
          },
        }}
      />
    </div>
  );
};
