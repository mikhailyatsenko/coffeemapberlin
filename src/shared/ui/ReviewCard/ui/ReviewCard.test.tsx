import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ReviewCard } from './ReviewCard';

const renderCard = (props: Partial<React.ComponentProps<typeof ReviewCard>> = {}) =>
  render(
    <ReviewCard
      placeId="place-1"
      reviewId="review-1"
      userName="Anonymous User"
      photoNumbers={[]}
      createdAt={new Date().toISOString()}
      isGoogleReview={false}
      {...props}
    />,
  );

describe('ReviewCard', () => {
  it('shows a Review with Photos but no Review text as its Rating and Photos', () => {
    const { container } = renderCard({ rating: 4, photoNumbers: [1, 3] });

    expect(screen.getByText('Rated: 4')).toBeInTheDocument();
    const files = [...container.querySelectorAll('img[src*="review-images"]')].map((img) =>
      img.getAttribute('src')?.replace(/^.*\/review-images\/|\?.*$/g, ''),
    );
    expect(files).toEqual(['place-1/review-1/image_1.jpg', 'place-1/review-1/image_3.jpg']);
  });

  it('shows nothing for a Rating alone', () => {
    const { container } = renderCard({ rating: 4 });

    expect(container).toBeEmptyDOMElement();
  });
});
