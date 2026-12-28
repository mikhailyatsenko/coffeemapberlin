import { IMAGEKIT_CDN_URL } from '../../constants/api.js';
import { SITE_NAME, SITE_URL } from '../../constants/site.js';
import type { Feature, PlaceProperties } from '../../generated/graphql.js';
import { getNeighborhoodPath, getPlacePath } from '../paths/index.js';
import { getClosedMark, isPermanentlyClosed } from './closedMark.js';
import { buildPlaceBusiness, type PlaceBusinessInput } from './placeBusiness.js';
import { getRatingText } from './ratingText.js';
import { buildBreadcrumbs } from './structuredData.js';
import type { PageTags } from './types.js';

const FEATURES_IN_DESCRIPTION = 3;

export interface PlaceTagsInput
  extends PlaceBusinessInput,
    Pick<PlaceProperties, 'images' | 'averageRating' | 'ratingCount' | 'neighborhood'> {
  /** In catalogue order. */
  features?: Array<Pick<Feature, 'label'>> | null;
}

const buildDescription = ({
  name,
  neighborhood,
  averageRating,
  ratingCount,
  features,
  address,
  businessStatus,
}: PlaceTagsInput) =>
  [
    isPermanentlyClosed(businessStatus) ? getClosedMark(businessStatus) : '',
    neighborhood ? `${name} in ${neighborhood}` : name,
    averageRating && ratingCount ? `Average rating ${getRatingText(averageRating, ratingCount)}` : '',
    features
      ?.slice(0, FEATURES_IN_DESCRIPTION)
      .map(({ label }) => label)
      .join(', '),
    address ? `Address: ${address}` : '',
  ]
    .filter(Boolean)
    .map((sentence) => `${sentence}.`)
    .join(' ');

export const buildPlaceTags = (place: PlaceTagsInput): PageTags => {
  const { id, name, neighborhood, images, businessStatus } = place;
  const isClosedForGood = isPermanentlyClosed(businessStatus);
  const path = getPlacePath(id);
  // Stored paths start with a slash.
  const image = images?.[0] ? `${IMAGEKIT_CDN_URL}/${images[0].replace(/^\/+/, '')}` : undefined;

  return {
    title: name ? `${name} | Reviews, Photos, Contacts` : SITE_NAME,
    description: buildDescription(place),
    canonical: `${SITE_URL}${path}`,
    // Without nofollow: its page links to its Neighborhood.
    robots: isClosedForGood ? 'noindex' : undefined,
    image,
    structuredData: [
      buildBreadcrumbs([
        ...(neighborhood ? [{ name: neighborhood, path: getNeighborhoodPath(neighborhood) }] : []),
        { name, path },
      ]),
      ...(isClosedForGood ? [] : [buildPlaceBusiness(place, image)]),
    ],
  };
};
