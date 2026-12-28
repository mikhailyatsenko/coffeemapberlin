import { useEffect, useRef } from 'react';
import { trackEvent } from 'shared/lib/analytics';
import { type Collection } from 'shared/lib/collections';
import { useAuthStore } from 'shared/stores/auth';
import { type CollectionSection } from '../types';
import { useVisitSource } from './useVisitSource';

/**
 * Sends `collection_view` once, when the Places have loaded (`count` is undefined until then), and gives the page
 * callbacks for `collection_card_click` and `collection_nav_click`. One Collection per mount.
 */
export const useCollectionAnalytics = ({ ortsteil, theme }: Collection, count: number | undefined) => {
  const actor = useAuthStore((s) => (s.user ? 'user' : 'guest'));
  const source = useVisitSource();
  const isViewTrackedRef = useRef(false);
  const collectionParams = { ortsteil: ortsteil.slug, theme: theme.slug, actor };

  useEffect(() => {
    if (count === undefined || isViewTrackedRef.current) return;
    isViewTrackedRef.current = true;
    trackEvent('collection_view', { ...collectionParams, count, source });
  });

  return {
    trackPlaceOpen: (placeId: string, section: CollectionSection) => {
      trackEvent('collection_card_click', { ...collectionParams, place_id: placeId, section });
    },
    trackCollectionOpen: (target: Collection) => {
      trackEvent('collection_nav_click', {
        ...collectionParams,
        to_ortsteil: target.ortsteil.slug,
        to_theme: target.theme.slug,
      });
    },
  };
};
