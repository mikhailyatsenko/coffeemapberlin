import { useCallback, useState } from 'react';
import { type Filters, NO_FILTERS } from 'shared/lib/mapAddress';

const toggle = (values: string[], value: string) =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value];

/** The Filters chosen in the panel: the applied ones until something is chosen, and again whenever `resetKey` changes. */
export const useFilterDraft = (applied: Filters, resetKey: string) => {
  const [chosen, setChosen] = useState<Filters | null>(null);
  const [lastResetKey, setLastResetKey] = useState(resetKey);
  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    setChosen(null);
  }

  const change = useCallback(
    (getChange: (current: Filters) => Partial<Filters>) => {
      setChosen((current) => {
        const draft = current ?? applied;
        return { ...draft, ...getChange(draft) };
      });
    },
    [applied],
  );

  return {
    draft: chosen ?? applied,
    toggleOpenNow: () => {
      change(({ openNow }) => ({ openNow: !openNow }));
    },
    setMinRating: (minRating: number) => {
      change(() => ({ minRating }));
    },
    toggleNeighborhood: (name: string) => {
      change(({ neighborhood }) => ({ neighborhood: toggle(neighborhood, name) }));
    },
    clearNeighborhoods: () => {
      change(() => ({ neighborhood: [] }));
    },
    toggleFeature: (id: string) => {
      change(({ selectedFeatureIds }) => ({ selectedFeatureIds: toggle(selectedFeatureIds, id) }));
    },
    clearDraft: () => {
      change(() => NO_FILTERS);
    },
  };
};
