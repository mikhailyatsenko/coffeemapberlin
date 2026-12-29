// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { COLLECTION_INTROS } from '../../src/shared/constants/collectionIntros.js';
import { PUBLISHED_COLLECTIONS, type PublishedCollection } from '../../src/shared/constants/collections.js';
import { reportOnIntros } from './introReport.js';

vi.mock('../../src/shared/constants/collections.js', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  PUBLISHED_COLLECTIONS: [],
}));
vi.mock('../../src/shared/constants/collectionIntros.js', () => ({ COLLECTION_INTROS: {} }));

const STRAPI = 'https://cms.3welle.com/graphql';

const fetchMock = vi.fn<typeof fetch>();

const publish = (...collections: PublishedCollection[]) => {
  PUBLISHED_COLLECTIONS.push(...collections);
};

const places = (count: number) => Array.from({ length: count }, (_, index) => `p${index}`);

/** The API has another code for an id that can't be one. */
const missing = (id: string) =>
  Response.json({
    data: null,
    errors: [{ extensions: { code: id === 'malformed' ? 'BAD_USER_INPUT' : 'NOT_FOUND' } }],
  });

/** `collections` holds the ids of the open Places by Ortsteil and theme id, `others` the status of Places outside them. */
const sourcesHave = (data: {
  collections?: Record<string, string[]>;
  others?: Record<string, string>;
  articles?: string[];
}) => {
  fetchMock.mockImplementation(async (url, init) => {
    const { variables } = JSON.parse(init?.body as string) as {
      variables: { ortsteil: string; theme: string; placeId?: string; start: number; limit: number };
    };
    if (url === STRAPI) {
      const slugs = (data.articles ?? []).slice(variables.start, variables.start + variables.limit);
      return Response.json({ data: { articles: slugs.map((slug) => ({ slug })) } });
    }
    if (variables.placeId) {
      const businessStatus = data.others?.[variables.placeId];
      if (!businessStatus) return missing(variables.placeId);
      return Response.json({
        data: { place: { id: variables.placeId, geometry: { coordinates: [13, 52] }, properties: { businessStatus } } },
      });
    }
    const ids = data.collections?.[`${variables.ortsteil}/${variables.theme}`] ?? [];
    return Response.json({ data: { collection: { places: ids.map((id) => ({ id })) }, collections: [] } });
  });
};

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  PUBLISHED_COLLECTIONS.length = 0;
  Object.keys(COLLECTION_INTROS).forEach((key) => {
    Reflect.deleteProperty(COLLECTION_INTROS, key);
  });
});

describe('the Places named in the intros', () => {
  it('are each fine, closed, missing or not in this Collection, drafts included', async () => {
    publish({ ortsteil: 'kreuzberg', theme: 'breakfast-brunch' });
    Object.assign(COLLECTION_INTROS, {
      'kreuzberg/breakfast-brunch': [
        'Go to ',
        { placeId: 'p0', name: 'Open' },
        ' or ',
        { placeId: 'gone', name: 'Gone' },
        ' or ',
        { placeId: 'malformed', name: 'Mistyped' },
        '.',
      ],
      'mitte/work': [
        { placeId: 'shut', name: 'Shut' },
        ', ',
        { placeId: 'paused', name: 'Paused' },
        ', ',
        { placeId: 'moved', name: 'Moved' },
      ],
    });
    sourcesHave({
      collections: { 'kreuzberg/breakfastBrunch': places(8), 'mitte/work': places(9) },
      others: { shut: 'CLOSED_PERMANENTLY', paused: 'CLOSED_TEMPORARILY', moved: 'OPERATIONAL' },
    });

    const { text, exitCode } = await reportOnIntros();

    expect(text).toBe(
      [
        '/cafes/mitte/work (not published), 9 Places',
        '  ✗ Shut (/place/shut): permanently closed',
        '  ✗ Paused (/place/paused): temporarily closed',
        '  ✗ Moved (/place/moved): not in this Collection',
        '/cafes/kreuzberg/breakfast-brunch, 8 Places',
        '  ✓ Open (/place/p0): fine',
        '  ✗ Gone (/place/gone): missing',
        '  ✗ Mistyped (/place/malformed): missing',
        '',
        'Problems: 5.',
      ].join('\n'),
    );
    expect(exitCode).toBe(1);
  });
});

