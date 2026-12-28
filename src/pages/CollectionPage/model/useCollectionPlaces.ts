import { useEffect, useState } from 'react';
import { useCollectionQuery } from 'shared/generated/graphql';
import { type Collection, EMBEDDED_COLLECTION_ID } from 'shared/lib/collections';
import { parseEmbeddedPlaces } from '../lib/parseEmbeddedPlaces';
import { type CollectionPlace } from '../types';

const getDataElement = () => document.getElementById(EMBEDDED_COLLECTION_ID);

/**
 * A Collection's Places: those that came with the HTML until the API's own arrive, or if they never do. The embedded
 * ones stay out of Apollo's cache, which would give the missing Favorites to other pages as known. One Collection per
 * mount.
 */
export const useCollectionPlaces = (collection: Collection) => {
  const [embeddedPlaces] = useState(() => parseEmbeddedPlaces(getDataElement()?.textContent ?? '', collection.path));
  const { data, error } = useCollectionQuery({
    variables: { ortsteil: collection.ortsteil.slug, theme: collection.theme.id },
    fetchPolicy: 'cache-and-network',
  });
  const places: CollectionPlace[] | undefined = data?.collection.places ?? embeddedPlaces;

  // It is for the page's first render only: whoever comes back later gets the Places from the API.
  useEffect(() => {
    getDataElement()?.remove();
  }, []);

  return {
    /** Undefined while they load, or when they failed to. */
    places,
    /** Whether the page took over from its own HTML, which had the Places. */
    isFromHtml: embeddedPlaces !== undefined,
    /** False while the API hasn't answered: the embedded list may be about to change. */
    isSettled: data !== undefined || error !== undefined,
    hasFailed: !places && error !== undefined,
  };
};
