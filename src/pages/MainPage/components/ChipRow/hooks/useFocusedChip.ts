import { type RefObject, useCallback, useEffect } from 'react';

/**
 * Brings the whole chip that has the focus into sight, from under the fade too. The browser itself leaves one that is
 * partly in sight where it is, and shows the middle of one that is too wide. Only for the keyboard: under a mouse the
 * chip would move away before the click ends.
 */
export const useFocusedChip = (rowRef: RefObject<HTMLElement | null>, chipsCount: number) => {
  const showFocusedChip = useCallback(() => {
    const row = rowRef.current;
    const chip = document.activeElement;
    if (!row || !(chip instanceof HTMLElement) || !row.contains(chip) || !chip.matches(':focus-visible')) return;
    const fadeWidth = parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
    const isTooWide = chip.offsetWidth > row.clientWidth - 2 * fadeWidth;
    chip.scrollIntoView({ block: 'nearest', inline: isTooWide ? 'start' : 'nearest' });
  }, [rowRef]);

  // The others move when one goes, as a removed Filter does.
  useEffect(showFocusedChip, [showFocusedChip, chipsCount]);

  return showFocusedChip;
};
