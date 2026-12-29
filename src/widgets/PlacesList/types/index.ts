import { type Place } from 'shared/stores/places';

export interface PlacesListProps {
  places: Place[];
  /**
   * Names the choice the Places are the result of. Another id starts the list at its top, the same one keeps or
   * restores its position. `null` while the Places load, and for Places whose position isn't kept.
   */
  placesKey: string | null;
}

export interface ContainerSizeManagerProps {
  children: (containerSize: { width: number; height: number }) => React.ReactNode;
}

export interface VirtualizedListProps extends PlacesListProps {
  containerSize: {
    width: number;
    height: number;
  };
}

export interface VirtualizedItemProps {
  index: number;
  style: React.CSSProperties;
  place: Place;
  isMobile: boolean;
  onHeightChange?: (placeId: string, index: number, height: number) => void;
}
