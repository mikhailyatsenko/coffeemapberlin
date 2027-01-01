import { type Coordinates } from 'shared/lib/distance';

const TIMEOUT_MS = 10_000;

/** The codes of `GeolocationPositionError`. */
const FAILURES: Record<number, LocationFailure> = { 1: 'refused', 2: 'unavailable', 3: 'timeout' };

/** Why it isn't known where the person is. */
export type LocationFailure = 'refused' | 'unavailable' | 'timeout';

/** What to tell them then. */
export const LOCATION_MESSAGES: Record<LocationFailure, string> = {
  refused: 'We can’t see your location. You can allow it in your browser’s settings.',
  unavailable: 'Your location isn’t available right now. Please try again.',
  timeout: 'Finding your location took too long. Please try again.',
};

/** Where the person is now; the browser asks them first unless they have allowed it. */
export const getPosition = async () =>
  await new Promise<Coordinates | LocationFailure>((resolve) => {
    // Missing in some browsers and on an unsafe connection, whatever the types say.
    const geolocation = navigator.geolocation as Geolocation | undefined;
    if (!geolocation) {
      resolve('unavailable');
      return;
    }
    geolocation.getCurrentPosition(
      ({ coords }) => {
        resolve([coords.longitude, coords.latitude]);
      },
      ({ code }) => {
        resolve(FAILURES[code] ?? 'unavailable');
      },
      { timeout: TIMEOUT_MS },
    );
  });
