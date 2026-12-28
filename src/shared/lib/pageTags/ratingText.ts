/** "4.6 from 12 ratings"; a whole number stays whole, as on the Place page. */
export const getRatingText = (averageRating: number, ratingCount: number, outOf = '') =>
  `${averageRating}${outOf} from ${ratingCount} rating${ratingCount === 1 ? '' : 's'}`;
