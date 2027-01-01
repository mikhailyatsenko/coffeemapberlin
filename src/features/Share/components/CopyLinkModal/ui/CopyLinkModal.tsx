import { useEffect, useId, useRef } from 'react';
import { Modal } from 'shared/ui/Modal';
import cls from './CopyLinkModal.module.scss';

interface CopyLinkModalProps {
  url: string;
  onClose: () => void;
}

/** An address to copy by hand, selected already. */
export const CopyLinkModal = ({ url, onClose }: CopyLinkModalProps) => {
  const titleId = useId();
  const fieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fieldRef.current?.focus();
    fieldRef.current?.select();
  }, []);

  return (
    <Modal onClose={onClose} closeOnEsc>
      <div className={cls.content} role="dialog" aria-labelledby={titleId}>
        <h2 id={titleId} className={cls.title}>
          Copy this link
        </h2>
        <input ref={fieldRef} className={cls.field} aria-label="Link" value={url} readOnly />
        <button type="button" className={cls.close} onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  );
};
