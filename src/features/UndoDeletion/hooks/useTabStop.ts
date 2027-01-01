import { type RefObject, useEffect } from 'react';

/**
 * The toast is the last thing in the document, too far to reach with Tab in its few seconds. So the first Tab from
 * where the focus is when `id` appears goes to the button, and the next one goes back. If that place is gone with its
 * page, the first Tab from anywhere does.
 */
export const useTabStop = (buttonRef: RefObject<HTMLButtonElement | null>, id: number | undefined) => {
  useEffect(() => {
    if (id === undefined) return;
    const start = document.activeElement;
    let returnTo: Element | null = null;

    const handleKeyDown = (event: KeyboardEvent) => {
      const button = buttonRef.current;
      if (event.key !== 'Tab' || !button) return;
      const { activeElement } = document;
      if (activeElement === button) {
        document.removeEventListener('keydown', handleKeyDown);
        if (!(returnTo instanceof HTMLElement) || !returnTo.isConnected || returnTo === document.body) return;
        event.preventDefault();
        returnTo.focus();
      } else if (!event.shiftKey && (activeElement === start || !start?.isConnected)) {
        event.preventDefault();
        returnTo = activeElement;
        button.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [buttonRef, id]);
};
