import { useRef } from 'react';
import { SOURCE_ID } from '../constants';
import { type PlacesMapProps } from '../types';

/** What the map library adds to its events about a source or one of its tiles; its types leave it out. */
interface SourceEvent {
  sourceId?: string;
  tile?: unknown;
}

const isStreetTile = ({ sourceId, tile }: SourceEvent) => tile !== undefined && sourceId !== SOURCE_ID;

/**
 * Handlers that tell a map that has loaded from one that hasn't. A few tiles of the streets may be missing, but not all
 * of them, nor the library, the style, the streets' source or the markers. The library itself counts failed tiles as
 * loaded.
 */
export const useLoadOutcome = ({ onLoad, onFail }: Pick<PlacesMapProps, 'onLoad' | 'onFail'>) => {
  const isStyleReadyRef = useRef(false);
  const hasStreetsRef = useRef(false);
  const hasMissingStreetsRef = useRef(false);

  return {
    onStyleData: () => {
      isStyleReadyRef.current = true;
    },
    onSourceData: (event: object) => {
      if (isStreetTile(event)) hasStreetsRef.current = true;
    },
    onLoad: () => {
      if (hasMissingStreetsRef.current && !hasStreetsRef.current) onFail();
      else onLoad();
    },
    onError: (event: object) => {
      const { sourceId }: SourceEvent = event;
      if (isStreetTile(event)) hasMissingStreetsRef.current = true;
      // An error without a source is the library's or the style's; after the style, only its icons'.
      else if (sourceId !== undefined || !isStyleReadyRef.current) onFail();
    },
  };
};
