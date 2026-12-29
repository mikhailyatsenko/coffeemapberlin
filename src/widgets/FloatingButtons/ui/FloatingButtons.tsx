import { ShowFavoritePlaces } from 'features/ShowFavoritePlaces';
import { MAP_BUTTON, MAP_COVER } from 'shared/lib/mapCover';

import cls from './FloatingButtons.module.scss';

interface FloatingButtonsProps {
  favoritesQuantity: number;
  showFavorites: boolean;
}

export const FloatingButtons = ({ favoritesQuantity, showFavorites }: FloatingButtonsProps) => {
  const containerClassName = `${cls.container} ${favoritesQuantity > 0 && !showFavorites ? cls.slideLeft : ''} ${favoritesQuantity > 0 && showFavorites ? cls.appearEffect : ''}`;

  return (
    // The heart is small; the note that only Favorites are shown can hide some of them.
    <div className={containerClassName} {...(showFavorites ? MAP_COVER : MAP_BUTTON)}>
      {favoritesQuantity > 0 && (
        <ShowFavoritePlaces favoritesQuantity={favoritesQuantity} showFavorites={showFavorites} />
      )}
    </div>
  );
};
