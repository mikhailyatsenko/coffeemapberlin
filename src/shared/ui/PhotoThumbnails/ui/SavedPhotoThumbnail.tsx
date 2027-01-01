import clsx from 'clsx';
import { type ReviewPhoto } from 'shared/lib/reviewPhotos';
import styles from './PhotoThumbnails.module.scss';

export interface SavedPhoto extends Pick<ReviewPhoto, 'photoNumber' | 'thumbnailUrl'> {
  /** Whether it goes when the change is saved. */
  isMarkedForRemoval: boolean;
}

interface SavedPhotoThumbnailProps {
  photo: SavedPhoto;
  /** Its place in the list, from 1: what the person counts, unlike its number. */
  position: number;
  onToggleRemoval?: (photoNumber: number) => void;
  disabled: boolean;
}

/** A Photo the server has; marked for removal, it stays in its place, faded, with "Undo" on it. */
export const SavedPhotoThumbnail = ({ photo, position, onToggleRemoval, disabled }: SavedPhotoThumbnailProps) => {
  const { photoNumber, thumbnailUrl, isMarkedForRemoval } = photo;
  return (
    <li className={clsx(styles.imageItem, isMarkedForRemoval && styles.marked)}>
      <div className={styles.imageWrapper}>
        <img
          className={styles.thumbnail}
          src={thumbnailUrl}
          alt={`Photo ${position}${isMarkedForRemoval ? ', will be removed' : ''}`}
        />
        {onToggleRemoval && (
          // One button for both, so that the keyboard focus stays on it.
          <button
            className={isMarkedForRemoval ? styles.undoButton : styles.removeButton}
            type="button"
            onClick={() => {
              onToggleRemoval(photoNumber);
            }}
            disabled={disabled}
            aria-label={isMarkedForRemoval ? `Undo removing photo ${position}` : `Remove photo ${position}`}
          >
            {isMarkedForRemoval ? 'Undo' : <span aria-hidden="true">✕</span>}
          </button>
        )}
      </div>
    </li>
  );
};
