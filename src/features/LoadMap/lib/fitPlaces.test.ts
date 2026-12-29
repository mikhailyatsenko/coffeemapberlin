import { afterEach, describe, expect, it } from 'vitest';
import { MAP_COVER } from 'shared/lib/mapCover';
import { getFitPadding } from './fitPlaces';

const HEIGHT = 700;

const addElement = (rect: DOMRect) => {
  const element = document.createElement('div');
  element.getBoundingClientRect = () => rect;
  document.body.append(element);
  return element;
};

const addMap = (width: number) => {
  const map = addElement(new DOMRect(0, 0, width, HEIGHT));
  Object.defineProperties(map, { clientWidth: { value: width }, clientHeight: { value: HEIGHT } });
  return map;
};

describe('getFitPadding', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it("keeps Places and two lines of a name off the note about the map's data, also before it is there", () => {
    const noteHeight = 34;
    expect(getFitPadding(addMap(1440)).bottom).toBeGreaterThan(noteHeight + 16);
  });

  it('adds nothing for the note where the strip of cards covers more', () => {
    const map = addMap(390);
    const strip = addElement(new DOMRect(0, HEIGHT - 174, 390, 150));
    Object.entries(MAP_COVER).forEach(([name, value]) => {
      strip.setAttribute(name, value);
    });

    expect(getFitPadding(map).bottom).toBe(174 + 32);
  });
});
