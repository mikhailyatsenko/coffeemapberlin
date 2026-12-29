import { fetchCollection } from '../../api/_lib/collectionApi.js';
import { UNHURRIED_TIME_LIMIT_MS } from '../../api/_lib/graphql.js';
import { fetchArticleSlugs } from '../../api/_lib/journalApi.js';
import { fetchPlace } from '../../api/_lib/placeApi.js';
import { COLLECTION_INTROS, type IntroPlace } from '../../src/shared/constants/collectionIntros.js';
import { COLLECTION_THEMES, ORTSTEILE } from '../../src/shared/constants/collections.js';
import { MIN_PLACES_FOR_SEARCH } from '../../src/shared/constants/site.js';
import { findCollection, hasEnoughPlaces } from '../../src/shared/lib/collections/index.js';
import { getClosedMark } from '../../src/shared/lib/pageTags/index.js';
import { getCollectionPath, getPlacePath } from '../../src/shared/lib/paths/index.js';

/** A source gave no full answer, which says nothing about the Places or the Articles. */
class SourceError extends Error {}

const MAX_TRIES = 3;

/** Asks again when there is no full answer: a single request that hangs says nothing about the source. */
const answerOf = async <Data>(
  source: 'The API' | 'Strapi',
  ask: () => Promise<Data>,
  triesLeft = MAX_TRIES,
): Promise<Data> => {
  try {
    return await ask();
  } catch (error) {
    if (triesLeft > 1) return await answerOf(source, ask, triesLeft - 1);
    const reason = error instanceof Error ? error.message : String(error);
    throw new SourceError(
      `${source} can't be reached or answered with an error, so the check wasn't finished: ${reason}`,
    );
  }
};

interface Finding {
  isProblem: boolean;
  text: string;
}

/** Every Collection that is published or has an intro: one without the other is checked too. */
const getCollectionsToCheck = () =>
  ORTSTEILE.flatMap((ortsteil) =>
    COLLECTION_THEMES.flatMap((theme) => {
      const intro = COLLECTION_INTROS[`${ortsteil.slug}/${theme.slug}`];
      const published = findCollection(ortsteil.slug, theme.slug);
      if (!intro && !published) return [];
      // By id: a text can name a Place twice.
      const named = new Map<string, IntroPlace>();
      intro?.forEach((part) => {
        if (typeof part !== 'string') named.set(part.placeId, part);
      });
      return [
        {
          ortsteil,
          theme,
          isPublished: published !== null,
          namedPlaces: [...named.values()],
          articles: published?.articles ?? [],
        },
      ];
    }),
  );

type CollectionToCheck = ReturnType<typeof getCollectionsToCheck>[number];

/** What is wrong with a Place that isn't in the Collection's list, where the API keeps only open Places. */
const findProblem = async (placeId: string) => {
  const place = await answerOf('The API', async () => await fetchPlace(placeId, UNHURRIED_TIME_LIMIT_MS));
  if (!place) return 'missing';
  return getClosedMark(place.businessStatus)?.toLowerCase() ?? 'not in this Collection';
};

const checkCollection = async (
  { ortsteil, theme, isPublished, namedPlaces, articles }: CollectionToCheck,
  knownArticles: ReadonlySet<string>,
) => {
  const collection = await answerOf(
    'The API',
    async () => await fetchCollection({ ortsteil, theme }, UNHURRIED_TIME_LIMIT_MS),
  );
  const listed = new Set(collection.places.map(({ id }) => id));

  const findings: Finding[] = [];
  if (isPublished && !hasEnoughPlaces(listed.size)) {
    findings.push({
      isProblem: true,
      text: `fewer than ${MIN_PLACES_FOR_SEARCH} Places: hidden from search and links`,
    });
  }
  for (const { placeId, name } of namedPlaces) {
    const problem = listed.has(placeId) ? null : await findProblem(placeId);
    findings.push({ isProblem: problem !== null, text: `${name} (${getPlacePath(placeId)}): ${problem ?? 'fine'}` });
  }
  articles.forEach((slug) => {
    const exists = knownArticles.has(slug);
    findings.push({ isProblem: !exists, text: `Article ${slug}: ${exists ? 'fine' : 'missing'}` });
  });
  const path = getCollectionPath(ortsteil.slug, theme.slug);
  return { title: `${path}${isPublished ? '' : ' (not published)'}, ${listed.size} Places`, findings };
};

const checkCollections = async (collections: CollectionToCheck[]) => {
  const namesArticles = collections.some(({ articles }) => articles.length > 0);
  const knownArticles = new Set(namesArticles ? await answerOf('Strapi', fetchArticleSlugs) : []);

  const sections: Array<Awaited<ReturnType<typeof checkCollection>>> = [];
  // One at a time, to go easy on the API.
  for (const collection of collections) sections.push(await checkCollection(collection, knownArticles));
  return sections;
};

/**
 * Compares the intros and the published Collections of this working copy with the live data. The exit code is 1 when
 * something is wrong with them, 2 when the check couldn't be finished.
 */
export const reportOnIntros = async (): Promise<{ text: string; exitCode: number }> => {
  const collections = getCollectionsToCheck();
  if (collections.length === 0) {
    return { text: 'No intros and no published Collections: nothing to check.', exitCode: 0 };
  }

  try {
    const sections = await checkCollections(collections);
    const problems = sections.flatMap(({ findings }) => findings).filter(({ isProblem }) => isProblem).length;
    const lines = sections.flatMap(({ title, findings }) => [
      title,
      ...findings.map(({ isProblem, text }) => `  ${isProblem ? '✗' : '✓'} ${text}`),
    ]);
    return {
      text: [...lines, '', problems ? `Problems: ${problems}.` : 'No problems.'].join('\n'),
      exitCode: problems ? 1 : 0,
    };
  } catch (error) {
    if (error instanceof SourceError) return { text: error.message, exitCode: 2 };
    throw error;
  }
};
