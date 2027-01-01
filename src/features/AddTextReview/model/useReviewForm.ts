import { debounce } from 'lodash-es';
import { useEffect, useMemo, useRef, useState } from 'react';
import { isUploadable, MAX_PHOTOS, usePhotoUpload } from 'shared/lib/photoUpload';
import { getReviewPhotos } from 'shared/lib/reviewPhotos';
import { type AddTextReviewFormProps } from '../types';
import { useAddTextReviewDraftStore } from './draftStore';
import { useSubmitReview } from './useSubmitReview';

/** One array for every render, so that nothing seems to have changed. */
const NO_PHOTOS: number[] = [];

/**
 * What the person is changing in their Review: the Review text, Photos marked for removal and Photos picked.
 * Nothing is sent until they submit it.
 */
export const useReviewForm = ({
  placeId,
  isEditing = false,
  reviewId,
  initialValue = '',
  photoNumbers = NO_PHOTOS,
  onSubmitted,
  onCancel,
}: AddTextReviewFormProps) => {
  const draftText = useAddTextReviewDraftStore((s) => s.draftsByPlaceId[placeId] ?? '');
  const setDraft = useAddTextReviewDraftStore((s) => s.setDraft);
  const [text, setText] = useState(initialValue || draftText);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [markedNumbers, setMarkedNumbers] = useState(NO_PHOTOS);
  const [isUndoRefused, setIsUndoRefused] = useState(false);
  const removedPhotoNumbers = isEditing ? markedNumbers.filter((number) => photoNumbers.includes(number)) : NO_PHOTOS;
  const photoUpload = usePhotoUpload(photoNumbers.filter((number) => !removedPhotoNumbers.includes(number)));
  const { photos, room, roomNotice, isPreparing, isUploading } = photoUpload;

  /** The form can stay on the page after an edit: a Review without Review text is still offered one. */
  const resetPhotos = () => {
    if (!isEditing) return;
    setMarkedNumbers(NO_PHOTOS);
    setIsUndoRefused(false);
    photoUpload.removeAll();
  };

  const {
    submit,
    cancel: cancelSubmit,
    isSubmitting,
    error,
    setError,
  } = useSubmitReview({
    placeId,
    reviewId,
    photoNumbers,
    uploadPhotos: photoUpload.uploadPending,
    onSubmitted: () => {
      resetPhotos();
      onSubmitted?.();
    },
  });
  // Also waits for picked Photos to finish downscaling: they would miss the upload.
  const isBusy = isSubmitting || isPreparing;

  const debouncedSetDraft = useMemo(
    () =>
      debounce((value: string) => {
        setDraft(placeId, value);
      }, 800),
    [placeId, setDraft],
  );

  useEffect(() => {
    // If editing existing text, prefer initialValue; otherwise, load draft
    setText(initialValue || draftText);
  }, [initialValue, draftText]);

  useEffect(() => {
    if (!isEditing) return;
    // Focus and move caret to end only when editing
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      const len = el.value.length;
      try {
        el.setSelectionRange(len, len);
      } catch {}
    });
  }, [isEditing, initialValue]);

  useEffect(() => {
    return () => {
      debouncedSetDraft.cancel();
    };
  }, [debouncedSetDraft]);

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

  const uploadProgress = useMemo(() => {
    const uploadable = photos.filter(isUploadable);
    const saved = uploadable.filter((photo) => photo.status === 'saved');
    return uploadable.length ? Math.round((saved.length / uploadable.length) * 100) : 0;
  }, [photos]);

  const trimmed = text.trim();
  // Emptying a text is no way to delete it. Without one there is nothing to keep, so the Photos alone will do.
  const isTextRequired = !isEditing || !!initialValue || !reviewId;
  const hasChanges =
    !isEditing || trimmed !== initialValue.trim() || removedPhotoNumbers.length > 0 || photos.some(isUploadable);
  const canSubmit = !isBusy && hasChanges && (!!trimmed || !isTextRequired);

  const changeText = (next: string) => {
    setText(next);
    // Clear error when user starts typing
    if (error) setError(null);
    if (!initialValue) debouncedSetDraft(next);
  };

  const toggleRemoval = (photoNumber: number) => {
    const isMarked = markedNumbers.includes(photoNumber);
    // Its place went to a new Photo meanwhile.
    const isRefused = isMarked && room === 0;
    setIsUndoRefused(isRefused);
    if (isRefused) return;
    setMarkedNumbers((numbers) =>
      isMarked ? numbers.filter((number) => number !== photoNumber) : [...numbers, photoNumber],
    );
  };

  const addPhotos = async (files: File[]) => {
    setIsUndoRefused(false);
    await photoUpload.add(files);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    // Now, or a draft still waiting to be kept would come back after the text is saved.
    debouncedSetDraft.flush();
    void submit({ text: trimmed, removedPhotoNumbers });
  };

  const handleCancel = () => {
    resetPhotos();
    setError(null);
    onCancel?.();
  };

  return {
    text,
    textareaRef,
    changeText,
    isTextRequired,
    photoPicker: {
      photos,
      savedPhotos,
      room,
      notice:
        isUndoRefused && room === 0
          ? `Remove a new photo first: ${MAX_PHOTOS} photos are the most allowed`
          : roomNotice,
      onAdd: addPhotos,
      onRemove: photoUpload.remove,
      onRemoveAll: photoUpload.removeAll,
      onToggleRemoval: toggleRemoval,
    },
    uploadProgress,
    isSubmitting,
    isUploading,
    isBusy,
    canSubmit,
    error,
    handleSubmit,
    handleCancel,
    cancelSubmit,
  };
};
