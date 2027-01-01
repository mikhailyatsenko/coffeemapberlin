import { useRef } from 'react';
import { type AppliedValue, type Filters, NO_FILTERS } from 'shared/lib/mapAddress';
import { getPlacesCount } from 'shared/lib/placesCount';
import { ChipList, ChipRow, ChipTitle } from '../../ChipRow';
import { CrossIcon } from '../../CrossIcon';
import { PopularRow } from '../../PopularRow';
import { QUICK_CHIPS } from '../constants';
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
  onApply: (filters: Filters) => void;
  /** The same when nothing in the row can keep the focus. */
  onLeave: (filters: Filters) => void;
}

/**
 * The Filters in one line over the map: the quick chips, each turned on and off with one press, and with something
 * applied the number of Places and the values without a quick chip, each a button that removes it.
 */
export const FilterRow = ({ filters, appliedValues, placesCount, hasPopular, onApply, onLeave }: FilterRowProps) => {
  const removersRef = useRef(new Map<string, HTMLButtonElement>());
  const isApplied = appliedValues.length > 0;
  const otherValues = appliedValues.filter(({ key }) => !QUICK_CHIPS.some((chip) => chip.key === key));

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

  return (
    <ChipRow
      label="Filters"
      contentKey={appliedValues.map(({ key }) => key).join('\n')}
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
        {QUICK_CHIPS.map(({ key, label, Icon, add }) => {
          const value = appliedValues.find((applied) => applied.key === key);
          return (
            <li key={key}>
              <button
                type="button"
                aria-pressed={Boolean(value)}
                onClick={() => {
                  onApply(value ? value.without : add(filters));
                }}
              >
                <Icon className={cls.icon} aria-hidden="true" />
                {label}
                {value && <CrossIcon />}
              </button>
            </li>
          );
        })}
        {isApplied && (
          <li>
            <button
              type="button"
              onClick={() => {
                onLeave(NO_FILTERS);
              }}
            >
              Clear all
            </button>
          </li>
        )}
      </ChipList>
      {hasPopular && <PopularRow />}
    </ChipRow>
  );
};
