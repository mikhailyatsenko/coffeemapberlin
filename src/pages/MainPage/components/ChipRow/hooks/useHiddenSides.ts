import { type RefObject, useEffect, useState } from 'react';

/** On which sides of a row that scrolls sideways more is hidden. */
export const useHiddenSides = (rowRef: RefObject<HTMLElement | null>) => {
  const [hiddenSides, setHiddenSides] = useState({ start: false, end: false });

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    const measure = () => {
      // A pixel to spare: the position may be a fraction, the widths are whole.
      const start = row.scrollLeft > 1;
      const end = row.scrollWidth - row.clientWidth - row.scrollLeft > 1;
      setHiddenSides((last) => (last.start === start && last.end === end ? last : { start, end }));
    };
    measure();
    row.addEventListener('scroll', measure, { passive: true });
    const resizeObserver = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    // What is in the row changes its width without the row itself changing.
    [row, ...row.children].forEach((element) => resizeObserver?.observe(element));
    return () => {
      row.removeEventListener('scroll', measure);
      resizeObserver?.disconnect();
    };
  }, [rowRef]);

  return hiddenSides;
};
