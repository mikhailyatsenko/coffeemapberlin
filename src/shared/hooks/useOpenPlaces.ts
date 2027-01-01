import { useMemo } from 'react';
import { isOpenAt, type OpeningHours } from 'shared/lib/openingHours';
import { useEachMinute } from './useEachMinute';

interface PlaceWithHours {
  id: string;
  properties: { openingHours?: OpeningHours | null };
}

/** The ids as one text, which a minute without a change leaves the same; worked out once in a minute. */
const createReader = (places: PlaceWithHours[]) => {
  let last: { minute: number; ids: string } | undefined;
  return (now: Date) => {
    const minute = Math.floor(now.getTime() / 60_000);
    if (last?.minute !== minute) {
      const open = places.filter(({ properties }) => isOpenAt(properties.openingHours, now));
      last = { minute, ids: open.map(({ id }) => id).join(' ') };
    }
    return last.ids;
  };
};

const NONE: never[] = [];

/**
 * Those of the Places that are known to be open, as the clock goes. The array stays the same until one opens or closes,
 * so that nothing made of it renders in between. Empty, and no work, unless `isOn`.
 */
export const useOpenPlaces = <T extends PlaceWithHours>(places: T[], isOn: boolean): T[] => {
  const asked = isOn ? places : NONE;
  const readIds = useMemo(() => createReader(asked), [asked]);
  const ids = useEachMinute(readIds);
  return useMemo(() => {
    const open = new Set(ids.split(' '));
    return asked.filter(({ id }) => open.has(id));
  }, [asked, ids]);
};
