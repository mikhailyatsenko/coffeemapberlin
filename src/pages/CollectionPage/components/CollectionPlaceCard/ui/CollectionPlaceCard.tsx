import clsx from 'clsx';
import { Link } from 'react-router-dom';
import { IMAGEKIT_CDN_URL } from 'shared/constants';
import { shortAddress } from 'shared/lib/address';
import { getPlacePath } from 'shared/lib/paths';
import { useAuthStore } from 'shared/stores/auth';
import { AddToFavButton } from 'shared/ui/AddToFavButton';
import { ImgWithLoader } from 'shared/ui/ImgWithLoader';
import { RatingSummary } from 'shared/ui/RatingSummary';
import { type CollectionPlace } from '../../../types';
import { CLOSED_TODAY, getTodayHoursText } from '../lib/getTodayHoursText';
import cls from './CollectionPlaceCard.module.scss';

const DEFAULT_PHOTO = '/places-images/default-place-img.jpg';

interface CollectionPlaceCardProps {
  place: CollectionPlace;
  /** The Features to show when the Place has them, in this order. */
  featureIds: readonly string[];
  /** Called when the card opens the Place page. */
  onOpen: () => void;
}

/** A Place in a Collection's list. It leaves out what isn't known rather than saying so. */
export const CollectionPlaceCard = ({ place, featureIds, onOpen }: CollectionPlaceCardProps) => {
  const { id, name, description, address, image, averageRating, ratingCount, isFavorite, openingHours, features } =
    place.properties;
  // Until it is known who the visitor is, a User would see their Favorites as a Guest: not marked.
  const isVisitorKnown = useAuthStore((s) => !s.isAuthLoading);
  const path = getPlacePath(id);
  const titleId = `collection-place-${id}`;
  const todayHours = getTodayHoursText(openingHours, new Date());
  const shownFeatures = featureIds.flatMap((featureId) => features?.find((feature) => feature.id === featureId) ?? []);

  return (
    // The name's link covers the whole card; Favorite lies above it.
    <article className={cls.card} aria-labelledby={titleId}>
      <Link to={path} onClick={onOpen} className={cls.photo} tabIndex={-1} aria-hidden="true">
        <ImgWithLoader
          loading="lazy"
          src={image ? `${IMAGEKIT_CDN_URL}/places-main-img/${id}/main.jpg?tr=w-240,h-240` : DEFAULT_PHOTO}
          alt=""
          errorFallbackUrl={DEFAULT_PHOTO}
        />
      </Link>
      <div className={cls.info}>
        <h3 id={titleId} className={cls.name}>
          <Link to={path} onClick={onOpen}>
            {name}
          </Link>
        </h3>
        <RatingSummary averageRating={averageRating} ratingCount={ratingCount} size="small" />
        {todayHours && <p className={clsx(cls.hours, todayHours === CLOSED_TODAY && cls.closed)}>{todayHours}</p>}
        {address && <p className={cls.address}>{shortAddress(address)}</p>}
      </div>
      <div className={cls.favorite}>
        {isVisitorKnown && isFavorite !== undefined && (
          <AddToFavButton theme="circle" placeName={name} placeId={id} isFavorite={isFavorite} />
        )}
      </div>
      {(description || shownFeatures.length > 0) && (
        <div className={cls.more}>
          {description && <p className={cls.description}>{description}</p>}
          {shownFeatures.length > 0 && (
            <ul className={cls.features}>
              {shownFeatures.map((feature) => (
                <li key={feature.id}>{feature.label}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  );
};