describe('a published Collection', () => {
  it('is a problem with 7 Places, but not with 8; one not published yet may be small', async () => {
    publish({ ortsteil: 'mitte', theme: 'work' }, { ortsteil: 'mitte', theme: 'dog-friendly' });
    Object.assign(COLLECTION_INTROS, { 'kreuzberg/work': ['A draft.'] });
    sourcesHave({
      collections: { 'mitte/work': places(7), 'mitte/dogFriendly': places(8), 'kreuzberg/work': places(3) },
    });

    const { text, exitCode } = await reportOnIntros();

    expect(text).toBe(
      [
        '/cafes/mitte/work, 7 Places',
        '  ✗ fewer than 8 Places: hidden from search and links',
        '/cafes/mitte/dog-friendly, 8 Places',
        '/cafes/kreuzberg/work (not published), 3 Places',
        '',
        'Problems: 1.',
      ].join('\n'),
    );
    expect(exitCode).toBe(1);
  });

  it('names Articles that exist, or that no longer do', async () => {
    publish({ ortsteil: 'mitte', theme: 'work', articles: ['flat-white', 'deleted'] });
    sourcesHave({ collections: { 'mitte/work': places(8) }, articles: ['espresso', 'flat-white'] });

    const { text, exitCode } = await reportOnIntros();

    expect(text).toContain('  ✓ Article flat-white: fine\n  ✗ Article deleted: missing\n\nProblems: 1.');
    expect(exitCode).toBe(1);
  });
});

describe('no full answer', () => {
  const unreachable = async () => await Promise.reject(new TypeError('fetch failed'));
  const failure = async () =>
    Response.json({ data: null, errors: [{ extensions: { code: 'INTERNAL_SERVER_ERROR' } }] }, { status: 500 });

  /** The request that `isFailing` picks gets `answer`; the rest are answered as usual. */
  const failOn = (isFailing: (url: unknown, body: string) => boolean, answer: () => Promise<Response>) => {
    const usual = fetchMock.getMockImplementation();
    fetchMock.mockImplementation(async (url, init) =>
      isFailing(url, init?.body as string) || !usual ? await answer() : await usual(url, init),
    );
  };

  beforeEach(() => {
    publish({ ortsteil: 'mitte', theme: 'work', articles: ['flat-white'] });
    Object.assign(COLLECTION_INTROS, { 'mitte/work': [{ placeId: 'gone', name: 'Gone' }] });
    sourcesHave({ collections: { 'mitte/work': places(8) }, articles: ['flat-white'] });
  });

  it.each<[string, () => Promise<Response>, string]>([
    ['cannot be reached', unreachable, 'fetch failed'],
    ['reports an error', failure, 'Answer 500 with errors: INTERNAL_SERVER_ERROR'],
  ])('is said plainly, without a word about the Places, when the API %s', async (_, answer, reason) => {
    failOn((url) => url !== STRAPI, answer);

    expect(await reportOnIntros()).toEqual({
      text: `The API can't be reached or answered with an error, so the check wasn't finished: ${reason}`,
      exitCode: 2,
    });
  });

  it('is asked for again, so a passing failure changes nothing', async () => {
    Object.assign(COLLECTION_INTROS, { 'mitte/work': [{ placeId: 'p1', name: 'One' }] });
    fetchMock.mockImplementationOnce(unreachable).mockImplementationOnce(failure);

    const { text, exitCode } = await reportOnIntros();

    expect(text).toMatch(/\n\nNo problems\.$/);
    expect(exitCode).toBe(0);
  });

  it('is given up after three tries', async () => {
    failOn((url) => url !== STRAPI, unreachable);

    expect((await reportOnIntros()).exitCode).toBe(2);
    expect(fetchMock.mock.calls.filter(([url]) => url !== STRAPI)).toHaveLength(3);
  });

  it('is not a missing Place when only the question about that Place fails', async () => {
    failOn((_url, body) => body.includes('placeId'), failure);

    const { text, exitCode } = await reportOnIntros();

    expect(text).toContain("The API can't be reached");
    expect(text).not.toContain('missing');
    expect(exitCode).toBe(2);
  });

  it('is not a missing Article when Strapi cannot be reached', async () => {
    failOn((url) => url === STRAPI, unreachable);

    expect(await reportOnIntros()).toEqual({
      text: "Strapi can't be reached or answered with an error, so the check wasn't finished: fetch failed",
      exitCode: 2,
    });
  });
});

describe('without problems', () => {
  it('ends without an error, and leaves Strapi alone when no Article is named', async () => {
    publish({ ortsteil: 'mitte', theme: 'work' });
    Object.assign(COLLECTION_INTROS, { 'mitte/work': [{ placeId: 'p1', name: 'One' }] });
    sourcesHave({ collections: { 'mitte/work': places(8) } });

    const { text, exitCode } = await reportOnIntros();

    expect(text).toMatch(/\n\nNo problems\.$/);
    expect(exitCode).toBe(0);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['https://api.3welle.com/coffee']);
  });

  it('says that there is nothing to check yet', async () => {
    expect(await reportOnIntros()).toEqual({
      text: 'No intros and no published Collections: nothing to check.',
      exitCode: 0,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
