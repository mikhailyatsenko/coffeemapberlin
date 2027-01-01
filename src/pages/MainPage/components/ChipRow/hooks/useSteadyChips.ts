import { type MouseEvent, type RefObject, useCallback, useLayoutEffect, useRef } from 'react';
import { getFadeWidth } from '../lib/getFadeWidth';

const getLeft = (element: Element) => element.getBoundingClientRect().left;

/** Scrolls the row just enough to bring the chip out of its edge and the fade there. */
const showChip = (row: HTMLElement, chip: Element) => {
  const fadeWidth = getFadeWidth(row);
  const left = getLeft(chip) - getLeft(row);
  const pastEnd = left + chip.getBoundingClientRect().width - (row.clientWidth - fadeWidth);
  if (left < fadeWidth) row.scrollLeft += left - fadeWidth;
  else if (pastEnd > 0) row.scrollLeft += Math.min(pastEnd, left - fadeWidth);
};

interface HeldChip {
  chip: Element;
  left: number;
  scrollLeft: number;
  /** Whether what the chip was pressed for takes time, as finding the person does. */
  isBusy: boolean;
}

/**
 * Keeps the row's chips where the person expects them when its content changes. After a press the chip stays under the
 * pointer, as far as the row can scroll, whatever came or went before it. After any other change, as when an address
 * opens, the pressed chips are in sight, the first above all; with none pressed the row is at its start.
 */
export const useSteadyChips = (rowRef: RefObject<HTMLElement | null>, contentKey: string, labelsKey?: string) => {
  /** How the row was left here: anything else since then is the person's own scrolling. */
  const lastRef = useRef<{ contentKey: string; scrollLeft: number } | null>(null);
  const heldRef = useRef<HeldChip | null>(null);

  const placeChips = useCallback((row: HTMLElement) => {
    let held = heldRef.current;
    heldRef.current = null;
    // The person may have scrolled the row in the meantime, or the press came to nothing.
    if (held?.isBusy && (row.scrollLeft !== held.scrollLeft || held.chip.getAttribute('aria-pressed') !== 'true')) {
      held = null;
    }
    if (held?.chip.isConnected) {
      row.scrollLeft += getLeft(held.chip) - held.left;
      return;
    }
    const pressed = [...row.querySelectorAll('[aria-pressed="true"]')];
    if (!pressed.length) row.scrollLeft = 0;
    else if (!held) {
      pressed.reverse().forEach((chip) => {
        showChip(row, chip);
      });
    }
  }, []);

  // Before the browser paints, so that nothing is seen to jump.
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const last = lastRef.current;
    // Names that load late mustn't take the row from under the person.
    if (last?.contentKey === contentKey && last.scrollLeft !== row.scrollLeft) return;
    placeChips(row);
    lastRef.current = { contentKey, scrollLeft: row.scrollLeft };
  }, [rowRef, contentKey, labelsKey, placeChips]);

  return useCallback(
    ({ target }: MouseEvent) => {
      const chip = target instanceof Element ? target.closest('a, button') : null;
      if (!chip) return;
      const held: HeldChip = { chip, left: getLeft(chip), scrollLeft: rowRef.current?.scrollLeft ?? 0, isBusy: false };
      heldRef.current = held;
      // What a press changes is rendered by then; a later change has another cause, unless the chip says it is busy.
      setTimeout(() => {
        if (heldRef.current !== held) return;
        if (chip.getAttribute('aria-busy') === 'true') held.isBusy = true;
        else heldRef.current = null;
      });
    },
    [rowRef],
  );
};
