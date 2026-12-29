import { memo } from 'react';
import searchIcon from 'shared/assets/search-icon-alt.svg';
import cls from './EmptyFilterResults.module.scss';

interface EmptyFilterResultsProps {
  onResetFilters: () => void;
}

const EmptyFilterResultsComponent = ({ onResetFilters }: EmptyFilterResultsProps) => {
  return (
    <div className={cls.container}>
      <div className={cls.content}>
        <img className={cls.icon} src={searchIcon} alt="" />
        <h3 className={cls.title}>No places found</h3>
        <p className={cls.message}>
          No places match your current filters. Try adjusting your search criteria or reset the filters to see all
          places.
        </p>
        <button className={cls.resetButton} onClick={onResetFilters} type="button">
          Reset Filters
        </button>
      </div>
    </div>
  );
};

export const EmptyFilterResults = memo(EmptyFilterResultsComponent);
