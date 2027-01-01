import { type FocusEvent, useCallback, useEffect, useRef, useState } from 'react';

/** A menu under a button: closes with Escape and a press or the focus outside, and gives the focus back to the button. */
export const useMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setIsOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    const handlePointerDown = ({ target }: PointerEvent) => {
      if (rootRef.current?.contains(target as Node)) return;
      setIsOpen(false);
      // The browser moves the focus only after this event: to what was pressed, or nowhere.
      setTimeout(() => {
        if (document.activeElement === document.body) buttonRef.current?.focus({ preventScroll: true });
      });
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen, close]);

  return {
    isOpen,
    rootRef,
    buttonRef,
    close,
    toggle: () => {
      setIsOpen(!isOpen);
    },
    /** Nothing takes the focus when it leaves the page, as for the browser's own question. */
    handleBlur: ({ relatedTarget }: FocusEvent) => {
      if (relatedTarget && !rootRef.current?.contains(relatedTarget)) setIsOpen(false);
    },
  };
};
