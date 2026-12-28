import { lazy } from 'react';

/** Apart from the main bundle, which then doesn't carry the intros. */
export const CollectionPageLazy = lazy(async () => {
  const module = await import('./CollectionPage');
  return { default: module.CollectionPage };
});
