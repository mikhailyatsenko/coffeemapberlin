import { STRAPI_URL } from '../../src/shared/constants/api.js';

const API_URL = 'https://api.3welle.com/coffee';

/** Longer than this a person would notice, so the page opens without the function's help. */
const TIME_LIMIT_MS = 3000;

/** For search engines and our own scripts: they wait, and a slow answer is better than none. */
export const UNHURRIED_TIME_LIMIT_MS = 10_000;

/** The server answered, but not with everything it was asked for. */
export class GraphqlError extends Error {
  constructor(
    status: number,
    readonly codes: string[],
  ) {
    super(`Answer ${status} with errors: ${codes.join(', ')}`);
  }
}

export type Variables = Record<string, string | number>;

interface Answer<Data> {
  data?: Data | null;
  errors?: Array<{ extensions?: { code?: string } }>;
}

const ask = async <Data>(url: string, query: string, variables: Variables, timeLimit: number) => {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new Error(`No answer in ${timeLimit} ms`));
  }, timeLimit);

  try {
    const response = await fetch(url, {
      method: 'POST',
      // Nothing of the visitor's request goes along: the CDN shares the answer with everyone.
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
    });
    const { data, errors } = (await response.json()) as Answer<Data>;

    // Errors can come with data that lacks what failed; the CDN must not keep that.
    if (errors?.length) {
      throw new GraphqlError(
        response.status,
        errors.map(({ extensions }) => extensions?.code ?? 'no code'),
      );
    }
    if (!data) throw new Error(`Answer ${response.status} without data`);
    return data;
  } finally {
    clearTimeout(timer);
  }
};

/** Throws unless the API answers in time and without errors. */
export const askApi = async <Data>(query: string, variables: Variables = {}, timeLimit = TIME_LIMIT_MS) =>
  // HTML_API_URL is for running the built site or a script against another API; no deployment sets it.
  await ask<Data>(process.env.HTML_API_URL ?? API_URL, query, variables, timeLimit);

/** Throws unless Strapi, which holds the Journal, answers in time and without errors. */
export const askStrapi = async <Data>(query: string, variables: Variables = {}, timeLimit = TIME_LIMIT_MS) =>
  await ask<Data>(STRAPI_URL, query, variables, timeLimit);
