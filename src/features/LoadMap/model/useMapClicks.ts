import { type GeoJSONSource } from 'maplibre-gl';
import { type LngLatLike, type MapLayerMouseEvent, type MapRef } from 'react-map-gl/maplibre';
import { clusterLayer } from './layers/layers';

interface MapClicksOptions {
  map: MapRef | null;
  onPlaceClick: (placeId: string) => void;
  /** On a cluster, which the map comes nearer to, or on nothing. */
  onClickElsewhere: () => void;
}

/** What a click on the map means, and the pointer over what can be clicked. */
export const useMapClicks = ({ map, onPlaceClick, onClickElsewhere }: MapClicksOptions) => {
  const openCluster = async ({ originalEvent }: MapLayerMouseEvent, clusterId: number, center: LngLatLike) => {
    const source: GeoJSONSource | undefined = map?.getSource('places');
    const zoom = await source?.getClusterExpansionZoom(clusterId);
    // The event marks the move as the person's.
    map?.easeTo({ center, zoom, duration: 500 }, { originalEvent });
  };

  const setCursor = (cursor: string) => {
    const canvas = map?.getCanvas();
    if (canvas) canvas.style.cursor = cursor;
  };

  return {
    onClick: (event: MapLayerMouseEvent) => {
      event.originalEvent.stopPropagation();
      const feature = event.features?.[0];
      if (!feature || feature.layer.id === clusterLayer.id) onClickElsewhere();
      if (feature?.geometry.type !== 'Point') return;

      const { id, cluster_id: clusterId } = feature.properties as { id: string; cluster_id?: number };
      if (feature.layer.id !== clusterLayer.id) {
        onPlaceClick(id);
      } else if (clusterId !== undefined) {
        openCluster(event, clusterId, feature.geometry.coordinates as [number, number]);
      }
    },
    onMouseEnter: () => {
      setCursor('pointer');
    },
    onMouseLeave: () => {
      setCursor('');
    },
  };
};
