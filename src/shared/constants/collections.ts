// Imported by the HTML functions and by scripts too, see shared/lib/pageTags: keep it free of imports.

/** The parts of Berlin that have Collections. The slug is also the Ortsteil's id in the API. */
export const ORTSTEILE = [
  { slug: 'mitte', name: 'Mitte', neighborhood: 'Mitte' },
  { slug: 'charlottenburg', name: 'Charlottenburg', neighborhood: 'Charlottenburg-Wilmersdorf' },
  { slug: 'prenzlauer-berg', name: 'Prenzlauer Berg', neighborhood: 'Pankow' },
  { slug: 'kreuzberg', name: 'Kreuzberg', neighborhood: 'Friedrichshain-Kreuzberg' },
  { slug: 'friedrichshain', name: 'Friedrichshain', neighborhood: 'Friedrichshain-Kreuzberg' },
  { slug: 'neukoelln', name: 'Neukölln', neighborhood: 'Neukölln' },
  { slug: 'schoeneberg', name: 'Schöneberg', neighborhood: 'Tempelhof-Schöneberg' },
] as const;

/** What a Collection's Places suit. The words and the address are ours. */
export const COLLECTION_THEMES = [
  {
    slug: 'work',
    /** The theme's id in the API. */
    id: 'work',
    /** The id of the Feature that makes the theme. The API owns this rule: a change there is repeated here. */
    feature: 'laptopFriendly',
    label: 'Laptop-friendly',
    getHeading: (ortsteil: string) => `Laptop-friendly cafes in ${ortsteil}`,
    /** The ids of the Features a card shows, in this order. The theme's own isn't among them: every Place has it. */
    cardFeatures: ['wifi', 'quiet'],
  },
  {
    slug: 'breakfast-brunch',
    id: 'breakfastBrunch',
    feature: 'breakfastBrunch',
    label: 'Breakfast & brunch',
    getHeading: (ortsteil: string) => `Breakfast & brunch in ${ortsteil}`,
    cardFeatures: ['vegan', 'reservations', 'outdoorSeating'],
  },
  {
    slug: 'dog-friendly',
    id: 'dogFriendly',
    feature: 'dogsAllowed',
    label: 'Dog-friendly',
    getHeading: (ortsteil: string) => `Dog-friendly cafes in ${ortsteil}`,
    cardFeatures: ['outdoorSeating'],
  },
  {
    slug: 'outdoor-seating',
    id: 'outdoorSeating',
    feature: 'outdoorSeating',
    label: 'Outdoor seating',
    getHeading: (ortsteil: string) => `Cafes with outdoor seating in ${ortsteil}`,
    cardFeatures: ['dogsAllowed', 'alcohol', 'kidFriendly'],
  },
] as const;

export type Ortsteil = (typeof ORTSTEILE)[number];
export type CollectionTheme = (typeof COLLECTION_THEMES)[number];

/** A Collection by the two parts of its address, /cafes/<ortsteil>/<theme>. */
export interface CollectionAddress {
  ortsteil: Ortsteil['slug'];
  theme: CollectionTheme['slug'];
}

export interface PublishedCollection extends CollectionAddress {
  /** Slugs of the Articles its page shows as "From the Journal". */
  articles?: string[];
}

/** The Collections that have a page. Each needs an intro in ./collectionIntros.ts; any other address is a 404. */
export const PUBLISHED_COLLECTIONS: PublishedCollection[] = [
  { ortsteil: 'kreuzberg', theme: 'work' },
  { ortsteil: 'kreuzberg', theme: 'breakfast-brunch' },
  { ortsteil: 'kreuzberg', theme: 'dog-friendly' },
  { ortsteil: 'kreuzberg', theme: 'outdoor-seating' },
  { ortsteil: 'prenzlauer-berg', theme: 'work' },
  { ortsteil: 'prenzlauer-berg', theme: 'breakfast-brunch' },
  { ortsteil: 'prenzlauer-berg', theme: 'dog-friendly' },
  { ortsteil: 'prenzlauer-berg', theme: 'outdoor-seating' },
  { ortsteil: 'mitte', theme: 'work' },
  { ortsteil: 'mitte', theme: 'breakfast-brunch' },
  { ortsteil: 'mitte', theme: 'dog-friendly' },
  { ortsteil: 'mitte', theme: 'outdoor-seating' },
  { ortsteil: 'charlottenburg', theme: 'work' },
  { ortsteil: 'charlottenburg', theme: 'breakfast-brunch' },
  { ortsteil: 'charlottenburg', theme: 'dog-friendly' },
  { ortsteil: 'charlottenburg', theme: 'outdoor-seating' },
  { ortsteil: 'friedrichshain', theme: 'work' },
  { ortsteil: 'friedrichshain', theme: 'breakfast-brunch' },
  { ortsteil: 'friedrichshain', theme: 'dog-friendly' },
  { ortsteil: 'friedrichshain', theme: 'outdoor-seating' },
  { ortsteil: 'neukoelln', theme: 'work' },
  { ortsteil: 'neukoelln', theme: 'breakfast-brunch' },
  { ortsteil: 'neukoelln', theme: 'dog-friendly' },
  { ortsteil: 'neukoelln', theme: 'outdoor-seating' },
  { ortsteil: 'schoeneberg', theme: 'work' },
  { ortsteil: 'schoeneberg', theme: 'breakfast-brunch' },
  { ortsteil: 'schoeneberg', theme: 'dog-friendly' },
  { ortsteil: 'schoeneberg', theme: 'outdoor-seating' },
];

/** Up to six, picked by hand, for the main page. One that isn't published stays hidden. */
export const POPULAR_COLLECTIONS: CollectionAddress[] = [
  { ortsteil: 'kreuzberg', theme: 'breakfast-brunch' },
  { ortsteil: 'mitte', theme: 'work' },
  { ortsteil: 'prenzlauer-berg', theme: 'outdoor-seating' },
  { ortsteil: 'friedrichshain', theme: 'dog-friendly' },
  { ortsteil: 'charlottenburg', theme: 'breakfast-brunch' },
  { ortsteil: 'schoeneberg', theme: 'outdoor-seating' },
];
