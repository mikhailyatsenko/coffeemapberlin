import { type ApolloClient } from '@apollo/client';
import { type ReviewDeletion } from 'shared/lib/reviewCache';

export interface PendingDeletion extends ReviewDeletion {
  id: number;
  /** The one that will send it: outlives the page where it was asked for. */
  client: ApolloClient<object>;
  placeId: string;
  /**
   * `waiting`: can be undone, nothing is sent yet; at most one. `sending`: on its way to the server. `replaced`: never
   * sent, as a new Rating is being saved instead. In all three the page shows the Review, or its Rating, as gone.
   */
  status: 'waiting' | 'sending' | 'replaced';
  /** Called just before Undo brings everything back, to take the focus from the toast. */
  onUndo?: () => void;
}

export interface PendingDeletionsState {
  deletions: PendingDeletion[];
}
