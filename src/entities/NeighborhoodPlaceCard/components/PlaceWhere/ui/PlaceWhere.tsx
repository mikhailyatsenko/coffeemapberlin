import clsx from 'clsx';
import { shortAddress } from 'shared/lib/address';
import { NeighborhoodLine } from 'shared/ui/NeighborhoodLine';
import cls from './PlaceWhere.module.scss';

interface PlaceWhereProps {
  address?: string | null;
  /** From the Place whose page this is, in metres. */
  distance?: number;
  className?: string;
}

/** Where a Place is, in the last line of a card: how far, when that is known, and the street, which gives way. */
export const PlaceWhere = ({ address, distance, className }: PlaceWhereProps) => {
  if (!address && distance === undefined) return null;

  return (
    <div className={clsx(cls.where, className)}>
      <NeighborhoodLine distance={distance} distanceFrom="place" />
      {address && <p className={cls.address}>{shortAddress(address)}</p>}
    </div>
  );
};
