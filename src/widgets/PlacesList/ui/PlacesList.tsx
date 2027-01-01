import { memo, Suspense } from 'react';
import { MAP_COVER } from 'shared/lib/mapCover';
// import { usePlacesStore } from 'shared/stores/places';
import { ContainerSizeManager } from '../components/ContainerSizeManager';
import { SEOPlacesList } from '../components/SEOPlacesList';
import { VirtualizedList } from '../components/VirtualizedList';
import { type PlacesListProps } from '../types';
import cls from './PlacesList.module.scss';

const PlacesListComponent = ({ places, placesKey, position }: PlacesListProps) => {
  // const filteredPlaces = usePlacesStore((state) => state.filteredPlaces);

  // if (filteredPlaces) {
  //   return null;
  // }

  return (
    // An empty list stays, at its size, to notice the change of Places, but must not catch clicks meant for what is
    // under it: the message that nothing is found, the map.
    <div className={cls.placesListWrapper} style={{ visibility: places.length ? undefined : 'hidden' }} {...MAP_COVER}>
      {/* Lazy loaded SEO content for search engines */}
      <Suspense fallback={null}>
        <SEOPlacesList places={places} />
      </Suspense>

      {/* Virtualized version for users */}
      <div className={cls.PlacesList}>
        <ContainerSizeManager>
          {(size) => <VirtualizedList places={places} placesKey={placesKey} position={position} containerSize={size} />}
        </ContainerSizeManager>
      </div>
    </div>
  );
};

export const PlacesList = memo(PlacesListComponent);
