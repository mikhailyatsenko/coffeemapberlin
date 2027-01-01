import { useLocation, useNavigate } from 'react-router-dom';
import { REVIEW_ORDERS, type ReviewOrder } from '../constants/reviewOrders';

/** The chosen order. Kept with the page's entry in the history, so that Back finds the list as it was left. */
export const useReviewOrder = () => {
  const { pathname, search, hash, state } = useLocation();
  const navigate = useNavigate();
  const order = REVIEW_ORDERS.find(({ id }) => id === state?.order)?.id ?? REVIEW_ORDERS[0].id;

  const changeOrder = (next: ReviewOrder) => {
    navigate({ pathname, search, hash }, { replace: true, state: { ...state, order: next } });
  };

  return { order, changeOrder };
};
