import { Link } from 'react-router-dom';
import { getMapPath } from 'shared/lib/mapAddress';
import { formatNeighborhoodNumbers } from '../lib/formatNeighborhoodNumbers';
import { type NeighborhoodNumbers } from '../types';
import cls from './NeighborhoodHeader.module.scss';

interface NeighborhoodSummaryProps {
  /** The Neighborhood's name as the map's Filters know it. */
  neighborhood: string;
  numbers: NeighborhoodNumbers;
  /** Called on "Open on the map", before the map opens. */
  onMapOpen: () => void;
}

/** The Neighborhood's numbers and a link to all its Places on the map. */
export const NeighborhoodSummary = ({ neighborhood, numbers, onMapOpen }: NeighborhoodSummaryProps) => (
  <div className={cls.summary}>
    <p className={cls.numbers}>{formatNeighborhoodNumbers(numbers)}</p>
    <Link to={getMapPath({ neighborhood: [neighborhood] })} className={cls.mapLink} onClick={onMapOpen}>
      Open on the map
    </Link>
  </div>
);
