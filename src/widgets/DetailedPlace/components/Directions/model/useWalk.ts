import { useState } from 'react';
import { getPosition, LOCATION_MESSAGES } from 'shared/lib/geolocation';
import { useLocatedStore } from 'shared/stores/located';
import { getWalkText } from '../lib/getWalkText';
import { useFoundStore } from './foundStore';

/** The walk to a Place from where the person is, which the browser is asked for only by `locate`. */
export const useWalk = (coordinates: number[]) => {
  const nearMePosition = useLocatedStore((state) => state.located?.position);
  const foundPosition = useFoundStore((state) => state.position);
  const [isLocating, setIsLocating] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  // Near me's comes first: nobody is looked for here once it is known, so it is never the older one.
  const position = nearMePosition ?? foundPosition;

  const locate = async () => {
    if (isLocating) return;
    setFailure(null);
    setIsLocating(true);
    const found = await getPosition();
    setIsLocating(false);
    if (Array.isArray(found)) useFoundStore.setState({ position: found });
    else setFailure(LOCATION_MESSAGES[found]);
  };

  return {
    /** `null` until it is known where the person is. */
    walkText: position && getWalkText(position, coordinates),
    isLocating,
    failure,
    locate,
    forgetFailure: () => {
      setFailure(null);
    },
  };
};
