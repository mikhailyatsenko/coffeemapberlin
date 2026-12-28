import { NavigationType, useLocation, useNavigationType } from 'react-router-dom';
import { type CollectionLinkState, type CollectionSource } from 'shared/lib/collections';
import { getJournalPath } from 'shared/lib/paths';

/** Links in an Article's text load the page anew, so only the browser knows that the visit comes from one. */
const isFromArticle = () => document.referrer.startsWith(`${window.location.origin}${getJournalPath()}/`);

/** Where the visit to this page comes from; 'none' for a direct arrival, a reload or a return with Back. */
export const useVisitSource = (): CollectionSource | 'none' => {
  const location = useLocation();
  const navigationType = useNavigationType();

  if (navigationType !== NavigationType.Pop) {
    return (location.state as CollectionLinkState | null)?.source ?? 'none';
  }
  // The browser keeps a link's state for a reload and for Back: counting it again would flatter that link.
  // The referrer stays the same after moves inside the app, so it counts only on the page the app started on.
  return location.key === 'default' && isFromArticle() ? 'article' : 'none';
};
