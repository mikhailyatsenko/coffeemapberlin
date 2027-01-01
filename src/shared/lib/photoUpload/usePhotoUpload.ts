import { useApolloClient } from '@apollo/client';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  UploadPlaceSuggestionPhotoAsAdminDocument,
  type UploadPlaceSuggestionPhotoAsAdminMutation,
  UploadPlaceSuggestionPhotoDocument,
  type UploadPlaceSuggestionPhotoMutation,
  UploadReviewImageDocument,
  type UploadReviewImageMutation,
} from 'shared/generated/graphql';
import { type GuestIdentity } from 'shared/lib/guest';
import { MAX_PHOTOS } from './constants';
import { fileToBase64 } from './fileToBase64';
import { getPhotoFailureReason } from './getPhotoFailureReason';
import { preparePhoto } from './preparePhoto';
import { isUploadable, type Photo, type PhotoFailureReason } from './types';

/**
 * Uploads Review Photos, or the Place photos of a Place suggestion (the suggester's or the admin's), through our own
 * server, one mutation per file.
 *
 * ImageKit's browser upload signature covers only token+expire, so a folder can
 * never be pinned down client-side; sending the bytes to our server is the only
 * way the path and the file names stay ours. The server also owns the image
 * counter, so a run that stops halfway leaves a Review with fewer Photos rather
 * than a Review whose counter points at files that were never uploaded.
 */

/**
 * Where the Photos go: a saved Review or a submitted Place suggestion under the person's identity, or a
 * pending Place suggestion under the admin's review link token (ADR 0002).
 */
export type UploadTarget = (
  | (({ reviewId: string } | { suggestionId: string }) & { guestCredentials: Partial<GuestIdentity> })
  | { suggestionId: string; adminToken: string }
) & {
  signal?: AbortSignal;
};

export interface UploadResult {
  saved: number;
  /** The stored paths of the Photos saved in this run, in order; only an admin upload returns them. */
  paths: string[];
  /** The numbers of all the Review's Photos after the last one saved; only an upload to a Review returns them. */
  photoNumbers?: number[];
  /** One reason per Photo that failed in this run. */
  failures: PhotoFailureReason[];
  aborted: boolean;
}

/**
 * The photos a person picked for one Review or Place suggestion, and their upload.
 * @param existing How many Photos it already has, as they count against its limit; for a Review, their numbers, so that
 *   a Photo uploaded here isn't counted again once it is among them.
 */
