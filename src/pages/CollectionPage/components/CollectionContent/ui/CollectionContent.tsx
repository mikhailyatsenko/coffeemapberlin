import { useEffect } from 'react';
import { ShareButton } from 'features/Share';
import { COLLECTION_INTROS } from 'shared/constants/collectionIntros';
import { getCollectionFacts, type Collection } from 'shared/lib/collections';
import { buildCollectionTags, getCollectionTitle } from 'shared/lib/pageTags';
import { PageHead, PendingPageHead } from 'shared/ui/PageHead';
import { Skeleton } from 'shared/ui/Skeleton';
import { useCollectionAnalytics } from '../../../model/useCollectionAnalytics';
import { useCollectionPlaces } from '../../../model/useCollectionPlaces';
import { Breadcrumbs } from '../../Breadcrumbs';
import { CollectionIntro } from '../../CollectionIntro';
import { CollectionMap } from '../../CollectionMap';
import { CollectionPlaceCard, CollectionPlaceCardSkeleton } from '../../CollectionPlaceCard';
import { MoreLinks } from '../../MoreLinks';
import cls from './CollectionContent.module.scss';

/** Enough to fill the first screen. */
const SKELETON_CARDS = 6;

export const CollectionContent = ({ collection }: { collection: Collection }) => {
  const { ortsteil, theme, heading } = collection;
  const { places, isFromHtml, isSettled, hasFailed } = useCollectionPlaces(collection);
  const intro = COLLECTION_INTROS[`${ortsteil.slug}/${theme.slug}`];
  const { trackMapOpen, trackPlaceOpen, trackCollectionOpen } = useCollectionAnalytics(
    collection,
    places?.length,
    isSettled,
  );

  useEffect(() => {
    // People may have scrolled the HTML while the code loaded.
    if (!isFromHtml) window.scrollTo(0, 0);
  }, [isFromHtml]);

  return (
    <main className={`container ${cls.page}`}>
      {places ? (
        <PageHead tags={buildCollectionTags(collection, places)} />
      ) : (
        <PendingPageHead title={getCollectionTitle(collection)} />
      )}
      <Breadcrumbs collection={collection} />
      <div className={cls.heading}>
        <h1 className={cls.title}>{heading}</h1>
        <ShareButton title={heading} page={{ kind: 'collection', path: collection.path }} />
      </div>
      {places && <p className={cls.facts}>{getCollectionFacts(theme, places)}</p>}
      {!places && !hasFailed && (
        <p className={cls.facts} aria-hidden="true">
          <Skeleton className={cls.factsSkeleton} />
        </p>
      )}
      {intro && (
        <CollectionIntro
          intro={intro}
          onPlaceOpen={(placeId) => {
            trackPlaceOpen(placeId, 'intro');
          }}
        />
      )}
      {!hasFailed && places?.length !== 0 && (
        <CollectionMap
          places={places}
          onOpen={trackMapOpen}
          onPlaceOpen={(placeId) => {
            trackPlaceOpen(placeId, 'map');
          }}
        />
      )}
      {places && (
        <section aria-labelledby="collection-places">
          <h2 id="collection-places" className="sr-only">
            Places
          </h2>
          <ul className={cls.list}>
            {places.map((place) => (
              <li key={place.id}>
                <CollectionPlaceCard
                  place={place}
                  featureIds={theme.cardFeatures}
                  onOpen={() => {
                    trackPlaceOpen(place.id, 'list');
                  }}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
      {hasFailed && <p className={cls.error}>Couldn’t load the Places. Please try again later.</p>}
      {!places && !hasFailed && (
        <>
          <p role="status" className="sr-only">
            Loading the Places…
          </p>
          <div className={cls.list} aria-hidden="true">
            {Array.from({ length: SKELETON_CARDS }, (_, index) => (
              <CollectionPlaceCardSkeleton key={index} />
            ))}
          </div>
        </>
      )}
      <MoreLinks collection={collection} onCollectionOpen={trackCollectionOpen} />
    </main>
  );
};
