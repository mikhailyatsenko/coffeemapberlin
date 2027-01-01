import { useShallow } from 'zustand/react/shallow';
import { usePendingDeletionsStore } from './usePendingDeletionsStore';

/** What of the person's Review of this Place must show as gone although the server still has it. */
export const usePendingDeletions = (placeId: string | null) =>
  usePendingDeletionsStore(useShallow((s) => s.deletions.filter((deletion) => deletion.placeId === placeId)));
