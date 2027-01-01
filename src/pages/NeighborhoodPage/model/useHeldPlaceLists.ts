import { useApolloClient } from '@apollo/client';
import { useEffect } from 'react';
import { holdPlaceLists } from 'shared/lib/placeLists';

/** A Rating given on a card moves nothing on the page: its lists load anew only after the person has left it. */
export const useHeldPlaceLists = (slug: string | undefined) => {
  const client = useApolloClient();
  useEffect(() => holdPlaceLists(client), [client, slug]);
};
