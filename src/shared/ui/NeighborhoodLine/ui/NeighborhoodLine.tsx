import { formatDistance } from 'shared/lib/distance';
import { BadgePill } from 'shared/ui/BadgePill';
import cls from './NeighborhoodLine.module.scss';

interface NeighborhoodLineProps {
  neighborhood?: string | null;
  /** To the Place, in metres; left out unless the nearest Places are asked for. */
  distance?: number;
  /** What the distance is from: the person, or the Place whose page this is. */
  distanceFrom?: 'person' | 'place';
}

/** Where a Place is, in one line of a card: its Neighborhood, which gives way, and how far that is. */
export const NeighborhoodLine = ({ neighborhood, distance, distanceFrom = 'person' }: NeighborhoodLineProps) => {
  if (!neighborhood && distance === undefined) return null;

  return (
    <div className={cls.line}>
      {neighborhood && <BadgePill text={neighborhood} color="green" size="small" className={cls.badge} />}
      {distance !== undefined && (
        <p className={cls.distance}>
          {formatDistance(distance)}
          <span className="sr-only">{distanceFrom === 'place' ? ' from here' : ' away'}</span>
        </p>
      )}
    </div>
  );
};
