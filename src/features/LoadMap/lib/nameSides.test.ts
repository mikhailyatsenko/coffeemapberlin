import { type MapRef } from 'react-map-gl/maplibre';
import { afterEach, describe, expect, it } from 'vitest';
import { MAP_COVER } from 'shared/lib/mapCover';
import { getNameSides } from './nameSides';

type Places = Parameters<typeof getNameSides>[1];

const HEIGHT = 700;

const addElement = (rect: DOMRect, parent: HTMLElement = document.body) => {
  const element = document.createElement('div');
  element.getBoundingClientRect = () => rect;
  parent.append(element);
  return element;
};

/** A map whose Places have their pixels for coordinates. */
const addMap = (width: number, listWidth = 0) => {
  const container = addElement(new DOMRect(0, 0, width, HEIGHT));
  Object.defineProperties(container, { clientWidth: { value: width }, clientHeight: { value: HEIGHT } });
  if (listWidth) {
    const list = addElement(new DOMRect(0, 0, listWidth, HEIGHT));
    Object.entries(MAP_COVER).forEach(([name, value]) => {
      list.setAttribute(name, value);
    });
  }
  const map: Pick<MapRef, 'getContainer'> & { project: (point: [number, number]) => { x: number; y: number } } = {
    getContainer: () => container,
    project: ([x, y]) => ({ x, y }),
  };
  return { container, map: map as unknown as MapRef };
};

const place = (id: string, x: number, y = 300, name = 'Kaffeerösterei Kiezbohne'): Places[number] => ({
  id,
  geometry: { coordinates: [x, y] },
  properties: { name },
});

describe('getNameSides', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it.each([
    [390, 0],
    [768, 470],
    [1440, 470],
  ])('keeps the names from the edges at %i, with %i covered by the list', (width, listWidth) => {
    const { map } = addMap(width, listWidth);
    const places = [
      place('west', listWidth + 40),
      place('east', width - 72),
      place('short', width - 72, 300, 'Bo'),
      place('middle', listWidth + (width - listWidth) / 2),
    ];

    expect(getNameSides(map, places)).toEqual({ onlyLeft: ['east'], onlyRight: ['west'] });
  });

  it("turns a name that would run under the map's buttons or the note about its data", () => {
    const { container, map } = addMap(1440, 470);
    addElement(new DOMRect(1400, 500, 30, 130), container).className = 'maplibregl-ctrl';
    addElement(new DOMRect(1160, 664, 270, 26), container).className = 'maplibregl-ctrl';

    const places = [place('buttons', 1290, 560), place('above', 1290, 400), place('note', 1100, 670)];
    expect(getNameSides(map, places)).toEqual({ onlyLeft: ['buttons', 'note'], onlyRight: [] });
  });

  it('takes the right when neither side is whole, and either while the marker is out of sight', () => {
    const { map } = addMap(200);
    expect(getNameSides(map, [place('narrow', 100), place('outside', 260), place('under', 190, HEIGHT + 20)])).toEqual({
      onlyLeft: [],
      onlyRight: ['narrow'],
    });
  });
});
