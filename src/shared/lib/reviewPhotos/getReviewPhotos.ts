import { IMAGEKIT_CDN_URL } from 'shared/constants';

/** A Photo the server has. */
export interface ReviewPhoto {
  /** Its number in the Review. Numbers may have gaps, so it isn't the Photo's place among the others. */
  photoNumber: number;
  url: string;
  thumbnailUrl: string;
}

/** The addresses of a Review's Photos, in the order of their numbers. */
export const getReviewPhotos = (placeId: string, reviewId: string, photoNumbers: number[]): ReviewPhoto[] =>
  photoNumbers.map((photoNumber) => {
    const url = `${IMAGEKIT_CDN_URL}/3welle/review-images/${placeId}/${reviewId}/image_${photoNumber}.jpg`;
    return { photoNumber, url, thumbnailUrl: `${url}?tr=if-ar_gt_1,w-200,if-else,h-200,if-end` };
  });
