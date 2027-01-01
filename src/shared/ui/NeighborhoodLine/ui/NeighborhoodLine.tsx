import { formatDistance } from 'shared/lib/distance';
import { BadgePill } from 'shared/ui/BadgePill';
import cls from './NeighborhoodLine.module.scss';

interface NeighborhoodLineProps {
  neighborhood?: string | null;
  /** From the person to the Place, in metres; left out unless the nearest Places are asked for. */
  distance?: number;
}

/** Where a Place is, in one line of a card: its Neighborhood, which gives way, and how far that is. */
export const NeighborhoodLine = ({ neighborhood, distance }: NeighborhoodLineProps) => {
  if (!neighborhood && distance === undefined) return null;

  return (
    <div className={cls.line}>
      {neighborhood && <BadgePill text={neighborhood} color="green" size="small" className={cls.badge} />}
      {distance !== undefined && (
        <p className={cls.distance}>
          {formatDistance(distance)}
          <span className="sr-only"> away</span>
        </p>
      )}
    </div>
  );
};
