import { IMAGEKIT_CDN_URL } from '../../constants/api.js';
import { SITE_NAME, SITE_URL } from '../../constants/site.js';
import type { Feature, PlaceProperties } from '../../generated/graphql.js';
import { getPlacePath } from '../paths/index.js';
import { getRatingText } from './ratingText.js';
import type { PageTags } from './types.js';

const FEATURES_IN_DESCRIPTION = 3;

export interface PlaceTagsInput
  extends Pick<PlaceProperties, 'name' | 'address' | 'images' | 'averageRating' | 'ratingCount' | 'neighborhood'> {
  id: string;
  /** In catalogue order. */
  features?: Array<Pick<Feature, 'label'>> | null;
}

const buildDescription = ({ name, neighborhood, averageRating, ratingCount, features, address }: PlaceTagsInput) =>
  [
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
  const title = place.name ? `${place.name} | Reviews, Photos, Contacts` : SITE_NAME;
  const description = buildDescription(place);
  const canonical = `${SITE_URL}${getPlacePath(place.id)}`;
  const image = place.images?.[0];

  return {
    title,
    description,
    canonical,
    openGraph: {
      title,
      description,
      url: canonical,
      // Stored paths start with a slash.
      image: image ? `${IMAGEKIT_CDN_URL}/${image.replace(/^\/+/, '')}` : undefined,
    },
  };
};
