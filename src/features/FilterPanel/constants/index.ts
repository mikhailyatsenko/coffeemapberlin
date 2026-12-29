import { MIN_RATINGS } from 'shared/constants';

export const RATING_OPTIONS = [
  { value: 0, label: 'All' },
  ...MIN_RATINGS.map((value) => ({ value, label: value === 5 ? '5' : `${value}+` })),
];
