import { matchPath } from 'react-router-dom';
import { preloadCollectionPage } from 'pages/CollectionPage';
import { RoutePaths } from 'shared/constants';

/**
 * Loads the code of the page at `pathname` when React must not start without it: a Collection comes with its Places
 * in the HTML, and an empty screen while the code loads would undo that. Never rejects: without the code React starts
 * anyway and asks for it again.
 */
export const preloadPage = async (pathname: string) => {
  if (!matchPath(RoutePaths.collection, pathname)) return;
  try {
    await preloadCollectionPage();
  } catch (error) {
    console.error('The page’s code failed to load ahead:', error);
  }
};
