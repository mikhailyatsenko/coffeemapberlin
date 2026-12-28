import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_NAME } from 'shared/constants';
import { hasHtmlTags, removeHtmlTags } from 'shared/lib/htmlTags';

interface PendingPageHeadProps {
  /** For the tab, when the page has no tags from the HTML to keep. */
  title?: string;
}

/**
 * The head of a page whose own tags aren't known: its data is loading or failed to load. The tags that came with
 * the HTML of this address stay; after a move from another page there are none, and only the tab gets a title.
 */
export const PendingPageHead = ({ title = SITE_NAME }: PendingPageHeadProps) => {
  const { pathname } = useLocation();
  const keepsHtmlTags = hasHtmlTags(pathname);

  useLayoutEffect(() => {
    if (!keepsHtmlTags) removeHtmlTags();
  }, [keepsHtmlTags]);

  return keepsHtmlTags ? null : <title>{title}</title>;
};
