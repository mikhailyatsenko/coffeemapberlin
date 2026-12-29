import { useId, useState } from 'react';
import { RegularButton } from 'shared/ui/RegularButton';
import { getBounds } from '../../../lib/placesGeo';
import { type CollectionPlace } from '../../../types';
import { MapPanel } from '../../MapPanel';
import cls from './CollectionMap.module.scss';

interface CollectionMapProps {
  /** Undefined while they load. */
  places: CollectionPlace[] | undefined;
  /** Called when the map is opened, not when it is closed. */
  onOpen: () => void;
  /** Called when a marker opens the Place page. */
  onPlaceOpen: (placeId: string) => void;
}

/** "Show on map" and the map of these Places alone, which loads on the first press. */
export const CollectionMap = ({ places, onOpen, onPlaceOpen }: CollectionMapProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const mapId = useId();

  return (
    <div className={cls.wrapper}>
      <RegularButton
        disabled={!places}
        aria-expanded={isOpen}
        aria-controls={isOpen ? mapId : undefined}
        onClick={() => {
          if (!isOpen) onOpen();
          setIsOpen(!isOpen);
        }}
      >
        {isOpen ? 'Hide map' : 'Show on map'}
      </RegularButton>
      {isOpen && places && (
        <section id={mapId} aria-label="Map of the Places">
          {/* The key fits the map anew when the API's list goes beyond the one from the HTML. */}
          <MapPanel key={getBounds(places).join()} places={places} onPlaceOpen={onPlaceOpen} />
        </section>
      )}
    </div>
  );
};
