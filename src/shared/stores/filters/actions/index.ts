import { useFiltersStore } from '../hooks';

export const setFilterPanelOpen = (isOpen: boolean) => {
  useFiltersStore.setState({ isFilterPanelOpen: isOpen });
};
