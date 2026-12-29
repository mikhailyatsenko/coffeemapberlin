import { type ComponentType, useEffect, useState } from 'react';
import { type PlacesMapProps } from '../../PlacesMap';

/** The map with its library, loaded on mount: after a failure, opening the map again tries again. */
export const usePlacesMap = () => {
  const [PlacesMap, setPlacesMap] = useState<ComponentType<PlacesMapProps>>();
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    let isMounted = true;
    import('../../PlacesMap').then(
      (module) => {
        if (isMounted) setPlacesMap(() => module.PlacesMap);
      },
      () => {
        if (isMounted) setStatus('failed');
      },
    );
    return () => {
      isMounted = false;
    };
  }, []);

  return {
    /** Undefined until its code has loaded. */
    PlacesMap,
    status,
    onLoad: () => {
      setStatus('ready');
    },
    onFail: () => {
      // Once drawn, the map stays: a part that fails later, such as a tile, is not worth closing it.
      setStatus((current) => (current === 'ready' ? current : 'failed'));
    },
  };
};
