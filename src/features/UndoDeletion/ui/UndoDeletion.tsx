import clsx from 'clsx';
import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { holdDeletion, releaseDeletion, undoDeletion, usePendingDeletionsStore } from 'shared/stores/pendingDeletions';
import { useTabStop } from '../hooks/useTabStop';
import cls from './UndoDeletion.module.scss';

/** How long the toast takes to fade away, as in the styles. */
const LEAVE_MS = 200;

/** Says that a Rating or a Review is gone and offers to undo it, for as long as the deletion waits to be sent. */
export const UndoDeletion = () => {
  const waiting = usePendingDeletionsStore((s) => s.deletions.find(({ status }) => status === 'waiting'));
  const id = waiting?.id;
  const message = waiting?.deleteOptions === 'deleteRating' ? 'Rating removed' : 'Review deleted';
  const buttonRef = useRef<HTMLButtonElement>(null);
  useTabStop(buttonRef, id);

  useEffect(() => {
    if (id === undefined) return;
    const presence = { pointer: false, focus: false };
    const holdWhilePresent = (change: Partial<typeof presence>) => {
      Object.assign(presence, change);
      if (presence.pointer || presence.focus) holdDeletion();
      else releaseDeletion();
    };
    const toastId = toast.custom(
      ({ visible }) => (
        <div
          className={clsx(cls.toast, !visible && cls.leaving)}
          // Pointer events: after a tap the mouse would seem to stay there.
          onPointerEnter={() => {
            holdWhilePresent({ pointer: true });
          }}
          onPointerLeave={() => {
            holdWhilePresent({ pointer: false });
          }}
          onFocus={() => {
            holdWhilePresent({ focus: true });
          }}
          onBlur={() => {
            holdWhilePresent({ focus: false });
          }}
        >
          {message}
          <button ref={visible ? buttonRef : undefined} type="button" className={cls.undo} onClick={undoDeletion}>
            Undo
          </button>
        </div>
      ),
      // The deletion has the time, and takes the toast away.
      { duration: Number.POSITIVE_INFINITY, removeDelay: LEAVE_MS },
    );
    return () => {
      toast.dismiss(toastId);
    };
  }, [id, message]);

  return (
    // Always present, so that screen readers announce what appears in it.
    <div role="status" className="sr-only">
      {waiting && <span key={id}>{message}</span>}
    </div>
  );
};
