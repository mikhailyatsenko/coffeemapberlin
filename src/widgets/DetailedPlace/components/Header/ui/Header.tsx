import clsx from 'clsx';
import React from 'react';
import { Link } from 'react-router-dom';
import { type Characteristic, type CharacteristicCounts } from 'shared/generated/graphql';
import { type BusinessStatusValue, getClosedMark, isPermanentlyClosed } from 'shared/lib/pageTags';
import { getNeighborhoodPath } from 'shared/lib/paths';
import { BadgePill } from 'shared/ui/BadgePill';
import { CharacteristicCountsIcon } from 'shared/ui/CharacteristicCountsIcon';
import cls from '../../../ui/DetailedPlace.module.scss';
import { AverageRating } from '../../AverageRating';
import { ImageSlider } from '../../ImageSlider';

interface HeaderProps {
  placeId: string;
  name: string;
  businessStatus?: BusinessStatusValue | null;
  description?: string | null;
  neighborhood?: string | null;
  images: string[];
  ratingCount: number;
  averageRating?: number | null;
  characteristicCounts: CharacteristicCounts;
  characteristicKeys: Characteristic[];
  headerActions: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({
  placeId,
  name,
  businessStatus,
  description,
  neighborhood,
  images,
  ratingCount,
  averageRating,
  characteristicCounts,
  characteristicKeys,
  headerActions,
}) => {
  const closedMark = getClosedMark(businessStatus);

  return (
    <header className={cls.header}>
      <div className={clsx(cls.briefInfo, cls.block)}>
        <AverageRating ratingCount={ratingCount} averageRating={averageRating} />

        <h1 className={cls.title}>
          {name}
          {closedMark && (
            <>
              {' '}
              <small className={cls.closedMark}>{closedMark}</small>
            </>
          )}
        </h1>
        {isPermanentlyClosed(businessStatus) && neighborhood && (
          <Link className={cls.neighborhoodLink} to={getNeighborhoodPath(neighborhood)}>
            Find another place in {neighborhood}
          </Link>
        )}
        <div className={cls.charCounts}>
          {characteristicKeys.map((charKey) => (
            <CharacteristicCountsIcon
              key={charKey}
              characteristic={charKey}
              characteristicData={characteristicCounts[charKey]}
            />
          ))}
        </div>

        {description && <div className={cls.description}>{description}</div>}
        <div className={cls.headerActions}>{headerActions}</div>
      </div>
      <div className={cls.headerImg}>
        {neighborhood ? (
          <BadgePill text={neighborhood} color="green" size="small" className={cls.neighborhood} />
        ) : null}

        <ImageSlider key={placeId} placeId={placeId} images={images || []} placeName={name} />
      </div>
    </header>
  );
};
