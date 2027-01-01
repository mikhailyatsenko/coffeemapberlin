import { useRef } from 'react';
import LocationIcon from 'shared/assets/location.svg?react';
import { type AppliedValue, type Filters } from 'shared/lib/mapAddress';
import { getPlacesCount } from 'shared/lib/placesCount';
import { ChipList, ChipRow, ChipTitle } from '../../ChipRow';
import { CrossIcon } from '../../CrossIcon';
import { PopularRow } from '../../PopularRow';
import { QuickChip } from '../../QuickChip';
import { OPEN_NOW, QUICK_FEATURE_FILTERS, QUICK_KEYS, type QuickFilter } from '../constants';
import cls from './FilterRow.module.scss';

interface FilterRowProps {
  /** The Filters that apply now. */
  filters: Filters;
  /** The same Filters value by value. */
  appliedValues: AppliedValue[];
  /** Left out while it isn't known yet. */
  placesCount?: number;
  /** Whether the popular Collections follow the chips. */
  hasPopular: boolean;
  /** Whether the nearest Places come first. */
  isNear: boolean;
  isLocating: boolean;
  onApply: (filters: Filters) => void;
  /** The same when nothing in the row can keep the focus. */
  onLeave: (filters: Filters) => void;
  onToggleNear: () => void;
  /** Near me too, unlike a change of the Filters. */
  onClearAll: () => void;
}

/**
 * The Filters and Near me in one line over the map: the quick chips, each turned on and off with one press, and with something
 * applied the number of Places and the values without a quick chip, each a button that removes it.
 */
export const FilterRow = ({
  filters,
  appliedValues,
  placesCount,
  hasPopular,
  isNear,
  isLocating,
  onApply,
  onLeave,
  onToggleNear,
  onClearAll,
}: FilterRowProps) => {
  const removersRef = useRef(new Map<string, HTMLButtonElement>());
  const isApplied = appliedValues.length > 0 || isNear;
  const otherValues = appliedValues.filter(({ key }) => !QUICK_KEYS.has(key));

  const remove = (index: number) => {
    const { without } = otherValues[index];
    const neighbour = otherValues[index + 1] ?? otherValues[index - 1];
    if (!neighbour) {
      onLeave(without);
      return;
    }
    onApply(without);
    removersRef.current.get(neighbour.key)?.focus();
  };

  const renderQuickFilter = ({ key, label, Icon, add }: QuickFilter) => {
    const value = appliedValues.find((applied) => applied.key === key);
    return (
      <li key={key}>
        <QuickChip
          label={label}
          Icon={Icon}
          isPressed={Boolean(value)}
          onClick={() => {
            onApply(value ? value.without : add(filters));
          }}
        />
      </li>
    );
  };

  return (
    <ChipRow
      label="Filters"
      contentKey={[...appliedValues.map(({ key }) => key), isNear && 'near'].filter(Boolean).join('\n')}
      labelsKey={appliedValues.map(({ label }) => label).join('\n')}
    >
      {isApplied && (
        <ChipTitle>
          <p className={cls.count}>{placesCount === undefined ? 'Loading…' : getPlacesCount(placesCount)}</p>
        </ChipTitle>
      )}
      <ChipList>
        {otherValues.map(({ key, label, name }, index) => (
          <li key={key}>
            <button
              ref={(button) => {
                if (button) removersRef.current.set(key, button);
                else removersRef.current.delete(key);
              }}
              type="button"
              aria-label={`Remove filter: ${name}`}
              onClick={() => {
                remove(index);
              }}
            >
              {label}
              <CrossIcon />
            </button>
          </li>
        ))}
        {renderQuickFilter(OPEN_NOW)}
        <li key="near">
          <QuickChip
            label={isLocating ? 'Locating…' : 'Near me'}
            Icon={LocationIcon}
            isPressed={isNear}
            isBusy={isLocating}
            onClick={onToggleNear}
          />
        </li>
        {QUICK_FEATURE_FILTERS.map(renderQuickFilter)}
        {isApplied && (
          <li>
            <button type="button" onClick={onClearAll}>
              Clear all
            </button>
          </li>
        )}
      </ChipList>
      {hasPopular && <PopularRow />}
    </ChipRow>
  );
};
