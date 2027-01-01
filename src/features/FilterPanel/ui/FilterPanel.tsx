import { useEffect, memo, useCallback } from 'react';
import { useFeatureGroupsQuery } from 'shared/generated/graphql';
import { useWidth } from 'shared/hooks/useWidth';
import { type Filters, hasFilters } from 'shared/lib/mapAddress';
import { setFilterPanelOpen, useFiltersStore } from 'shared/stores/filters';
import { Spinner } from 'shared/ui/Loader';
import { PortalToBody } from 'shared/ui/Portals/PortalToBody';
import { useResultCount } from '../api/useResultCount';
import { FeaturesFilter } from '../components/FeaturesFilter';
import { FilterFooter } from '../components/FilterFooter';
import { FilterHeader } from '../components/FilterHeader';
import { NeighborhoodFilter } from '../components/NeighborhoodFilter';
import { OpenNowFilter } from '../components/OpenNowFilter';
import { RatingFilter } from '../components/RatingFilter';
import { getEmptyHint } from '../lib/getEmptyHint';
import { useFilterDraft } from '../model/useFilterDraft';
import cls from './FilterPanel.module.scss';

interface FilterPanelProps {
  /** What the panel opens with. */
  appliedFilters: Filters;
  /** Changes with the address only: a check that drops a value from `appliedFilters` must not undo what is chosen. */
  addressKey: string;
  onApplyFilters: (filters: Filters) => void;
  onResetFilters: () => void;
}

const FilterPanelComponent = ({ appliedFilters, addressKey, onApplyFilters, onResetFilters }: FilterPanelProps) => {
  const isOpen = useFiltersStore((state) => state.isFilterPanelOpen);
  const { draft, toggleOpenNow, setMinRating, toggleNeighborhood, clearNeighborhoods, toggleFeature, clearDraft } =
    useFilterDraft(appliedFilters, `${isOpen} ${addressKey}`);
  const width = useWidth();
  const isMobile = width <= 900;

  const resultCount = useResultCount(draft, isOpen);

  const { data: featuresData, loading: loadingFeatures } = useFeatureGroupsQuery({ skip: !isOpen });
  const featureGroups = featuresData?.featureGroups ?? [];

  const handleClose = useCallback(() => {
    setFilterPanelOpen(false);
  }, []);

  const handleReset = useCallback(() => {
    clearDraft();
    onResetFilters();
  }, [clearDraft, onResetFilters]);

  const handleApply = useCallback(() => {
    onApplyFilters(draft);
    handleClose();
  }, [onApplyFilters, draft, handleClose]);

  const handlePanelClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
  }, []);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const content = (
    <div className={cls.panel}>
      <FilterHeader onClose={handleClose} />

      <div className={cls.content}>
        <OpenNowFilter isOn={draft.openNow} onToggle={toggleOpenNow} />
        <RatingFilter minRating={draft.minRating} onChange={setMinRating} />
        {loadingFeatures ? (
          <div className={cls.featuresLoading} role="status" aria-label="Loading features">
            <Spinner />
          </div>
        ) : (
          <FeaturesFilter
            isMobile={isMobile}
            groups={featureGroups}
            selectedFeatureIds={draft.selectedFeatureIds}
            onToggle={toggleFeature}
          />
        )}
        <NeighborhoodFilter
          neighborhood={draft.neighborhood}
          onToggle={toggleNeighborhood}
          onClear={clearNeighborhoods}
        />
      </div>

      <FilterFooter
        canReset={hasFilters(draft) || hasFilters(appliedFilters)}
        resultCount={resultCount}
        emptyHint={getEmptyHint(draft)}
        onReset={handleReset}
        onApply={handleApply}
      />
    </div>
  );

  const panelClassName = isMobile ? cls.mobilePanel : cls.desktopPanel;

  return (
    <PortalToBody>
      <div className={cls.overlay} onClick={handleClose}>
        <div className={panelClassName} onClick={handlePanelClick}>
          {content}
        </div>
      </div>
    </PortalToBody>
  );
};

export const FilterPanel = memo(FilterPanelComponent);
