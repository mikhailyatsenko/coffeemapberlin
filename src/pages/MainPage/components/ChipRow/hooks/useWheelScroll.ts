import { type RefObject, useEffect } from 'react';

/** The wheel is reported in pixels, or in lines or pages in some browsers. */
const LINE_WIDTH = 20;
const getUnit = (deltaMode: number, row: HTMLElement) => {
  if (deltaMode === WheelEvent.DOM_DELTA_LINE) return LINE_WIDTH;
  return deltaMode === WheelEvent.DOM_DELTA_PAGE ? row.clientWidth : 1;
};

/** Lets the wheel of a mouse, which only turns up and down, move a row that scrolls sideways. */
export const useWheelScroll = (rowRef: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    const handleWheel = (event: WheelEvent) => {
      const { deltaX, deltaY, deltaMode, ctrlKey } = event;
      // A pinch comes as a wheel with Ctrl; the browser scrolls sideways by itself.
      if (ctrlKey || Math.abs(deltaX) >= Math.abs(deltaY)) return;
      const end = row.scrollWidth - row.clientWidth;
      const next = Math.max(0, Math.min(end, row.scrollLeft + deltaY * getUnit(deltaMode, row)));
      // At its end, or when everything fits, the row leaves the wheel to the page.
      if (Math.abs(next - row.scrollLeft) < 1) return;
      event.preventDefault();
      row.scrollLeft = next;
    };
    // Not `onWheel`: React listens passively, which can't keep the wheel from the page.
    row.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      row.removeEventListener('wheel', handleWheel);
    };
  }, [rowRef]);
};
