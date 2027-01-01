import { ApolloLink, ApolloProvider, Observable } from '@apollo/client';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { client } from 'shared/config/apolloClient';
import { clearGuestIdentity, writeGuestIdentity } from 'shared/lib/guest';
import { clearAuth, setUser } from 'shared/stores/auth';
import { deleteLater, usePendingDeletionsStore } from 'shared/stores/pendingDeletions';
import { SignInWithEmail } from './SignInWithEmail';

const user = {
  __typename: 'User',
  id: 'user-1',
  displayName: 'Ada',
  email: 'ada@example.com',
  avatar: null,
  isGoogleUserUserWithoutPassword: false,
};

/** What reached the server, and when it was answered. */
let log: string[];

const answers: Record<string, Record<string, unknown>> = {
  DeleteReview: {
    deleteReview: { __typename: 'DeleteReviewResult', reviewId: 'review-1', averageRating: 5, ratingCount: 1 },
  },
  SignInWithEmail: { signInWithEmail: { __typename: 'AuthPayload', user } },
  CurrentUser: { currentUser: user },
  ClaimGuestReviews: {
    claimGuestReviews: { __typename: 'ClaimGuestReviewsResult', claimedCount: 1, conflictedCount: 0 },
  },
  Logout: { logout: { __typename: 'LogoutResponse', message: 'Bye' } },
};

const isOurs = (name: string) => name in answers;

describe('A deletion that waits while the person signs in or out', () => {
  const originalLink = client.link;

  beforeEach(() => {
    log = [];
    vi.spyOn(console, 'error').mockImplementation(() => {});
    client.setLink(
      new ApolloLink(
        ({ operationName }) =>
          new Observable((observer) => {
            // The Place asked for again in the background; not what this is about.
            if (!isOurs(operationName)) return;
            log.push(operationName);
            setTimeout(() => {
              log.push(`${operationName} done`);
              observer.next({ data: answers[operationName] });
              observer.complete();
            }, 10);
          }),
      ),
    );
    setUser(null);
  });

  afterEach(() => {
    client.setLink(originalLink);
    usePendingDeletionsStore.setState({ deletions: [] });
    clearGuestIdentity();
    vi.restoreAllMocks();
  });

  const startDeletion = () => {
    act(() => {
      deleteLater({ client, placeId: 'place-1', reviewId: 'review-1', deleteOptions: 'deleteAll' });
    });
  };

  it('is finished as the Guest before the sign-in begins', async () => {
    writeGuestIdentity({ guestId: 'guest-1', guestSecret: 'secret-1' });
    render(
      <ApolloProvider client={client}>
        <SignInWithEmail onSwitchToSignUp={() => {}} setError={() => {}} />
      </ApolloProvider>,
    );
    startDeletion();
    await userEvent.type(screen.getByLabelText('E-mail'), 'ada@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'long enough');
    expect(log).toEqual([]);

    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(log).toContain('ClaimGuestReviews done');
    });
    expect(log.slice(0, 3)).toEqual(['DeleteReview', 'DeleteReview done', 'SignInWithEmail']);
    expect(log.filter((name) => name === 'DeleteReview')).toHaveLength(1);
  });

  it('is finished as the User before the sign-out begins', async () => {
    startDeletion();

    await act(async () => {
      await clearAuth();
    });

    expect(log).toEqual(['DeleteReview', 'DeleteReview done', 'Logout', 'Logout done']);
  });
});
