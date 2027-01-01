import { gql } from '@apollo/client';

export const PLACE_REVIEWS = gql`
  query PlaceReviews($placeId: ID!) {
    placeReviews(placeId: $placeId) {
      id
      reviews {
        id
        text
        userId
        userName
        userAvatar
        createdAt
        userRating
        characteristics
        isOwnReview
        photoNumbers
        isGoogleReview
      }
    }
  }
`;

export const USER_REVIEW_ACTIVITY = gql`
  query UserReviewActivity {
    userReviewActivity {
      id
      userRating: rating
      text: reviewText
      photoNumbers
      characteristics
      createdAt
      placeId
      placeName
      placeAddress
      placeImage
    }
  }
`;
