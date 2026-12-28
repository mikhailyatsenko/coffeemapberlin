import { createHttpLink, ApolloClient, InMemoryCache } from '@apollo/client';
import { STRAPI_URL } from 'shared/constants';

const httpLink = createHttpLink({
  uri: STRAPI_URL,
  fetchOptions: {
    credentials: 'omit',
  },
});

export const strapiClient = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});
