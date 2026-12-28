import { memo, useId } from 'react';
import { type FeatureGroupsQuery } from 'shared/generated/graphql';
import { toggleFeature } from 'shared/stores/filters';
import { BadgePill } from 'shared/ui/BadgePill';
import cls from './FeaturesFilter.module.scss';

interface FeaturesFilterProps {
  isMobile: boolean;
  /** In display order. */
  groups: FeatureGroupsQuery['featureGroups'];
  selectedFeatureIds: string[];
}

const FeaturesFilterComponent = ({ isMobile, groups, selectedFeatureIds }: FeaturesFilterProps) => {
  const titleIdPrefix = useId();

  if (groups.length === 0) return null;

  return (
    <div className={cls.filterSection}>
      <h3 className={cls.sectionTitle}>Features (meets all selected)</h3>

      {groups.map((group) => {
        const titleId = `${titleIdPrefix}-${group.id}`;
        return (
          <div key={group.id} className={cls.group} role="group" aria-labelledby={titleId}>
            <h4 id={titleId} className={cls.groupTitle}>
              {group.label}
            </h4>
            <div className={cls.features}>
              {group.features.map(({ id, label }) => {
                const isSelected = selectedFeatureIds.includes(id);
                return (
                  <button
                    key={id}
                    className={cls.featureButton}
                    onClick={() => {
                      toggleFeature(id);
                    }}
                    type="button"
                    aria-pressed={isSelected}
                  >
                    <BadgePill
                      hover={isMobile ? undefined : 'orange'}
                      text={label}
                      color={isSelected ? 'orange' : 'gray'}
                      size="medium"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const FeaturesFilter = memo(FeaturesFilterComponent);
