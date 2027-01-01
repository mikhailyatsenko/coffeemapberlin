import { Marker } from 'react-map-gl/maplibre';
import { type Coordinates } from 'shared/lib/distance';

/** Under the pointer it isn't there: the Places around it stay within reach. */
const STYLE = { pointerEvents: 'none' } as const;

/** Where the person is, in the library's own look. */
export const PersonDot = ({ position: [longitude, latitude] }: { position: Coordinates }) => (
  <Marker longitude={longitude} latitude={latitude} style={STYLE}>
    <div className="maplibregl-user-location-dot" />
  </Marker>
);
