import { type MapRef } from 'react-map-gl/maplibre';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAP_COVER } from 'shared/lib/mapCover';
import { getAreaInSight, getButtonPosition } from './searchArea';

const addElement = (left: number, top: number, width: number, height: number, isCover = false) => {
  const element = document.createElement('div');
  element.getBoundingClientRect = () => new DOMRect(left, top, width, height);
  if (isCover) {
    Object.entries(MAP_COVER).forEach(([name, value]) => {
      element.setAttribute(name, value);
    });
  }
  document.body.append(element);
  return element;
};

/** Under a header of 60 pixels; a pixel is 0.0001 degrees, and a quarter turn puts the west at the top. */
const addMap = (width: number, height: number, { isTurned = false } = {}) => {
  const container = addElement(0, 60, width, height);
  Object.defineProperties(container, { clientWidth: { value: width }, clientHeight: { value: height } });
  const map = {
    getContainer: () => container,
    unproject: ([x, y]: [number, number]) => ({
      toArray: () => (isTurned ? [13 + y / 10_000, 52 + x / 10_000] : [13 + x / 10_000, 53 - y / 10_000]),
    }),
  };
  return map as unknown as MapRef;
};

describe('what is seen of the map', () => {
  beforeEach(() => {
    vi.stubGlobal('innerHeight', 900);
  });

  afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  });

  it('is the area without the list and the row of chips, and the button stands over its middle', () => {
    const map = addMap(1440, 840);
    addElement(0, 112, 470, 788, true);
    addElement(472, 70, 600, 42, true);

    expect(getAreaInSight(map)).toEqual([13.047, 52.916, 13.144, 52.9948]);
    expect(getButtonPosition(map, null)).toEqual({ x: 955, y: 64 });
  });

  it('is the area between the row of chips and the strip on a phone', () => {
    const map = addMap(390, 840);
    addElement(0, 108, 390, 44, true);
    addElement(0, 726, 390, 150, true);

    expect(getAreaInSight(map)).toEqual([13, 52.9334, 13.039, 52.9908]);
    expect(getButtonPosition(map, null)).toEqual({ x: 195, y: 104 });
  });

  it('holds all corners of a turned map', () => {
    expect(getAreaInSight(addMap(1000, 400, { isTurned: true }))).toEqual([13, 52, 13.04, 52.1]);
  });

  it('is nothing when the map is covered whole', () => {
    const map = addMap(390, 200);
    addElement(0, 60, 390, 110, true);
    addElement(0, 150, 390, 750, true);
    expect(getAreaInSight(map)).toBeNull();
  });

  it('has the button at the bottom when the open card is in its way, and nowhere when it is in both', () => {
    const map = addMap(390, 840);
    expect(getButtonPosition(map, addElement(40, 40, 300, 200))?.y).toBe(760);
    expect(getButtonPosition(map, addElement(40, 300, 300, 200))?.y).toBe(12);
    expect(getButtonPosition(map, addElement(40, 40, 300, 850))).toBeNull();
  });
});
