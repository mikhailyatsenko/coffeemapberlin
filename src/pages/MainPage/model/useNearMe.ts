import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { type Area } from 'shared/lib/area';
import { getPosition, type LocationFailure } from '../lib/getPosition';
import { checkIfFar } from './checkIfFar';
import { setLocated, useLocatedStore } from './locatedStore';

const MESSAGES: Record<LocationFailure, string> = {
  refused: 'We can’t see your location. You can allow it in your browser’s settings.',
  unavailable: 'Your location isn’t available right now. Please try again.',
  timeout: 'Finding your location took too long. Please try again.',
  far: 'You seem to be far from Berlin',
};

interface NearMeOptions {
  /** Whether the address asks for the nearest first. */
  isAsked: boolean;
  /** The area chosen on the map. */
  area: Area | null;
  /** Asks for the nearest first; gets the area that was chosen when the person pressed. */
  onFound: (pastArea: Area | null) => void;
  onTurnOff: () => void;
}

/**
 * Near me: on while the address asks for it and the person has been found. The browser is asked for the location only
 * after a press; an address alone uses it if that was allowed before.
 */
export const useNearMe = ({ isAsked, area, onFound, onTurnOff }: NearMeOptions) => {
  const located = useLocatedStore((state) => state.located);
  const near = isAsked ? located : null;
  const [isLocating, setIsLocating] = useState(false);
  /** The search for the person that goes on; leaving the page or `cancel` ends it. */
  const attemptRef = useRef<object | null>(null);

  // The address may have changed by the time the person is found.
  const onFoundRef = useRef(onFound);
  useLayoutEffect(() => {
    onFoundRef.current = onFound;
  });

  const findPerson = useCallback(async () => {
    if (attemptRef.current) return false;
    const attempt = {};
    attemptRef.current = attempt;
    setIsLocating(true);
    const found = await getPosition();
    const result = Array.isArray(found) && (await checkIfFar(found)) ? 'far' : found;
    if (attemptRef.current !== attempt) return false;
    attemptRef.current = null;
    setIsLocating(false);

    if (Array.isArray(result)) {
      setLocated(result);
      return true;
    }
    toast.error(MESSAGES[result], { id: 'location' });
    return false;
  }, []);

  const cancel = useCallback(() => {
    attemptRef.current = null;
    setIsLocating(false);
  }, []);
  useEffect(() => cancel, [cancel]);

  const isWaiting = isAsked && !located;
  useEffect(() => {
    if (!isWaiting) return;
    let isLeft = false;
    const findIfAllowed = async () => {
      // Missing in some browsers, and not every one knows this permission.
      const permission = await navigator.permissions?.query({ name: 'geolocation' }).catch(() => null);
      if (!isLeft && permission?.state === 'granted') await findPerson();
    };
    findIfAllowed();
    return () => {
      isLeft = true;
    };
  }, [isWaiting, findPerson]);

  /** Finds the person, anew if need be, and turns Near me on; whatever goes wrong leaves everything as it was. */
  const locate = async () => {
    if (await findPerson()) onFoundRef.current(area);
  };

  return {
    /** Where the person is, while the nearest to there come first. */
    near,
    isLocating,
    locate,
    /** Forgets the search for the person that goes on. */
    cancel,
    toggle: () => {
      if (near) onTurnOff();
      else locate();
    },
  };
};
