import { useState } from 'react';
import { GeolocateControl, Layer, Map as MapGL, NavigationControl, Popup, Source } from 'react-map-gl/maplibre';
import { Link } from 'react-router-dom';
import { getPlacePath } from 'shared/lib/paths';
import { getBounds, getNearest, toMarkers } from '../../../lib/placesGeo';
import { dotLayer, nameLayer, SOURCE_ID, touchLayer } from '../constants';
import { useLoadOutcome } from '../model/useLoadOutcome';
import { type PlacesMapProps } from '../types';
import cls from './PlacesMap.module.scss';

/**
 * A map of its own rather than the main one (features/LoadMap), which takes its position from the main page's store and
 * always opens on the whole of Berlin.
 */
export const PlacesMap = ({ places, onPlaceOpen, onLoad, onFail }: PlacesMapProps) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const loadEvents = useLoadOutcome({ onLoad, onFail });
  const selected = places.find(({ id }) => id === selectedId);

  return (
    <MapGL
      initialViewState={{ bounds: getBounds(places), fitBoundsOptions: { padding: 40, maxZoom: 16 } }}
      minZoom={9}
      maxZoom={18}
      mapStyle="/map/style.json"
      cooperativeGestures // one finger or the wheel scrolls the page, not the map
      interactiveLayerIds={['collection-touch']}
      onClick={(event) => {
        const reachedIds = event.features?.map(({ properties }) => properties.id as string) ?? [];
        const reached = places.filter(({ id }) => reachedIds.includes(id));
        setSelectedId(getNearest(reached, event.lngLat)?.id ?? null);
      }}
      {...loadEvents}
      attributionControl={{ compact: true }}
    >
      <Source id={SOURCE_ID} type="geojson" data={toMarkers(places)}>
        <Layer {...touchLayer} />
        <Layer {...dotLayer} />
        <Layer {...nameLayer} />
      </Source>
      {selected && (
        <Popup
          key={selected.id}
          longitude={selected.geometry.coordinates[0]}
          latitude={selected.geometry.coordinates[1]}
          closeButton={false}
          closeOnClick={false}
          offset={12}
        >
          <Link
            to={getPlacePath(selected.id)}
            className={cls.place}
            onClick={() => {
              onPlaceOpen(selected.id);
            }}
          >
            {selected.properties.name}
          </Link>
        </Popup>
      )}
      <NavigationControl position="bottom-right" showCompass={false} />
      <GeolocateControl position="bottom-right" />
    </MapGL>
  );
};
