import BeanIcon from 'shared/assets/rating-bean.svg?react';
import { trackEvent } from 'shared/lib/analytics';
import { useAuthStore } from 'shared/stores/auth';

import { getActor } from '../lib/getActor';
import { type RateButtonProps } from '../types';

export type { RateButtonProps };

/** The way to the "Been here? Rate it" block from elsewhere on the Place page; says the person's Rating once there is one. */
export const RateButton = ({ placeId, rating, onClick, className }: RateButtonProps) => {
  const user = useAuthStore((s) => s.user);

  const handleClick = () => {
    trackEvent('rate_place_click', {
      place_id: placeId,
      actor: getActor(user),
      // The params this event carried before the block, kept so older GA reports still match.
      item_id: placeId,
      item_name: 'click on rate place',
      category: 'engagement',
    });
    onClick();
  };

  return (
    <button type="button" className={className} onClick={handleClick}>
      <BeanIcon width={20} height={20} fill="currentColor" aria-hidden />
      {rating ? `Your rating: ${rating}` : 'Rate'}
    </button>
  );
};
