import clsx from 'clsx';
import { memo } from 'react';
import { type ResultCount } from '../../../types/resultCount';
import cls from './FilterFooter.module.scss';

interface FilterFooterProps {
  canReset: boolean;
  resultCount: ResultCount;
  /** Whether only Places open now are counted. */
  isOpenNow: boolean;
  onReset: () => void;
  onApply: () => void;
}

const ResultCountText = ({ resultCount, isOpenNow }: Pick<FilterFooterProps, 'resultCount' | 'isOpenNow'>) => {
  if (resultCount.status === 'counting') return 'Counting places…';
  if (resultCount.status === 'unavailable') return null;
  if (resultCount.total === 0) {
    return (
      <>
        No places match these filters
        <span className={cls.hint}>
          {isOpenNow ? 'Try turning off “Open now” or another filter' : 'Try removing a feature or lowering the rating'}
        </span>
      </>
    );
  }
  return resultCount.total === 1 ? '1 place matches' : `${resultCount.total} places match`;
};

const FilterFooterComponent = ({ canReset, resultCount, isOpenNow, onReset, onApply }: FilterFooterProps) => {
  const isUpdating = resultCount.status === 'ready' && resultCount.isUpdating;

  return (
    <div className={cls.footer}>
      <p className={clsx(cls.resultCount, isUpdating && cls.updating)} role="status" aria-busy={isUpdating}>
        <ResultCountText resultCount={resultCount} isOpenNow={isOpenNow} />
      </p>
      <div className={cls.actions}>
        <button className={cls.resetButton} disabled={!canReset} onClick={onReset} type="button">
          Reset
        </button>
        <button className={cls.applyButton} onClick={onApply} type="button">
          Apply Filters
        </button>
      </div>
    </div>
  );
};

export const FilterFooter = memo(FilterFooterComponent);
