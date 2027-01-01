import { useState } from 'react';
import { Layer, Map as MapGL, type MapRef, NavigationControl, Popup, Source } from 'react-map-gl/maplibre';
import { TooltipCardOnMap } from 'entities/TooltipCardOnMap';
import { useWidth } from 'shared/hooks';
import { getDistance } from 'shared/lib/distance';
import { LocateButton } from '../components/LocateButton';
import { PersonDot } from '../components/PersonDot';
import { SearchAreaButton } from '../components/SearchAreaButton';
import { CARD_OFFSET, DEFAULT_VIEW, MIN_ZOOM } from '../constants';
import {
  clusterCountLayer,
  clusterLayer,
  getHighlightLayer,
  getNamesLayer,
  getTakenRoomLayer,
  NAMES_LAYER_ID,
  unclusteredPointLayer,
} from '../lib/layers';
import { useHandMoves } from '../model/useHandMoves';
import { useMapCamera } from '../model/useMapCamera';
import { useMapClicks } from '../model/useMapClicks';
import { useNameSides } from '../model/useNameSides';
import { useOpenCard } from '../model/useOpenCard';
import { useRoomImage } from '../model/useRoomImage';
import { useSearchArea } from '../model/useSearchArea';
import { type LoadMapProps } from '../types';

const INTERACTIVE_LAYER_IDS = [unclusteredPointLayer.id!, clusterLayer.id!, NAMES_LAYER_ID];

export const LoadMap = ({ initialView, isLocating, onLocate, areaPlaces, onSearchArea, ...target }: LoadMapProps) => {
  const { placesGeo, position } = target;
  const [map, setMap] = useState<MapRef | null>(null);
  const { openPlace, cardRef, open, close } = useOpenCard(map, placesGeo.features);
  const { holdView, handleMove } = useMapCamera({ ...target, map, openCard: open, closeCard: close });
  const { isByHand, handleWheel, forgetWheel } = useHandMoves();
  const clicks = useMapClicks({
    map,
    onPlaceClick: (placeId) => {
      const place = placesGeo.features.find(({ id }) => id === placeId);
      if (!place) return;
      holdView();
      open(place, 'nudge');
    },
    onClickElsewhere: close,
  });
  const { nameSides, updateNameSides } = useNameSides(map, placesGeo.features);
  const { buttonPosition, handleMoveEnd, searchArea } = useSearchArea({
    map,
    placesGeo,
    placesKey: target.placesKey,
    areaPlaces,
    onSearchArea,
    isCardOpen: openPlace !== null,
    cardRef,
  });
  useRoomImage(map);
  const isWide = useWidth() >= 768;
  const buttonCorner = isWide ? 'bottom-right' : 'top-left';

  return (
    <MapGL
      reuseMaps
      initialViewState={initialView ?? DEFAULT_VIEW}
      // Every frame, not only the end of a move: a Place may be opened while the map still flies.
      onMove={(event) => {
        handleMove(event, isByHand(event));
      }}
      onMoveEnd={(event) => {
        updateNameSides();
        handleMoveEnd(isByHand(event));
        forgetWheel();
      }}
      onWheel={handleWheel}
      onResize={updateNameSides}
      minZoom={MIN_ZOOM}
      maxZoom={18}
      mapStyle="map/style.json"
      interactiveLayerIds={INTERACTIVE_LAYER_IDS}
      ref={setMap}
      attributionControl={{ compact: true }}
      {...clicks}
    >
      <Source
        id="places"
        type="geojson"
        data={placesGeo as GeoJSON.FeatureCollection<GeoJSON.Geometry>}
        cluster={true}
        clusterMaxZoom={16}
        clusterRadius={50}
      >
        <Layer {...clusterLayer} />
        <Layer {...clusterCountLayer} />
        <Layer {...unclusteredPointLayer} />
        <Layer {...getNamesLayer(nameSides, openPlace?.id)} />
        <Layer {...getHighlightLayer(openPlace?.id)} />
        <Layer {...getTakenRoomLayer(openPlace?.id)} />
      </Source>
      {openPlace && (
        <Popup
          key={openPlace.id}
          closeButton={false}
          closeOnClick={false}
          // The library would scroll the map to a card that is still out of sight; see `useOpenCard`.
          focusAfterOpen={false}
          anchor="top"
          offset={CARD_OFFSET}
          // The card's own width counts, not the library's 240px.
          maxWidth="none"
          longitude={openPlace.geometry.coordinates[0]}
          latitude={openPlace.geometry.coordinates[1]}
        >
          <div ref={cardRef}>
            <TooltipCardOnMap
              properties={openPlace.properties}
              distance={position ? getDistance(position, openPlace.geometry.coordinates) : undefined}
            />
          </div>
        </Popup>
      )}
      {position && <PersonDot position={position} />}
      <SearchAreaButton position={buttonPosition} onClick={searchArea} />
      {isWide && <NavigationControl position="bottom-right" />}
      <LocateButton
        key={buttonCorner}
        corner={buttonCorner}
        isActive={position !== null}
        isLocating={isLocating}
        onLocate={onLocate}
      />
    </MapGL>
  );
};
