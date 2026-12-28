import { SITE_URL } from '../../constants/site.js';
import type { OpeningHour, PlaceProperties } from '../../generated/graphql.js';
import { parseHours } from '../openingHours/index.js';
import { getPlacePath } from '../paths/index.js';
import { getCurrentHours, type BusinessStatusValue } from './closedMark.js';
import { buildStructuredData } from './structuredData.js';

export interface PlaceBusinessInput extends Pick<PlaceProperties, 'name' | 'address' | 'phone' | 'website'> {
  id: string;
  /** Longitude, then latitude. */
  coordinates: number[];
  openingHours?: Array<Pick<OpeningHour, 'day' | 'hours'>> | null;
  /** Missing means open. */
  businessStatus?: BusinessStatusValue | null;
}

/** "Street 1, 10997" in Berlin, "Street 1, 15366 Hoppegarten, Germany" outside it. */
const ADDRESS = /^(.+), (\d{5})(?: ([^,]+))?(?:, Germany)?$/;

const buildAddress = (address: string) => {
  if (!address) return undefined;

  const [, street = address, postalCode, town] = ADDRESS.exec(address) ?? [];
  return {
    '@type': 'PostalAddress',
    streetAddress: street,
    postalCode,
    addressLocality: town ?? (postalCode && 'Berlin'),
    addressCountry: 'DE',
  };
};

/** Google's way to say "closed all day". */
const CLOSED = { opens: '00:00', closes: '00:00' };

/** Without the days whose hours can't be read with certainty. */
const buildOpeningHours = (openingHours: ReturnType<typeof getCurrentHours>) => {
  const days = openingHours.flatMap(({ day, hours }) => {
    const periods = parseHours(hours);
    if (!periods) return [];
    return (periods.length > 0 ? periods : [CLOSED]).map((period) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: day,
      ...period,
    }));
  });
  return days.length > 0 ? days : undefined;
};

/**
 * The Place as a business. No Average rating: part of it comes from Google reviews, and Google forbids sites to
 * pass on ratings from other sites.
 */
export const buildPlaceBusiness = (
  { id, name, address, phone, website, coordinates, openingHours, businessStatus }: PlaceBusinessInput,
  image?: string,
) => {
  const url = `${SITE_URL}${getPlacePath(id)}`;
  const [longitude, latitude] = coordinates;

  return buildStructuredData('CafeOrCoffeeShop', {
    '@id': url,
    name,
    url,
    image,
    telephone: phone || undefined,
    // The Place's own website. `url` is this page, so that the data describes 3welle.com and no other site.
    sameAs: website && /^https?:\/\//i.test(website) ? website : undefined,
    address: buildAddress(address),
    geo: { '@type': 'GeoCoordinates', latitude, longitude },
    openingHoursSpecification: buildOpeningHours(getCurrentHours({ businessStatus, openingHours })),
  });
};
