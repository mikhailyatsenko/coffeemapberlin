import { type GeoJSONSource } from 'maplibre-gl';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { Map as MapGL, Source, Layer, Popup, GeolocateControl, NavigationControl } from 'react-map-gl/maplibre';
import type { MapLayerMouseEvent, LngLatLike, MapGeoJSONFeature } from 'react-map-gl/maplibre';
import { TooltipCardOnMap } from 'entities/TooltipCardOnMap';
import { type GetPlacesQuery } from 'shared/generated/graphql';
import { useWidth } from 'shared/hooks';
import { DEFAULT_VIEW, MIN_ZOOM } from '../constants';
import { clusterLayer, clusterCountLayer, unclusteredPointLayer, namesLayer } from '../model/layers/layers';
import { useMapCamera } from '../model/useMapCamera';
import { type LoadMapProps } from '../types';

type MyMapFeature = Omit<MapGeoJSONFeature, 'geometry'> & GetPlacesQuery['places']['places'][number];
type PlaceProps = GetPlacesQuery['places']['places'][number]['properties'];

export const LoadMap = ({ placesGeo, initialView, placesKey, fitTo }: LoadMapProps) => {
  const { map, setMap, handleLoad, handleMove } = useMapCamera({ placesGeo, placesKey, fitTo });

  const [eventFeatureData, setEventFeatureData] = useState<MyMapFeature | null>(null);
  const [tooltipCurrentData, setTooltipCurrentData] = useState<
    GetPlacesQuery['places']['places'][number]['properties'] | null
  >(null);

  const screenWidth = useWidth();

  const interactiveLayerIds = useMemo(() => [unclusteredPointLayer.id!, clusterLayer.id!, namesLayer.id!], []);

  const sourceData = useMemo(() => placesGeo as GeoJSON.FeatureCollection<GeoJSON.Geometry>, [placesGeo]);

  const idToPropertiesMap = useMemo(() => {
    const propsById = new Map<PlaceProps['id'], PlaceProps>();
    for (const feature of placesGeo.features as Array<{ properties: PlaceProps }>) {
      if (feature?.properties?.id) {
        propsById.set(feature.properties.id, feature.properties);
      }
    }
    return propsById;
  }, [placesGeo.features]);

  const onClick = useCallback(
    async (event: MapLayerMouseEvent) => {
      event.originalEvent.stopPropagation();

      const featureFromEvent = event.features?.[0];

      if (!featureFromEvent) {
        setEventFeatureData(null);
        return;
      }

      switch (featureFromEvent?.layer?.id) {
        case 'clusters': {
          const clusterId: number | undefined = featureFromEvent.properties?.cluster_id;
          if (clusterId == null) {
            break;
          }

          const source: GeoJSONSource | undefined = map?.getSource('places');

          const zoom = await source?.getClusterExpansionZoom(clusterId);
          if (featureFromEvent.geometry.type === 'Point') {
            map?.easeTo(
              {
                center: featureFromEvent.geometry.coordinates as LngLatLike,
                zoom,
                duration: 500,
              },
              // Marks the move as the person's.
              { originalEvent: event.originalEvent },
            );
          }
          setEventFeatureData(null);
          break;
        }
        case 'unclustered-point':
          if (featureFromEvent.geometry.type === 'Point') {
            setEventFeatureData(featureFromEvent as unknown as MyMapFeature);
          }
          break;
        case 'place_title':
          if (featureFromEvent.geometry.type === 'Point') {
            setEventFeatureData(featureFromEvent as unknown as MyMapFeature);
          }
          break;
        default:
          break;
      }
    },
    [map],
  );

  useEffect(() => {
    if (eventFeatureData?.properties) {
      const currentData = idToPropertiesMap.get(eventFeatureData.properties.id) ?? null;
      if (currentData) {
        setTooltipCurrentData(currentData);
      }
    }
  }, [eventFeatureData, idToPropertiesMap]);

  const popupCoordinates =
    eventFeatureData?.geometry?.type === 'Point' ? (eventFeatureData.geometry.coordinates as [number, number]) : null;

  const handleMouseEnter = useCallback(() => {
    const canvas = map?.getCanvas();
    if (canvas) {
      canvas.style.cursor = 'pointer';
    }
  }, [map]);

  const handleMouseLeave = useCallback(() => {
    const canvas = map?.getCanvas();
    if (canvas) {
      canvas.style.cursor = '';
    }
  }, [map]);

  return (
    <>
      <MapGL
        reuseMaps
        initialViewState={initialView ?? DEFAULT_VIEW}
        // Every frame, not only the end of a move: a Place may be opened while the map still flies.
        onMove={handleMove}
        minZoom={MIN_ZOOM}
        maxZoom={18}
        mapStyle="map/style.json"
        interactiveLayerIds={interactiveLayerIds}
        onClick={onClick}
        onLoad={handleLoad}
        ref={setMap}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        attributionControl={{ compact: true }}
      >
        <Source id="places" type="geojson" data={sourceData} cluster={true} clusterMaxZoom={16} clusterRadius={50}>
          <Layer {...clusterLayer} />
          <Layer {...clusterCountLayer} />
          <Layer {...unclusteredPointLayer} />
          <Layer {...namesLayer} />
        </Source>
        {eventFeatureData && tooltipCurrentData && popupCoordinates && (
          <Popup
            closeButton={false}
            closeOnClick={false}
            anchor="top"
            longitude={Number(popupCoordinates[0])}
            latitude={Number(popupCoordinates[1])}
            onClose={() => {
              setEventFeatureData(null);
            }}
          >
            <TooltipCardOnMap properties={tooltipCurrentData} coordinates={popupCoordinates} />
          </Popup>
        )}
        {screenWidth >= 768 && <NavigationControl position="bottom-right" />}
        <GeolocateControl position={screenWidth >= 768 ? 'bottom-right' : 'top-left'} />
      </MapGL>
    </>
  );
};
