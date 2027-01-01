import { type Destination, getAppleMapsUrl, getGoogleMapsUrl } from './getDirectionsUrl';

/** An iPad says it is a Mac. */
const isAppleDevice = () => /Macintosh|iPhone|iPad|iPod/.test(navigator.userAgent);

/** The services that lead to a Place, the device's own first. */
export const getMapServices = (destination: Destination) => {
  const google = { id: 'google', name: 'Google Maps', url: getGoogleMapsUrl(destination) };
  const apple = { id: 'apple', name: 'Apple Maps', url: getAppleMapsUrl(destination) };
  return isAppleDevice() ? [apple, google] : [google, apple];
};
