import { useCallback, useRef } from 'react';
import { type RateBlockHandle } from 'features/RateNow';

/**
 * The way to the beans of a Place's rate block. The block may not be there yet, as it waits for the Place's Reviews:
 * then the person gets there as soon as it shows.
 */
export const useFocusBeans = (placeId: string) => {
  const blockRef = useRef<RateBlockHandle | null>(null);
  /** The Place whose block was asked for before it showed. */
  const awaitedPlaceRef = useRef<string | null>(null);

  const rateBlockRef = useCallback(
    (block: RateBlockHandle | null) => {
      blockRef.current = block;
      if (!block) return;
      const isAwaited = awaitedPlaceRef.current === placeId;
      awaitedPlaceRef.current = null;
      if (isAwaited) block.focusBeans();
    },
    [placeId],
  );

  const focusBeans = useCallback(() => {
    if (blockRef.current) blockRef.current.focusBeans();
    else awaitedPlaceRef.current = placeId;
  }, [placeId]);

  return { rateBlockRef, focusBeans };
};
