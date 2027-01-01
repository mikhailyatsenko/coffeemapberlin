import { type ApolloClient, type DocumentNode } from '@apollo/client';
import { PlaceDocument, PlaceReviewsDocument } from 'shared/generated/graphql';

/** The latest request for each Place, until it is answered. */
const requests = new Map<string, Promise<void>>();

/**
 * Asks for the Place and its Reviews in the background, after the cache has the change. An answer that a later change
 * has overtaken is thrown away: it would bring the old numbers, or a deleted Review, back. Resolves when both are
 * answered, also when they failed.
 */
export const askPlaceAgain = async (client: ApolloClient<object>, placeId: string) => {
  const ask = async (query: DocumentNode) => {
    const variables = { placeId };
    try {
      const { data } = await client.query<unknown>({
        query,
        variables,
        fetchPolicy: 'no-cache',
        context: { queryDeduplication: false },
      });
      if (requests.get(placeId) === request) client.cache.writeQuery({ query, variables, data });
    } catch (error) {
      console.error('Error refreshing a Place:', error);
    }
  };
  const request: Promise<void> = Promise.all([ask(PlaceDocument), ask(PlaceReviewsDocument)]).then(() => {
    if (requests.get(placeId) === request) requests.delete(placeId);
  });
  requests.set(placeId, request);
  await request;
};

/** Takes the Place out of the cache, so that its page loads it fresh. What is on its way is older and thrown away. */
export const dropPlace = ({ cache }: ApolloClient<object>, placeId: string) => {
  requests.delete(placeId);
  cache.evict({ id: 'ROOT_QUERY', fieldName: 'place', args: { placeId } });
  cache.evict({ id: 'ROOT_QUERY', fieldName: 'placeReviews', args: { placeId } });
};

/** Resolves when the Place asked for again has come; undefined when nothing is on its way. */
export const getPlaceRequest = async (placeId: string) => await requests.get(placeId);
