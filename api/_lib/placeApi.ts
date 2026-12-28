import type { OpeningHour, PlaceProperties } from '../../src/shared/generated/graphql.js';
import type { PlaceTagsInput } from '../../src/shared/lib/pageTags/index.js';

const API_URL = 'https://api.3welle.com/coffee';

/** Longer than this a person would notice, so the page opens without the function's help. */
const TIME_LIMIT_MS = 3000;

/** The API's codes for an unknown id and a malformed one. Any other error says nothing about the Place. */
const MISSING_PLACE_CODES = ['NOT_FOUND', 'BAD_USER_INPUT'];

const PLACE_QUERY = /* GraphQL */ `
  query PlaceHtml($placeId: ID!) {
    place(placeId: $placeId) {
      id
      properties {
        name
        description
        address
        images
        averageRating
        ratingCount
        neighborhood
        openingHours {
          day
          hours
        }
        features {
          label
        }
      }
    }
  }
`;

export interface Place extends PlaceTagsInput, Pick<PlaceProperties, 'description'> {
  openingHours?: Array<Pick<OpeningHour, 'day' | 'hours'>> | null;
}

interface PlaceAnswer {
  data?: { place?: { id: string; properties?: Omit<Place, 'id'> | null } | null } | null;
  errors?: Array<{ extensions?: { code?: string } }>;
}

const askApi = async (placeId: string) => {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new Error(`No answer from the API in ${TIME_LIMIT_MS} ms`));
  }, TIME_LIMIT_MS);

  try {
    // PLACE_API_URL is for running the built site locally; no deployment sets it.
    const response = await fetch(process.env.PLACE_API_URL ?? API_URL, {
      method: 'POST',
      // Nothing of the visitor's request goes along: the CDN shares the answer with everyone.
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: PLACE_QUERY, variables: { placeId } }),
      signal: controller.signal,
    });
    return { status: response.status, answer: (await response.json()) as PlaceAnswer };
  } finally {
    clearTimeout(timer);
  }
};

/** The Place, or null when the API says there is none. Throws when the API gives no answer to that. */
export const fetchPlace = async (placeId: string): Promise<Place | null> => {
  const { status, answer } = await askApi(placeId);

  const codes = answer.errors?.map(({ extensions }) => extensions?.code ?? 'no code') ?? [];
  if (codes.some((code) => MISSING_PLACE_CODES.includes(code))) return null;

  // Errors can come with a Place that lacks what failed; the CDN must not keep that.
  const place = answer.data?.place;
  if (codes.length > 0 || !place?.properties) {
    throw new Error(`The API answered ${status} without a whole Place (${codes.join(', ')})`);
  }
  return { ...place.properties, id: place.id };
};
