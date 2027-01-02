import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

interface LeftCard {
  index: number;
  /** How far down the screen the card was. */
  top: number;
}

/** By the key of the history entry the person left through a card. In memory: a reload starts the page over. */
const leftCards = new Map<string, LeftCard>();

/**
 * Puts the card that a person left through back where it was on the screen when they return. The browser brings back
 * the scroll alone, and that is another place when something above, such as all the details, was open and now isn't.
 */
export const useReturnToCard = () => {
  const { key } = useLocation();
  const listRef = useRef<HTMLUListElement>(null);
  const arrivalKeyRef = useRef(key);

  const rememberCard = (index: number) => {
    const top = listRef.current?.children[index]?.getBoundingClientRect().top;
    if (top !== undefined) leftCards.set(key, { index, top });
  };

  useEffect(() => {
    const left = leftCards.get(arrivalKeyRef.current);
    // Used once: the person may leave another way next time.
    leftCards.delete(arrivalKeyRef.current);
    if (!left) return;
    // After the browser's own scroll.
    const frame = requestAnimationFrame(() => {
      const top = listRef.current?.children[left.index]?.getBoundingClientRect().top;
      if (top !== undefined && Math.abs(top - left.top) > 1) window.scrollBy(0, top - left.top);
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, []);

  return { listRef, rememberCard };
};
