import { ApolloLink, ApolloProvider, Observable } from '@apollo/client';
import { act, renderHook, waitFor } from '@testing-library/react';
import { type ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { client } from 'shared/config/apolloClient';
import { setUser } from 'shared/stores/auth';
import { deleteLater, usePendingDeletionsStore } from 'shared/stores/pendingDeletions';
import { useWithGoogle } from './useWithGoogle';

/** Google's window: answers with a code at once. */
vi.mock('@react-oauth/google', () => ({
  useGoogleLogin:
    ({ onSuccess }: { onSuccess: (answer: { code: string }) => void }) =>
    () => {
      onSuccess({ code: 'code' });
    },
}));

const originalLink = client.link;

afterEach(() => {
  client.setLink(originalLink);
  usePendingDeletionsStore.setState({ deletions: [] });
});

it('finishes a waiting deletion as the Guest before it signs in', async () => {
  const asked: string[] = [];
  let answerDeletion = () => {};
  client.setLink(
    new ApolloLink(
      ({ operationName }) =>
        new Observable((observer) => {
          asked.push(operationName);
          if (operationName !== 'DeleteReview') return;
          answerDeletion = () => {
            const deleteReview = {
              __typename: 'DeleteReviewResult',
              reviewId: 'review-1',
              averageRating: 5,
              ratingCount: 1,
            };
            observer.next({ data: { deleteReview } });
            observer.complete();
          };
        }),
    ),
  );
  setUser(null);
  deleteLater({ client, placeId: 'place-1', reviewId: 'review-1', deleteOptions: 'deleteAll' });
  const { result } = renderHook(() => useWithGoogle({ setError: () => {} }), {
    wrapper: ({ children }: { children: ReactNode }) => <ApolloProvider client={client}>{children}</ApolloProvider>,
  });

  act(() => {
    result.current.continueWithGoogle();
  });
  await waitFor(() => {
    expect(asked).toEqual(['DeleteReview']);
  });
  await act(async () => {
    answerDeletion();
  });
  await waitFor(() => {
    expect(asked).toContain('LoginWithGoogle');
  });
});
