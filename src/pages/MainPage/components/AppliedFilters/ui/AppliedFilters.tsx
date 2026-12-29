import { useRef } from 'react';
import { type AppliedValue, type Filters, NO_FILTERS } from 'shared/lib/mapAddress';
import { getPlacesCount } from 'shared/lib/placesCount';
import { ChipRow } from '../../ChipRow';
import cls from './AppliedFilters.module.scss';

interface AppliedFiltersProps {
  appliedValues: AppliedValue[];
  /** Left out while it isn't known yet. */
  placesCount?: number;
  onApply: (filters: Filters) => void;
  /** The same when the row goes away with its last value: the focus has to go elsewhere. */
  onLeave: (filters: Filters) => void;
}

/** The number of Places shown and the applied Filters, each a button that removes it. */
export const AppliedFilters = ({ appliedValues, placesCount, onApply, onLeave }: AppliedFiltersProps) => {
  const chipsRef = useRef(new Map<string, HTMLButtonElement>());

  const remove = (index: number) => {
    const { without } = appliedValues[index];
    const neighbour = appliedValues[index + 1] ?? appliedValues[index - 1];
    if (!neighbour) {
      onLeave(without);
      return;
    }
    onApply(without);
    chipsRef.current.get(neighbour.key)?.focus();
  };

  return (
    <ChipRow
      as="section"
      label="Applied filters"
      title={<p className={cls.count}>{placesCount === undefined ? 'Loading…' : getPlacesCount(placesCount)}</p>}
    >
      {appliedValues.map(({ key, label, name }, index) => (
        <li key={key}>
          <button
            ref={(button) => {
              if (button) chipsRef.current.set(key, button);
              else chipsRef.current.delete(key);
            }}
            type="button"
            aria-label={`Remove filter: ${name}`}
            onClick={() => {
              remove(index);
            }}
          >
            {label}
            <svg className={cls.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </li>
      ))}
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
    </ChipRow>
  );
};
