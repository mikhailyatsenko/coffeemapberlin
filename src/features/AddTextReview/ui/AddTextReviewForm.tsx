import clsx from 'clsx';
import React from 'react';
import { RegularButton } from 'shared/ui/RegularButton';
import { ReviewPhotoPicker } from '../components/ReviewPhotoPicker';
import { useReviewForm } from '../model';
import { type AddTextReviewFormProps } from '../types';
import cls from './AddTextReviewForm.module.scss';

export const AddTextReviewForm: React.FC<AddTextReviewFormProps> = (formProps) => {
  const {
    placeId,
    isEditing = false,
    initialValue = '',
    reviewId: _reviewId,
    photoNumbers: _photoNumbers,
    onSubmitted: _onSubmitted,
    onCancel: _onCancel,
    className,
    ...props
  } = formProps;
  const {
    text,
    textareaRef,
    changeText,
    isTextRequired,
    photoPicker,
    uploadProgress,
    isSubmitting,
    isUploading,
    isBusy,
    canSubmit,
    error,
    handleSubmit,
    handleCancel,
    cancelSubmit,
  } = useReviewForm(formProps);

  // Generate unique IDs for accessibility
  const textareaId = `review-text-${placeId}`;
  const errorId = `review-error-${placeId}`;
  const imagesId = `review-images-${placeId}`;

  const getSubmitLabel = () => {
    if (isUploading) return `Uploading photos... ${uploadProgress}%`;
    if (isSubmitting) return 'Sending review ...';
    return isEditing ? 'Update review' : 'Submit review';
  };

  return (
    <form className={clsx(cls.container, className)} onSubmit={handleSubmit} {...props}>
      <fieldset>
        <legend className="sr-only">Review Form</legend>

        <div className={cls.textareaContainer}>
          <label htmlFor={textareaId} className={cls.textareaLabel}>
            {isEditing ? 'Edit your review' : 'Write your review'}
            {isTextRequired && (
              <span className={cls.required} aria-label="required">
                *
              </span>
            )}
          </label>
          <textarea
            id={textareaId}
            disabled={isSubmitting}
            ref={textareaRef}
            className={cls.textarea}
            value={text}
            onChange={(e) => {
              changeText(e.target.value);
            }}
            maxLength={1000}
            placeholder={initialValue ? 'Edit your review...' : 'Write your review...'}
            rows={4}
            aria-describedby={`${errorId} ${imagesId}`}
            aria-required={isTextRequired}
            aria-invalid={error ? 'true' : 'false'}
          />
          <div className={cls.bottomArea}>
            <ReviewPhotoPicker {...photoPicker} isProcessing={isBusy} />

            <div className={cls.characterCount}>{text.length}/1000 characters</div>
          </div>
        </div>

        {error && (
          <div id={errorId} className={cls.error} role="alert" aria-live="polite">
            {error}
          </div>
        )}

        <div className={cls.actions}>
          {isEditing && (
            <RegularButton variant="ghost" theme="neutral" type="button" disabled={isBusy} onClick={handleCancel}>
              Cancel
            </RegularButton>
          )}
          {isSubmitting && (
            <RegularButton
              variant="outline"
              theme="error"
              type="button"
              onClick={cancelSubmit}
              aria-label="Cancel submission and photo upload"
            >
              Cancel Upload
            </RegularButton>
          )}
          <RegularButton
            type="submit"
            variant="solid"
            disabled={!canSubmit}
            aria-describedby={isSubmitting ? 'loading-status' : undefined}
          >
            {getSubmitLabel()}
          </RegularButton>
        </div>

        {isSubmitting && (
          <div id="loading-status" className="sr-only" aria-live="polite">
            {isUploading ? `Processing photos... ${uploadProgress}%` : 'Submitting review...'}
          </div>
        )}
      </fieldset>
    </form>
  );
};
