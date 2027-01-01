import { type Coordinates } from 'shared/lib/distance';
import { useLocatedStore } from '../hooks';

export const setLocated = (position: Coordinates) => {
  useLocatedStore.setState(({ located }) => ({ located: { position, count: (located?.count ?? 0) + 1 } }));
};
