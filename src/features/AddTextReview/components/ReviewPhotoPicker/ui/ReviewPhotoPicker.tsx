import { useRef } from 'react';
import { type Photo } from 'shared/lib/photoUpload';
import { PhotoThumbnails, type SavedPhoto } from 'shared/ui/PhotoThumbnails';
import { RegularButton } from 'shared/ui/RegularButton';

interface ReviewPhotoPickerProps {
  /** The picked Photos. */
  photos: Photo[];
  /** The Photos the Review has, when it is being edited. */
  savedPhotos: SavedPhoto[];
  /** How many more Photos fit. */
  room: number;
  notice: string | null;
  onAdd: (files: File[]) => Promise<void>;
  onRemove: (id: string) => void;
  onRemoveAll: () => void;
  onToggleRemoval: (photoNumber: number) => void;
  isProcessing: boolean;
}

/** Picks Photos for the Review form and shows them, after those the Review has, until the form saves the change. */
export const ReviewPhotoPicker: React.FC<ReviewPhotoPickerProps> = ({
  photos,
  savedPhotos,
  room,
  notice,
  onAdd,
  onRemove,
  onRemoveAll,
  onToggleRemoval,
  isProcessing,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const hasThumbnails = photos.length > 0 || savedPhotos.length > 0;
  const removeAllLabel = savedPhotos.length ? 'Remove all new' : 'Remove all';

  const handlePick = () => {
    inputRef.current?.click();
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    // Lets the same file be picked again after it was removed.
    e.target.value = '';
    if (files.length) void onAdd(files);
  };

  return (
    <div role="group" aria-label="Review Photos">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={onChange}
        style={{ display: 'none' }}
        aria-label="Upload photos for review"
      />

      {hasThumbnails && (
        <PhotoThumbnails
          photos={photos}
          savedPhotos={savedPhotos}
          onToggleRemoval={onToggleRemoval}
          onRemove={onRemove}
          onAddMore={room > 0 ? handlePick : undefined}
          disabled={isProcessing}
        >
          {photos.length > 0 && (
            <RegularButton
              leftIcon={<span aria-hidden="true">❌</span>}
              onClick={onRemoveAll}
              variant="ghost"
              size="sm"
              aria-label={`${removeAllLabel} photos`}
              disabled={isProcessing}
            >
              {removeAllLabel}
            </RegularButton>
          )}
        </PhotoThumbnails>
      )}

      {!hasThumbnails && room > 0 && (
        <RegularButton
          leftIcon={<span aria-hidden="true">📎</span>}
          size="sm"
          variant="ghost"
          onClick={handlePick}
          disabled={isProcessing}
          aria-label={`Add photos to review (up to ${room} allowed)`}
        >
          <b>Add photos</b> (up to {room})
        </RegularButton>
      )}

      <p role="status" style={{ margin: 0 }}>
        {notice}
      </p>
    </div>
  );
};
