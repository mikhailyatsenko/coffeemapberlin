import { useCallback, useState } from 'react';
import { type Filters, getMapPath, NO_FILTERS } from 'shared/lib/mapAddress';

const toggle = (values: string[], value: string) =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value];

/** The Filters chosen in the panel. They start again from the applied ones when it opens or closes, or when those change. */
export const useFilterDraft = (applied: Filters, isOpen: boolean) => {
  const [draft, setDraft] = useState(applied);

  // The address tells the same Filters from others; the object is a new one on every render.
  const source = `${isOpen} ${getMapPath({ ...applied, searchQuery: '' })}`;
  const [lastSource, setLastSource] = useState(source);
  if (source !== lastSource) {
    setLastSource(source);
    setDraft(applied);
  }

  const setMinRating = useCallback((minRating: number) => {
    setDraft((current) => ({ ...current, minRating }));
  }, []);
  const toggleNeighborhood = useCallback((name: string) => {
    setDraft((current) => ({ ...current, neighborhood: toggle(current.neighborhood, name) }));
  }, []);
  const clearNeighborhoods = useCallback(() => {
    setDraft((current) => ({ ...current, neighborhood: [] }));
  }, []);
  const toggleFeature = useCallback((id: string) => {
    setDraft((current) => ({ ...current, selectedFeatureIds: toggle(current.selectedFeatureIds, id) }));
  }, []);
  const clearDraft = useCallback(() => {
    setDraft(NO_FILTERS);
  }, []);

  return { draft, setMinRating, toggleNeighborhood, clearNeighborhoods, toggleFeature, clearDraft };
};
