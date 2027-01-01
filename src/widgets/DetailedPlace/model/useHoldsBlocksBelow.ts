import { useState } from 'react';
import { useHasProvenIdentity } from 'shared/hooks';
import { useAuthStore } from 'shared/stores/auth';

/**
 * Whether the blocks under the rate block wait for it. With a Rating it is higher than the place kept for it, and
 * would push them down. Only a person with a proven identity can have one, so nobody else waits, unless it isn't known
 * yet whether they are signed in. Decided once per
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
  const hasProvenIdentity = useHasProvenIdentity();
  const isAuthLoading = useAuthStore((s) => s.isAuthLoading);
  const [decision, setDecision] = useState<{ placeId: string; holds: boolean } | null>(null);
  if (hasPlace && decision?.placeId !== placeId) setDecision({ placeId, holds: hasProvenIdentity || isAuthLoading });
  return !showsRateBlock && decision?.placeId === placeId && decision.holds;
};
