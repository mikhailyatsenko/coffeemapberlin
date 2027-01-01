import { useLayoutEffect, useRef } from 'react';

/** Keeps the focus in the list when a card goes or comes back, as the button that did it is gone then. */
export const useListFocus = (reviewIds: string[]) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const returningIdRef = useRef<string | null>(null);

  const getCardLink = (index: number) => listRef.current?.children[index]?.querySelector<HTMLElement>('h2 a');

  useLayoutEffect(() => {
    const index = reviewIds.indexOf(returningIdRef.current ?? '');
    if (index === -1) return;
    returningIdRef.current = null;
    getCardLink(index)?.focus();
  });

  return {
    headingRef,
    listRef,
    focusHeading: () => {
      headingRef.current?.focus({ preventScroll: true });
    },
    /** Before the card at `index` goes: to the one that takes its place, else to the one above it. */
    leaveCard: (index: number) => {
      const target = getCardLink(index + 1) ?? getCardLink(index - 1) ?? headingRef.current;
      // It is, or comes to be, where the person is looking.
      target?.focus({ preventScroll: true });
    },
    /** The card of this Review takes the focus as soon as it is back. */
    awaitCard: (reviewId: string) => {
      returningIdRef.current = reviewId;
    },
  };
};
