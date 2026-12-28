import { SITE_NAME, SITE_URL } from '../../constants/site.js';
import { getNeighborhoodPath } from '../paths/index.js';
import type { PageTags } from './types.js';

export interface NeighborhoodTagsInput {
  neighborhood: string;
  /** How many Places it has. */
  total: number;
}

/** Known from the address alone, before the Places load. */
export const getNeighborhoodTitle = (neighborhood: string) => `Best Coffee Places in ${neighborhood} | ${SITE_NAME}`;

export const buildNeighborhoodTags = ({ neighborhood, total }: NeighborhoodTagsInput): PageTags => ({
  title: getNeighborhoodTitle(neighborhood),
  description:
    `${total} coffee place${total === 1 ? '' : 's'} in ${neighborhood}, best rated first. ` +
    'See their ratings and addresses, rate the ones you know or open them all on the map.',
  canonical: `${SITE_URL}${getNeighborhoodPath(neighborhood)}`,
});
