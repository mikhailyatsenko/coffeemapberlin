import clsx from 'clsx';
import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ShareButton } from 'features/Share';
import { type Characteristic, type CharacteristicCounts } from 'shared/generated/graphql';
import { useEachMinute } from 'shared/hooks/useEachMinute';
import { getTodayHours, type OpeningHours } from 'shared/lib/openingHours';
import { type BusinessStatusValue, getClosedMark, isPermanentlyClosed } from 'shared/lib/pageTags';
import { getNeighborhoodPath } from 'shared/lib/paths';
import { CharacteristicCountsIcon, characteristicsMap } from 'shared/ui/CharacteristicCountsIcon';
import { OpenStatus } from 'shared/ui/OpenStatus';
import { RatingSummary } from 'shared/ui/RatingSummary';
import pageCls from '../../../ui/DetailedPlace.module.scss';
import cls from './PlaceFacts.module.scss';

const CHARACTERISTICS = Array.from(characteristicsMap.keys()) as Characteristic[];

interface PlaceFactsProps {
  placeId: string;
  name: string;
  businessStatus?: BusinessStatusValue | null;
  averageRating?: number | null;
  ratingCount: number;
  /** Those the Place can be visited in: none for a closed one. */
  openingHours: OpeningHours;
  address: string;
  neighborhood?: string | null;
  description?: string | null;
  characteristicCounts: CharacteristicCounts;
  /** Stand under the address. */
  actions: ReactNode;
}

/** What matters most about a Place, in the order it matters. */
export const PlaceFacts = ({
  placeId,
  name,
  businessStatus,
  averageRating,
  ratingCount,
  openingHours,
  address,
  neighborhood,
  description,
  characteristicCounts,
  actions,
}: PlaceFactsProps) => {
  const closedMark = getClosedMark(businessStatus);
  const todayHours = useEachMinute((now) => getTodayHours(openingHours, now));

  return (
    <div className={clsx(pageCls.facts, cls.facts)}>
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
        <Link className={`${cls.link} ${cls.findAnother}`} to={getNeighborhoodPath(neighborhood)}>
          Find another place in {neighborhood}
        </Link>
      )}

      <RatingSummary averageRating={averageRating} ratingCount={ratingCount} />

      {openingHours.length > 0 && (
        <div className={cls.hours}>
          <OpenStatus openingHours={openingHours} className={cls.openStatus} />
          {todayHours && <p>Today: {todayHours}</p>}
        </div>
      )}

      <div className={cls.addressRow}>
        {(address || neighborhood) && (
          <p className={cls.address}>
            {address}
            {address && neighborhood && ' · '}
            {neighborhood && (
              <Link className={cls.link} to={getNeighborhoodPath(neighborhood)}>
                {neighborhood}
              </Link>
            )}
          </p>
        )}
        <ShareButton key={placeId} className={cls.share} title={name} page={{ kind: 'place', placeId }} />
      </div>

      {actions}

      {description && <p className={cls.description}>{description}</p>}

      <div className={cls.charCounts}>
        {CHARACTERISTICS.map((characteristic) => (
          <CharacteristicCountsIcon
            key={characteristic}
            characteristic={characteristic}
            characteristicData={characteristicCounts[characteristic]}
          />
        ))}
      </div>
    </div>
  );
};
