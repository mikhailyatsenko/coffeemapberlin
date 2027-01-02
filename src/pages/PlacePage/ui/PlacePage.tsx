import { type ReactElement } from 'react';
import { useParams } from 'react-router-dom';
import { DetailedPlace } from 'widgets/DetailedPlace';

interface PlacePageProps {
  /** Shown when there is no such Place. */
  notFound: ReactElement;
}

const PlacePage = ({ notFound }: PlacePageProps) => {
  const { id } = useParams<{ id: string }>();
  // The key starts each Place afresh: nothing typed or opened for one turns up on another.
  return <DetailedPlace key={id} placeId={id ?? ''} notFound={notFound} />;
};

export default PlacePage;
