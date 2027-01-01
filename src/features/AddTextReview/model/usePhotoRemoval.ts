import { useMemo, useState } from 'react';
import { getReviewPhotos } from 'shared/lib/reviewPhotos';
import { type AddTextReviewFormProps } from '../types';

type PhotoRemovalParams = Pick<AddTextReviewFormProps, 'placeId' | 'isEditing' | 'reviewId'> & {
  photoNumbers: number[];
};

/** The Photos a Review has while it is being edited, and which of them the person marked for removal. */
export const usePhotoRemoval = ({ placeId, isEditing, reviewId, photoNumbers }: PhotoRemovalParams) => {
  const [markedNumbers, setMarkedNumbers] = useState<number[]>([]);

  const savedPhotos = useMemo(
    () =>
      isEditing && reviewId
        ? getReviewPhotos(placeId, reviewId, photoNumbers).map((photo) => ({
            ...photo,
            isMarkedForRemoval: markedNumbers.includes(photo.photoNumber),
          }))
        : [],
    [isEditing, placeId, reviewId, photoNumbers, markedNumbers],
  );
  const removedPhotoNumbers = savedPhotos.flatMap((photo) => (photo.isMarkedForRemoval ? [photo.photoNumber] : []));

  const toggleRemoval = (photoNumber: number) => {
    setMarkedNumbers((numbers) =>
      numbers.includes(photoNumber) ? numbers.filter((number) => number !== photoNumber) : [...numbers, photoNumber],
    );
  };

  const resetRemoval = () => {
    setMarkedNumbers([]);
  };

  return {
    savedPhotos,
    removedPhotoNumbers,
    /** The Photos that will be left: a marked one frees its place at once. */
    keptPhotoNumbers: photoNumbers.filter((number) => !removedPhotoNumbers.includes(number)),
    toggleRemoval,
    resetRemoval,
  };
};
