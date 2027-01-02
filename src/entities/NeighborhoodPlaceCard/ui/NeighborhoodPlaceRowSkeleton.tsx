import { Skeleton } from 'shared/ui/Skeleton';
import cls from './NeighborhoodPlaceRow.module.scss';

/** The shape of a dense row while its Place loads; hide it from screen readers with its list. */
export const NeighborhoodPlaceRowSkeleton = () => (
  <div className={cls.row}>
    <Skeleton className={cls.imageContainer} />
    <div className={cls.info}>
      <Skeleton className={cls.titleSkeleton} />
      <Skeleton className={cls.ratingSkeleton} />
      <Skeleton className={cls.statusSkeleton} />
      <Skeleton className={cls.iconsSkeleton} />
      <Skeleton className={cls.whereSkeleton} />
    </div>
    <div className={cls.favorite}>
      <Skeleton className={cls.favoriteSkeleton} />
    </div>
  </div>
);
