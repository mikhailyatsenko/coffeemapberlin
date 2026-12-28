import { type ApolloError } from '@apollo/client';
import { MISSING_PLACE_CODES } from 'shared/constants';

/** True when the API says there is no such Place; any other error says nothing about it. */
export const isMissingPlace = (error: ApolloError) =>
  error.graphQLErrors.some(({ extensions }) => MISSING_PLACE_CODES.includes(extensions?.code as string));
