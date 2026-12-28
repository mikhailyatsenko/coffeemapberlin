import { useParams } from 'react-router-dom';
import { findCollection } from 'shared/lib/collections';
import { CollectionContent } from '../components/CollectionContent';
import { type CollectionPageProps } from '../types';

/** Every Place of one Collection, at /cafes/<ortsteil>/<theme>. */
export const CollectionPage = ({ notFound }: CollectionPageProps) => {
  const { ortsteil, theme } = useParams<{ ortsteil: string; theme: string }>();
  const collection = findCollection(ortsteil, theme);

  // The key starts each Collection afresh: at the top, with its intro folded and a view of its own.
  return collection ? <CollectionContent key={collection.path} collection={collection} /> : notFound;
};
