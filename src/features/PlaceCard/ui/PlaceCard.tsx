import clsx from 'clsx';
import { memo, useRef } from 'react';
import { generatePath, useNavigate } from 'react-router-dom';
// import { useToggleFavorite } from 'shared/api';
import instagram from 'shared/assets/instagram.svg';
// import roteToImage from 'shared/assets/route-to.svg';
import showPlacePointOnMap from 'shared/assets/show-on-map.svg';
import { IMAGEKIT_CDN_URL, RoutePaths } from 'shared/constants';
import { type GetPlacesQuery } from 'shared/generated/graphql';
import { showPlaceOnMap } from 'shared/stores/places';
import { AddToFavButton } from 'shared/ui/AddToFavButton';
import { AmenityIcons } from 'shared/ui/AmenityIcons';
import { ImgWithLoader } from 'shared/ui/ImgWithLoader';
import { NeighborhoodLine } from 'shared/ui/NeighborhoodLine';
import { OpenStatus } from 'shared/ui/OpenStatus';
import { RatingSummary } from 'shared/ui/RatingSummary';
import { useNameOverflow } from '../hooks/useNameOverflow';
import cls from './PlaceCard.module.scss';

interface PlaceCardProps {
  properties: GetPlacesQuery['places']['places'][number]['properties'];
  index: number;
  /** In metres, while the nearest Places come first. */
  distance?: number;
}

const PlaceCardComponent = ({ properties, index, distance }: PlaceCardProps) => {
  const nameRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const handleInstagramClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (properties.instagram) {
      window.open(properties.instagram, '_blank', 'noopener,noreferrer');
    }
  };

  // const handleDirectionsClick = (e: React.MouseEvent) => {
  //   e.stopPropagation();
  //   e.preventDefault();
  //   const url = `https://www.google.com/maps/place/?q=place_id:${properties.googleId}`;
  //   window.open(url, '_blank', 'noopener,noreferrer');
  // };

  const handleShowOnMapClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    showPlaceOnMap(properties.id);
  };

  const placePath = generatePath(`/${RoutePaths.placePage}`, { id: properties.id });

  const nameOverflow = useNameOverflow(nameRef, properties.name);
  const shouldNameScroll = nameOverflow > 0;

  return (
    <div
      onClick={() => {
        navigate({ pathname: placePath });
      }}
      className={`${cls.placeCard} `}
    >
      <div className={cls.image}>
        <ImgWithLoader
          fetchPriority={index < 1 ? 'high' : 'auto'}
          src={`${IMAGEKIT_CDN_URL}/places-main-img/${properties.id}/main.jpg?tr=if-ar_gt_1,w-320,if-else,h-320,if-end`}
          alt=""
          errorFallbackUrl="/places-images/default-place-img.jpg"
        />
        <AmenityIcons shortlistIds={properties.shortlistIds} className={cls.amenities} />
      </div>
      <div className={cls.content}>
        <div className={cls.cardHeader}>
          <div className={cls.name}>
            <h4
              ref={nameRef}
              style={
                shouldNameScroll ? { ['--scroll-distance' as unknown as string]: `${-nameOverflow}px` } : undefined
              }
              className={clsx({ [cls.marquee]: shouldNameScroll })}
            >
              {properties.name}
            </h4>
          </div>

          <div className={cls.iconsGroup}>
            <AddToFavButton
              theme="circle"
              placeName={properties.name}
              placeId={properties.id}
              isFavorite={properties.isFavorite}
            />
          </div>
        </div>
        <RatingSummary averageRating={properties.averageRating} ratingCount={properties.ratingCount} size="small" />
        {properties.description && <div className={cls.description}>{properties.description}</div>}
        <NeighborhoodLine neighborhood={properties.neighborhood} distance={distance} />
        <div className={cls.cardFooter}>
          <div className={cls.whenAndWhere}>
            <OpenStatus openingHours={properties.openingHours} />
            <div className={cls.address}>
              <p>{properties.address}</p>
            </div>
          </div>
          <div className={cls.iconsGroup}>
            {properties.instagram && (
              <button
                className={cls.iconWrapper}
                onClick={handleInstagramClick}
                title="Open the place's Instagram profile"
              >
                <img className={cls.icon} src={instagram} alt="" />
              </button>
            )}

            {/* <button onClick={handleDirectionsClick} title="Get directions on Google Maps" className={cls.iconWrapper}>
            <img className={cls.icon} src={roteToImage} alt="" />
          </button> */}

            <button onClick={handleShowOnMapClick} title="Show location on the map" className={cls.iconWrapper}>
              <img className={cls.icon} src={showPlacePointOnMap} alt="" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PlaceCard = memo(
  PlaceCardComponent,
  (prev, next) => prev.properties === next.properties && prev.distance === next.distance,
);
