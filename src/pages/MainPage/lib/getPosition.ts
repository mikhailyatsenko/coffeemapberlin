import { type Coordinates } from 'shared/lib/distance';

const TIMEOUT_MS = 10_000;

/** The codes of `GeolocationPositionError`. */
const FAILURES: Record<number, LocationFailure> = { 1: 'refused', 2: 'unavailable', 3: 'timeout' };

/** Why the person can't be shown what is near them. */
export type LocationFailure = 'refused' | 'unavailable' | 'timeout' | 'far';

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
