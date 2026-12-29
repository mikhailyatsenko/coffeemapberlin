/** The minimum Average ratings Filters offer; an address with any other is ignored. */
export const MIN_RATINGS = [3, 3.5, 4, 4.5, 5] as const;

export const getMinRatingLabel = (minRating: number) => (minRating === 5 ? '5' : `${minRating}+`);
