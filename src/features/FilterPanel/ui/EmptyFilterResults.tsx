import searchIcon from 'shared/assets/search-icon-alt.svg';
import { type AppliedValue, type Filters } from 'shared/lib/mapAddress';
import { getPlacesCount } from 'shared/lib/placesCount';
import { MapNote } from 'shared/ui/MapNote';
import { useRemovals } from '../api/useRemovals';
import cls from './EmptyFilterResults.module.scss';

const MAX_OFFERS = 3;

interface EmptyFilterResultsProps {
  appliedValues: AppliedValue[];
  /** While something else is shown instead; the counts asked for stay. */
  isHidden: boolean;
  onApply: (filters: Filters) => void;
  onReset: () => void;
}

/**
 * Says which Filters find nothing and offers to remove the one in the way. Shows only once it knows what to offer, so
 * that nothing in it moves; until then the row of applied Filters is the way out.
 */
export const EmptyFilterResults = ({ appliedValues, isHidden, onApply, onReset }: EmptyFilterResultsProps) => {
  const removals = useRemovals(appliedValues);
  if (isHidden || !removals) return null;

  const offers = removals
    .flatMap(({ value, total }) => (total ? [{ value, total }] : []))
    .sort((a, b) => b.total - a.total)
    .slice(0, MAX_OFFERS);
  const isNoneEnough = removals.every(({ total }) => total === 0);
  const names = [...new Set(appliedValues.map(({ name }) => name))].join(', ');

  return (
    <MapNote>
      <img className={cls.icon} src={searchIcon} alt="" />
      <p className={cls.message}>
        No places match: <b>{names}</b>
      </p>
      {isNoneEnough && <p className={cls.message}>Removing one filter isn’t enough. Reset them to see all places.</p>}
      {offers.length > 0 && (
        <ul className={cls.removals}>
          {offers.map(({ value, total }) => (
            <li key={value.key}>
              <button
                className={cls.removeButton}
                type="button"
                onClick={() => {
                  onApply(value.without);
                }}
              >
                <span className={cls.name}>Remove {value.name}</span>
                <span className={cls.total}>{getPlacesCount(total)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <button className={cls.resetButton} onClick={onReset} type="button">
        Reset Filters
      </button>
    </MapNote>
  );
};
