import { type ComponentProps, lazy, Suspense } from 'react';
import { PendingPageHead } from 'shared/ui/PageHead';
import cls from './PlacePageLazy.module.scss';

const PlacePageCode = lazy(async () => await import('./PlacePage'));

/** Keeps the screen's height while the page's code loads, or the Footer would come into sight and go again. */
export const PlacePageLazy = (props: ComponentProps<typeof PlacePageCode>) => (
  <Suspense
    fallback={
      <>
        <PendingPageHead />
        <div className={cls.pending} />
      </>
    }
  >
    <PlacePageCode {...props} />
  </Suspense>
);
