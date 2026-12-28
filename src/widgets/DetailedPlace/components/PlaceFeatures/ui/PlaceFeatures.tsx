import { useState } from 'react';
import { type Feature } from 'shared/generated/graphql';
import { BadgePill } from 'shared/ui/BadgePill';
import blockCls from '../../../ui/DetailedPlace.module.scss';
import cls from './PlaceFeatures.module.scss';

interface PlaceFeaturesProps {
  /** In catalogue order. */
  features?: Array<Pick<Feature, 'id' | 'label'>> | null;
  /** In Google's own spelling and order. */
  amenityNames: string[];
}

export const PlaceFeatures = ({ features, amenityNames }: PlaceFeaturesProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const hasFeatures = Boolean(features?.length);
  const hasAmenities = amenityNames.length > 0;

  if (!hasFeatures && !hasAmenities) return null;

  return (
    <div className={blockCls.block}>
      <h3 className={blockCls.blockTitle}>Features</h3>
      {hasFeatures && (
        <ul className={cls.pills} aria-label="Features">
          {features?.map(({ id, label }) => (
            <li key={id}>
              <BadgePill text={label} color="purple" size="small" />
            </li>
          ))}
        </ul>
      )}
      {hasFeatures && hasAmenities && (
        <button
          className={cls.toggle}
          onClick={() => {
            setIsExpanded(!isExpanded);
          }}
          type="button"
          aria-expanded={isExpanded}
        >
          {isExpanded ? 'Show fewer details' : 'Show all details'}
        </button>
      )}
      {hasAmenities && (isExpanded || !hasFeatures) && (
        <ul className={cls.pills} aria-label="All details">
          {amenityNames.map((name, index) => (
            // Google can list one name in two categories, so the name alone is not a unique key.
            <li key={index}>
              <BadgePill text={name} color="gray" size="small" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
