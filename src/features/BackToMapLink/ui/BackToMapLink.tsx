import { Link, type LinkProps } from 'react-router-dom';
import { MAP_RETURN } from 'shared/lib/mapAddress';
import { useLastMapStore } from 'shared/stores/lastMap';

type BackToMapLinkProps = Omit<LinkProps, 'to' | 'state'>;

/** Leads to the main page as it was left, or to the plain one when it hasn't been open yet. */
export const BackToMapLink = (props: BackToMapLinkProps) => {
  const path = useLastMapStore((state) => state.path);
  return <Link {...props} to={path} state={MAP_RETURN} />;
};
