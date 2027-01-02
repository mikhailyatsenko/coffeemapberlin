import { Link } from 'react-router-dom';
import { IMAGEKIT_CDN_URL } from 'shared/constants';
import { getPlacePath } from 'shared/lib/paths';
import { AddToFavButton } from 'shared/ui/AddToFavButton';
import { AmenityIcons } from 'shared/ui/AmenityIcons';
import { ImgWithLoader } from 'shared/ui/ImgWithLoader';
import { OpenStatus } from 'shared/ui/OpenStatus';
import { RatingSummary } from 'shared/ui/RatingSummary';
import { PlaceWhere } from '../components/PlaceWhere';
import { type NeighborhoodPlaceRowProps } from '../types';
import cls from './NeighborhoodPlaceRow.module.scss';

/** A dense Place row for a list: small photo, name, Average rating, Amenity icons, distance, street, Favorite and a contribution slot. */
export const NeighborhoodPlaceRow = ({ place, distance, onOpen, contribution }: NeighborhoodPlaceRowProps) => {
  const { properties } = place;
  const placePath = getPlacePath(properties.id);
  const imageSrc = properties.image
    ? `${IMAGEKIT_CDN_URL}/places-main-img/${properties.id}/main.jpg?tr=w-160,h-160`
    : '/places-images/default-place.jpg';

  return (
    // Only the name and the photo open the Place page, so taps on the beans and Favorite stay on the row.
    <article className={cls.row} aria-labelledby={`place-row-${properties.id}`}>
      <Link to={placePath} onClick={onOpen} className={cls.imageContainer} tabIndex={-1} aria-hidden="true">
        <ImgWithLoader
          loading="lazy"
          src={imageSrc}
          alt={properties.name}
          className={cls.image}
          errorFallbackUrl="/places-images/default-place.jpg"
        />
      </Link>
      <div className={cls.info}>
        <h3 id={`place-row-${properties.id}`} className={cls.title}>
          <Link to={placePath} onClick={onOpen} className={cls.titleLink}>
            {properties.name}
          </Link>
        </h3>
        <RatingSummary averageRating={properties.averageRating} ratingCount={properties.ratingCount} size="small" />
        <OpenStatus openingHours={properties.openingHours} />
        <AmenityIcons shortlistIds={properties.shortlistIds} />
        <PlaceWhere address={properties.address} distance={distance} />
      </div>
      {contribution && <div className={cls.contribution}>{contribution}</div>}
      <div className={cls.favorite}>
        <AddToFavButton
          theme="circle"
          placeName={properties.name}
          // Its own name is the same on every card.
          aria-describedby={`place-row-${properties.id}`}
          placeId={properties.id}
          isFavorite={properties.isFavorite}
        />
      </div>
    </article>
  );
};
