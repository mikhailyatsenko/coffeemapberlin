import { ApolloLink, ApolloProvider, Observable } from '@apollo/client';
import { act, renderHook, waitFor } from '@testing-library/react';
import { type ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { client } from 'shared/config/apolloClient';
import { setUser } from 'shared/stores/auth';
import { deleteLater, usePendingDeletionsStore } from 'shared/stores/pendingDeletions';
import { useEmailConfirmation } from './useEmailConfirmation';

const originalLink = client.link;

afterEach(() => {
  client.setLink(originalLink);
  usePendingDeletionsStore.setState({ deletions: [] });
  vi.restoreAllMocks();
});

it('finishes a waiting deletion as the Guest before the email is confirmed, which signs in', async () => {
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

  renderHook(
    () => {
      useEmailConfirmation('ada@example.com', 'token');
    },
    {
      wrapper: ({ children }: { children: ReactNode }) => <ApolloProvider client={client}>{children}</ApolloProvider>,
    },
  );
  await waitFor(() => {
    expect(asked).toEqual(['DeleteReview']);
  });

  await act(async () => {
    answerDeletion();
  });
  await waitFor(() => {
    expect(asked).toContain('ConfirmEmail');
  });
});
