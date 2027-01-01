import { ApolloClient, ApolloLink, ApolloProvider, InMemoryCache, Observable } from '@apollo/client';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlaceReviewsDocument } from 'shared/generated/graphql';
import { clearGuestIdentity, writeGuestIdentity } from 'shared/lib/guest';
import { setUser } from 'shared/stores/auth';
import { deleteLater, undoDeletion, usePendingDeletionsStore } from 'shared/stores/pendingDeletions';
import { CardContribution } from './CardContribution';

vi.mock('shared/lib/analytics', () => ({ trackEvent: vi.fn() }));

const placeId = 'place-1';

describe('A Neighborhood card while the person’s Review waits for its deletion', () => {
  let asked: string[];
  let answers: Record<string, (data: Record<string, unknown>) => void>;
  let client: ApolloClient<object>;

  beforeEach(() => {
    asked = [];
    answers = {};
    client = new ApolloClient({
      cache: new InMemoryCache(),
      link: new ApolloLink(
        ({ operationName }) =>
          new Observable((observer) => {
            asked.push(operationName);
            answers[operationName] = (data) => {
              observer.next({ data });
              observer.complete();
            };
          }),
      ),
    });
    setUser(null);
    writeGuestIdentity({ guestId: 'guest-1', guestSecret: 'secret-1' });
  });

  afterEach(() => {
    usePendingDeletionsStore.setState({ deletions: [] });
    clearGuestIdentity();
  });

  const openCard = () => {
    render(
      <ApolloProvider client={client}>
        <CardContribution placeId={placeId} ownRating={4} section="all" />
      </ApolloProvider>,
    );
    act(() => {
      deleteLater({ client, placeId, reviewId: 'review-1', deleteOptions: 'deleteAll' });
    });
  };
  const answer = async (name: string, data: Record<string, unknown>) => {
    await vi.waitFor(() => {
      expect(asked).toContain(name);
    });
    await act(async () => {
      answers[name](data);
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
  };

  it('offers the beans, and the Rating again after Undo', () => {
    openCard();
    expect(screen.getByText('Been here? Rate it')).toBeInTheDocument();

    act(undoDeletion);
    expect(screen.getByText(/Your rating: 4/)).toBeInTheDocument();
  });

  it('deletes before it saves a new Rating, and keeps no older answer about the Place', async () => {
    openCard();
    fireEvent.click(screen.getByRole('radio', { name: '5 of 5' }));

    await answer('DeleteReview', {
      deleteReview: { __typename: 'DeleteReviewResult', reviewId: 'review-1', averageRating: 3, ratingCount: 2 },
    });
    await answer('AddRating', {
      addRating: {
        __typename: 'AddRatingResult',
        averageRating: 4,
        ratingCount: 3,
        reviewId: 'review-1',
        userRating: 5,
      },
    });
    // Read after the deletion and before the Rating, but answered last.
    await answer('PlaceReviews', { placeReviews: { __typename: 'PlaceReviews', id: placeId, reviews: [] } });

    expect(asked.filter((name) => /^(Delete|Add)/.test(name))).toEqual(['DeleteReview', 'AddRating']);
    expect(client.cache.readQuery({ query: PlaceReviewsDocument, variables: { placeId } })).toBeNull();
  });
});
