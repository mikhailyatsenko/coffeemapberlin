import type { CollectionTheme } from '../../constants/collections.js';

interface PlaceWithFeatures {
  properties: { features?: ReadonlyArray<{ id: string }> | null };
}

/** "36 places rated 4.0 or higher" */
export const getCollectionSize = (count: number) => `${count} place${count === 1 ? '' : 's'} rated 4.0 or higher`;

/** "36 places rated 4.0 or higher, 14 also have Wi-Fi"; the second half is for Work only. */
export const getCollectionFacts = (theme: CollectionTheme, places: readonly PlaceWithFeatures[]) => {
  const withWifi =
    theme.slug === 'work'
      ? places.filter(({ properties }) => properties.features?.some(({ id }) => id === 'wifi')).length
      : 0;
  // Nothing when it is known of none: that isn't to say they have no Wi-Fi.
  return `${getCollectionSize(places.length)}${withWifi > 0 ? `, ${withWifi} also ha${withWifi === 1 ? 's' : 've'} Wi-Fi` : ''}`;
};
