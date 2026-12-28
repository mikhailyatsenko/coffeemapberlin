import { type ComponentType, lazy, useState } from 'react';
import { type CollectionPageProps } from '../types';

let LoadedPage: ComponentType<CollectionPageProps> | undefined;

const loadPage = async () => {
  const module = await import('./CollectionPage');
  LoadedPage = module.CollectionPage;
  return { default: module.CollectionPage };
};

const LazyPage = lazy(loadPage);

/** Loads the page's code ahead, so that its first render has the page and not an empty screen. */
export const preloadCollectionPage = async () => {
  await loadPage();
};

/** Apart from the main bundle, which then doesn't carry the intros. */
export const CollectionPageLazy = (props: CollectionPageProps) => {
  // Fixed for as long as the page is open: going from one to the other would start it afresh.
  const [Page] = useState(() => LoadedPage ?? LazyPage);
  return <Page {...props} />;
};
