import { useState } from 'react';
import { useHasProvenIdentity } from 'shared/hooks';

/**
 * Whether the blocks under the rate block wait for it. With a Rating it is higher than the place kept for it, and
 * would push them down. Only a person with a proven identity can have one, so nobody else waits. Decided once per
 * Place, when its content comes: blocks that are already seen don't go away again.
 */
export const useHoldsBlocksBelow = ({
  placeId,
  hasPlace,
  showsRateBlock,
}: {
  placeId: string;
  hasPlace: boolean;
  showsRateBlock: boolean;
}) => {
  const canHaveRating = useHasProvenIdentity();
  const [decision, setDecision] = useState<{ placeId: string; holds: boolean } | null>(null);
  if (hasPlace && decision?.placeId !== placeId) setDecision({ placeId, holds: canHaveRating });
  return !showsRateBlock && decision?.placeId === placeId && decision.holds;
};
