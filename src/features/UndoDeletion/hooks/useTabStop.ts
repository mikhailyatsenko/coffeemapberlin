import { type RefObject, useEffect } from 'react';

/**
 * The toast is the last thing in the document, too far to reach with Tab in its few seconds. So the first Tab from
 * where the focus is when `id` appears goes to the button, and the next one goes back.
 */
export const useTabStop = (buttonRef: RefObject<HTMLButtonElement | null>, id: number | undefined) => {
  useEffect(() => {
    if (id === undefined) return;
    const start = document.activeElement;
    if (!(start instanceof HTMLElement) || start === document.body) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const button = buttonRef.current;
      if (event.key !== 'Tab' || !button) return;
      const { activeElement } = document;
      if (activeElement === start && !event.shiftKey) {
        event.preventDefault();
        button.focus();
      } else if (activeElement === button && start.isConnected) {
        event.preventDefault();
        document.removeEventListener('keydown', handleKeyDown);
        start.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [buttonRef, id]);
};
