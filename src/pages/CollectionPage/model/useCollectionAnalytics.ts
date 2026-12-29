import { useEffect, useRef } from 'react';
import { trackEvent } from 'shared/lib/analytics';
import { type Collection } from 'shared/lib/collections';
import { useAuthStore } from 'shared/stores/auth';
import { type CollectionSection } from '../types';
import { useVisitSource } from './useVisitSource';

/**
 * Sends `collection_view` once, when the number of Places is final, and gives the page callbacks for
 * `collection_map_open`, `collection_card_click` and `collection_nav_click`. A click ahead of the final number sends the view first, with the
 * number shown, if any. One Collection per mount.
 */
export const useCollectionAnalytics = (
  { ortsteil, theme }: Collection,
  count: number | undefined,
  isCountFinal: boolean,
) => {
  const actor = useAuthStore((s) => (s.user ? 'user' : 'guest'));
  const source = useVisitSource();
  const isViewTrackedRef = useRef(false);
  const collectionParams = { ortsteil: ortsteil.slug, theme: theme.slug, actor };

  const trackView = () => {
    if (count === undefined || isViewTrackedRef.current) return;
    isViewTrackedRef.current = true;
    trackEvent('collection_view', { ...collectionParams, count, source });
  };

  useEffect(() => {
    if (isCountFinal) trackView();
  });

  return {
    trackMapOpen: () => {
      trackView();
      trackEvent('collection_map_open', { ...collectionParams, count });
    },
    trackPlaceOpen: (placeId: string, section: CollectionSection) => {
      trackView();
      trackEvent('collection_card_click', { ...collectionParams, place_id: placeId, section });
    },
    trackCollectionOpen: (target: Collection) => {
      trackView();
      trackEvent('collection_nav_click', {
        ...collectionParams,
        to_ortsteil: target.ortsteil.slug,
        to_theme: target.theme.slug,
      });
    },
  };
};
