import { Skeleton } from 'shared/ui/Skeleton';
import cls from './ReviewActivityCard.module.scss';

/** The card's shape while the Reviews load. */
export const ReviewActivityCardSkeleton = () => (
  <div className={cls.card}>
    <Skeleton className={cls.photo} />
    <div className={cls.info}>
      <Skeleton className={cls.nameSkeleton} />
      <Skeleton className={cls.lineSkeleton} />
      <Skeleton className={cls.lineSkeleton} />
    </div>
    <div className={cls.actions}>
      <Skeleton className={cls.actionSkeleton} />
      <Skeleton className={cls.actionSkeleton} />
    </div>
  </div>
);
