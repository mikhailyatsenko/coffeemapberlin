import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getMapCover, MAP_COVER } from './mapCover';

const addElement = (left: number, top: number, width: number, height: number, isCover = true) => {
  const element = document.createElement('div');
  if (isCover)
    Object.entries(MAP_COVER).forEach(([name, value]) => {
      element.setAttribute(name, value);
    });
  element.getBoundingClientRect = () => new DOMRect(left, top, width, height);
  document.body.append(element);
  return element;
};
const addMap = (width: number, height: number) => addElement(0, 60, width, height - 60, false);

describe('getMapCover', () => {
  afterEach(() => {
    document.body.replaceChildren();
    document.documentElement.style.removeProperty('--keyboard-inset');
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.stubGlobal('innerHeight', 1024);
  });

  it('is nothing when nothing lies on the map', () => {
    expect(getMapCover(addMap(1440, 900))).toEqual({ top: 0, bottom: 0, left: 0, right: 0 });
  });

  it.each([
    [1440, 900],
    [768, 1024],
  ])('is the list on the left and Search at the top at %i', (width, height) => {
    const map = addMap(width, height);
    addElement(10, 70, 450, 42);
    addElement(0, 112, 470, height - 112);

    expect(getMapCover(map)).toEqual({ top: 52, bottom: 0, left: 470, right: 0 });
  });

  it.each([
    [844, 300],
    [844, 336],
    [667, 260],
  ])(
    'is Search at the top and the strip at the bottom on a phone of %i, also above a keyboard of %i',
    (height, inset) => {
      vi.stubGlobal('innerHeight', height);
      const map = addMap(390, height);
      addElement(48, 70, 324, 36);
      const strip = addElement(0, height - 174, 390, 150);
      expect(getMapCover(map)).toEqual({ top: 46, bottom: 174, left: 0, right: 0 });

      document.documentElement.style.setProperty('--keyboard-inset', `${inset}px`);
      strip.getBoundingClientRect = () => new DOMRect(0, height - inset - 150, 390, 150);
      expect(getMapCover(map)).toEqual({ top: 46, bottom: inset + 150, left: 0, right: 0 });
    },
  );
});
