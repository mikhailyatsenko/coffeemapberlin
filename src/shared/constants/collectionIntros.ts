// Kept out of ./index.ts, so that only the Collection page and the HTML function load the texts.
import type { CollectionAddress } from './collections.js';

/** A Place named in an intro: the text links to its page. */
export interface IntroPlace {
  placeId: string;
  name: string;
}

/** The text in pieces, in reading order, with the spaces around a Place's name in the pieces next to it. */
export type CollectionIntro = ReadonlyArray<string | IntroPlace>;

/** 60–100 words for each published Collection, without numbers, which go stale. */
export const COLLECTION_INTROS: Partial<
  Record<`${CollectionAddress['ortsteil']}/${CollectionAddress['theme']}`, CollectionIntro>
> = {};
