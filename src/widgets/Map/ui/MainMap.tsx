import { type MainMapProps } from 'widgets/Map/types';
import { LoadMap } from 'features/LoadMap';
import cls from './MainMap.module.scss';

export const MainMap = (props: MainMapProps) => {
  return (
    <div className={cls.map}>
      <LoadMap {...props} />
    </div>
  );
};