export const usePhotoUpload = (existing: number | number[]) => {
  const client = useApolloClient();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [roomNotice, setRoomNotice] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  // Files kept by a pick but still downscaling; they already take room.
  const [preparingCount, setPreparingCount] = useState(0);
  // The upload loop runs across renders and must see Photos added or updated since it started.
  const photosRef = useRef(photos);
  photosRef.current = photos;

  const [existingCount, existingNumbers] = typeof existing === 'number' ? [existing, []] : [existing.length, existing];
  const isCounted = ({ photoNumber }: Photo) => photoNumber !== undefined && existingNumbers.includes(photoNumber);
  const newCount = photos.filter((photo) => isUploadable(photo) && !isCounted(photo)).length;
  const room = Math.max(0, MAX_PHOTOS - existingCount - preparingCount - newCount);
  const isPreparing = preparingCount > 0;

  const update = (id: string, patch: Partial<Photo>) => {
    setPhotos((prev) => prev.map((photo) => (photo.id === id ? { ...photo, ...patch } : photo)));
  };

  /**
   * Keeps as many files as there is room for and downscales them.
   * @returns how many files it dropped, and the Photos it added: pending, or failed as `unreadable`.
   */
  const add = async (files: File[]): Promise<{ dropped: number; added: Photo[] }> => {
    const kept = files.slice(0, room);
    const dropped = files.length - kept.length;
    setRoomNotice(dropped > 0 ? `Only ${kept.length} more fit; the rest weren't added` : null);

    setPreparingCount((count) => count + kept.length);
    const prepared = await Promise.all(kept.map(preparePhoto));
    // Ahead of the render, so an upload started right after `add` sees them.
    photosRef.current = [...photosRef.current, ...prepared];
    setPhotos((prev) => [...prev, ...prepared]);
    setPreparingCount((count) => count - kept.length);

    return { dropped, added: prepared };
  };

  /** Removes a Photo that hasn't been uploaded. */
  const remove = (id: string) => {
    const photo = photosRef.current.find((p) => p.id === id);
    if (photo) URL.revokeObjectURL(photo.localUrl);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    setRoomNotice(null);
  };

  const removeAll = () => {
    photosRef.current.forEach((photo) => {
      URL.revokeObjectURL(photo.localUrl);
    });
    setPhotos([]);
    setRoomNotice(null);
  };

  /**
   * Uploads just these Photos: ones picked a moment ago, or a failed one again.
   * Sequential on purpose: the server keeps Photos in the order it accepts them.
   */
  const uploadPhotos = useCallback(
    async (ids: string[], target: UploadTarget): Promise<UploadResult> => {
      const { signal } = target;
      const result: UploadResult = { saved: 0, paths: [], failures: [], aborted: false };
      setIsUploading(true);

      for (const id of ids) {
        const file = photosRef.current.find((photo) => photo.id === id)?.file;
        if (!file) continue;

        if (signal?.aborted) {
          result.aborted = true;
          break;
        }

        update(id, { status: 'uploading', reason: undefined });
        let photoNumber: number | undefined;

        try {
          const fileBuffer = await fileToBase64(file);
          const context = { fetchOptions: { signal } };
          if ('adminToken' in target) {
            const { data } = await client.mutate<UploadPlaceSuggestionPhotoAsAdminMutation>({
              mutation: UploadPlaceSuggestionPhotoAsAdminDocument,
              variables: { id: target.suggestionId, token: target.adminToken, fileBuffer },
              context,
            });
            // Without its path the photo can't join the list, so it fails and can be retried.
            if (!data) throw new Error('The admin upload returned no path');
            result.paths.push(data.uploadPlaceSuggestionPhotoAsAdmin);
          } else if ('reviewId' in target) {
            const { data } = await client.mutate<UploadReviewImageMutation>({
              mutation: UploadReviewImageDocument,
              variables: { reviewId: target.reviewId, fileBuffer, ...target.guestCredentials },
              context,
            });
            result.photoNumbers = data?.uploadReviewImage.photoNumbers;
            // Ascending, and a new Photo always gets the highest number.
            photoNumber = result.photoNumbers?.[result.photoNumbers.length - 1];
          } else {
            await client.mutate<UploadPlaceSuggestionPhotoMutation>({
              mutation: UploadPlaceSuggestionPhotoDocument,
              variables: { suggestionId: target.suggestionId, fileBuffer, ...target.guestCredentials },
              context,
            });
          }
          update(id, { status: 'saved', photoNumber });
          result.saved += 1;
        } catch (error) {
          if (signal?.aborted) {
            // Aborts come only from leaving the upload (a cancelled submit closes the form), so this
            // Photo is never sent again, even though the server may have saved it before the abort landed.
            update(id, { status: 'pending' });
            result.aborted = true;
            break;
          }

          const reason = getPhotoFailureReason(error);
          update(id, { status: 'failed', reason });
          result.failures.push(reason);
        }
      }

      setIsUploading(false);
      return result;
    },
    [client],
  );

  /** Uploads every Photo waiting to upload. Saved Photos stay saved whatever happens to the rest. */
  const uploadPending = async (target: UploadTarget) =>
    await uploadPhotos(
      photosRef.current.filter((photo) => photo.status === 'pending').map((photo) => photo.id),
      target,
    );

  /** Fails the Photos about to upload, when their upload can't start at all. */
  const fail = (ids: string[], reason: PhotoFailureReason) => {
    setPhotos((prev) => prev.map((photo) => (ids.includes(photo.id) ? { ...photo, status: 'failed', reason } : photo)));
  };

  useEffect(
    () => () => {
      photosRef.current.forEach((photo) => {
        URL.revokeObjectURL(photo.localUrl);
      });
    },
    [],
  );

  return {
    photos,
    room,
    roomNotice,
    isPreparing,
    isUploading,
    add,
    remove,
    removeAll,
    uploadPending,
    uploadPhotos,
    fail,
  };
};

export type PhotoUpload = ReturnType<typeof usePhotoUpload>;
