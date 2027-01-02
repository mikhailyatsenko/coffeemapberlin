export interface Destination {
  name: string;
  address: string;
  /** As GeoJSON has them: longitude first. */
  coordinates: number[];
  googleId?: string | null;
}

/** Google Maps with the walk to a Place: to the Place itself when Google knows it, else to its coordinates. */
export const getGoogleMapsUrl = ({ name, address, coordinates: [longitude, latitude], googleId }: Destination) => {
  const params = new URLSearchParams({ api: '1', travelmode: 'walking' });
  if (googleId) {
    // Google wants a destination in words beside the id, and falls back on it.
    params.set('destination', [name, address].filter(Boolean).join(', '));
    params.set('destination_place_id', googleId);
  } else {
    params.set('destination', `${latitude},${longitude}`);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
};

/** Apple Maps with the walk to the coordinates of a Place, under its name. */
export const getAppleMapsUrl = ({
  name,
  coordinates: [longitude, latitude],
}: Pick<Destination, 'name' | 'coordinates'>) =>
  `https://maps.apple.com/?${new URLSearchParams({ daddr: `${latitude},${longitude}`, q: name, dirflg: 'w' }).toString()}`;
