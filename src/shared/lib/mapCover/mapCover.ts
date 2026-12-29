const ATTRIBUTE = 'data-map-cover';
const BUTTON_ATTRIBUTE = 'data-map-button';

/** For an element that lies on the main map: what is under it can't be seen, so the map keeps Places out of there. */
export const MAP_COVER = { [ATTRIBUTE]: '' };

/** For a small element that lies on the map: Places may be beside it, but the open card keeps off it. */
export const MAP_BUTTON = { [BUTTON_ATTRIBUTE]: '' };

export const getMapButtons = () => [...document.querySelectorAll(`[${BUTTON_ATTRIBUTE}]`)];

/** `SearchPlaces` sets it while the person types. */
const getKeyboardInset = () =>
  Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--keyboard-inset')) || 0;

/** How much of each side of the map is covered now, in pixels. Each element takes the side where it costs the least. */
export const getMapCover = (map: Element) => {
  const area = map.getBoundingClientRect();
  const cover = { top: 0, bottom: 0, left: 0, right: 0 };
  // Without the phone's keyboard, or the strip that stands on it would pass for something at the top.
  const seenBottom = Math.min(area.bottom, window.innerHeight - getKeyboardInset());
  const seenHeight = seenBottom - area.top;

  document.querySelectorAll(`[${ATTRIBUTE}]`).forEach((element) => {
    const rect = element.getBoundingClientRect();
    const depths = [
      { side: 'top', depth: rect.bottom - area.top, size: seenHeight },
      { side: 'bottom', depth: seenBottom - rect.top, size: seenHeight },
      { side: 'left', depth: rect.right - area.left, size: area.width },
      { side: 'right', depth: area.right - rect.left, size: area.width },
    ] as const;
    if (depths.some(({ depth }) => depth <= 0)) return;
    const { side, depth } = depths.reduce((least, next) =>
      next.depth / next.size < least.depth / least.size ? next : least,
    );
    cover[side] = Math.max(cover[side], depth);
  });
  cover.bottom += area.bottom - seenBottom;
  return cover;
};
