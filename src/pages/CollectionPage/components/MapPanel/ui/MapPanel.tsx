import { type PlacesMapProps } from '../../PlacesMap';
import { usePlacesMap } from '../model/usePlacesMap';
import cls from './MapPanel.module.scss';

/** The map, or in its place why it isn't there. */
export const MapPanel = ({ places, onPlaceOpen }: Pick<PlacesMapProps, 'places' | 'onPlaceOpen'>) => {
  const { PlacesMap, status, onLoad, onFail } = usePlacesMap();

  if (status === 'failed') {
    return (
      <p role="alert" className={cls.error}>
        Couldn’t load the map. All the Places are in the list below.
      </p>
    );
  }
  return (
    <div className={cls.map}>
      {PlacesMap && <PlacesMap places={places} onPlaceOpen={onPlaceOpen} onLoad={onLoad} onFail={onFail} />}
      {status === 'loading' && (
        <p role="status" className={cls.loading}>
          Loading the map…
        </p>
      )}
    </div>
  );
};
