import { type ReactElement } from 'react';
import { useParams } from 'react-router-dom';
import { DetailedPlace } from 'widgets/DetailedPlace';

interface PlacePageProps {
  /** Shown when there is no such Place. */
  notFound: ReactElement;
}

const PlacePage = ({ notFound }: PlacePageProps) => {
  const { id } = useParams<{ id: string }>();
  return <DetailedPlace placeId={id ?? ''} notFound={notFound} />;
};

export default PlacePage;
