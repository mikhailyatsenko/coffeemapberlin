import { MockedProvider } from '@apollo/client/testing';
import { act, render } from '@testing-library/react';
import { type ComponentProps, type ReactElement, type RefCallback, useEffect } from 'react';
import { type Map as MapGL } from 'react-map-gl/maplibre';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getKeptMapView, type MapView, openMap } from 'shared/stores/lastMap';
import { type PlacesDataWithGeo } from 'shared/types';
import { LoadMap } from './LoadMap';

type MapProps = ComponentProps<typeof MapGL>;

let mapProps: MapProps;
interface DrawnLayer {
  id: string;
  type: string;
  layout?: Record<string, unknown>;
}
/** The layers of the last render, from the bottom up. */
let layers: DrawnLayer[] = [];
const getLayer = (id: string) => layers.find((layer) => layer.id === id);
const getNamesLayout = () => JSON.stringify(getLayer('place_title')?.layout);
/** Where the only Place is on the map, which is 390 by 700 pixels. */
let marker = { x: 0, y: 0 };
const container = document.createElement('div');
Object.defineProperties(container, { clientWidth: { value: 390 }, clientHeight: { value: 700 } });
const map = {
  getContainer: () => container,
  project: () => marker,
  fitBounds: vi.fn(),
  hasImage: () => false,
  addImage: vi.fn(),
};

// The real map needs WebGL.
vi.mock('react-map-gl/maplibre', () => ({
  Map: ({ ref, children, ...props }: MapProps & { ref: RefCallback<unknown> }) => {
    mapProps = props;
    useEffect(() => {
      ref(map);
    }, [ref]);
    return children;
  },
  Source: ({ children }: { children: ReactElement[] }) => children,
  Layer: (layer: DrawnLayer) => {
    layers = [...layers.filter(({ id }) => id !== layer.id), layer];
    return null;
  },
  Popup: () => null,
  Marker: () => null,
  useControl: (create: () => unknown) => create(),
  NavigationControl: () => null,
}));

const PLACE: PlacesDataWithGeo['features'][number] = {
  id: '1',
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [13.23, 52.54] },
  properties: {
    id: '1',
    name: 'Kaffeerösterei Kiezbohne',
    description: '',
    address: '',
    image: '',
    instagram: '',
    ratingCount: 0,
    isFavorite: false,
    shortlistIds: [],
  },
};

const renderMap = (initialView: MapView | null, features: PlacesDataWithGeo['features'] = []) =>
  render(
    <MockedProvider>
      <LoadMap
        placesGeo={{ type: 'FeatureCollection', features }}
        initialView={initialView}
        placesKey="/"
        fitTo="berlin"
        placeToShow={null}
        areaPlaces={null}
        onSearchArea={() => {}}
        position={null}
        isLocating={false}
        onLocate={() => {}}
      />
    </MockedProvider>,
  );

describe('LoadMap', () => {
  beforeEach(() => {
    layers = [];
    openMap('/?q=another-map');
    openMap('/');
  });

  it('opens with all of Berlin when no view is kept, and with the kept one otherwise', () => {
    renderMap(null);
    expect(mapProps.initialViewState).toMatchObject({ zoom: 12 });

    const view = { longitude: 13.45, latitude: 52.49, zoom: 15 };
    renderMap(view);
    expect(mapProps.initialViewState).toEqual(view);
  });

  it('keeps the centre and zoom of every move', () => {
    renderMap(null);

    const target = { getCenter: () => ({ lng: 13.3, lat: 52.5 }), getZoom: () => 14 };
    // The library may still report the view of the last page.
    const viewState = { longitude: 13.1, latitude: 52.1, zoom: 17 };
    mapProps.onMove?.({ target, viewState } as unknown as Parameters<NonNullable<MapProps['onMove']>>[0]);

    expect(getKeptMapView('/')).toEqual({ longitude: 13.3, latitude: 52.5, zoom: 14 });
  });

  it('gives a name only the left of its marker while the right edge would cut it, also on a return to a kept view', () => {
    marker = { x: 340, y: 300 };
    renderMap({ longitude: 13.2, latitude: 52.5, zoom: 12 }, [PLACE]);
    expect(getNamesLayout()).toContain('["literal",["1"]]],["literal",["right"');

    marker = { x: 195, y: 300 };
    act(() => {
      const event: unknown = {};
      mapProps.onMoveEnd?.(event as Parameters<NonNullable<MapProps['onMoveEnd']>>[0]);
    });
    expect(getNamesLayout()).not.toContain('"1"');
  });

  it('lets names give way to each other and, by a layer placed before them, to circles and clusters', () => {
    renderMap(null, [PLACE]);

    const names = getLayer('place_title');
    expect(names?.layout?.['text-allow-overlap']).toBeFalsy();
    // The map places the labels of the top layer first.
    const symbolLayers = layers.filter(({ type }) => type === 'symbol');
    const room = symbolLayers.at(-1);
    expect(room?.id).toBe('taken-room');
    expect(room?.layout).toMatchObject({ 'icon-allow-overlap': true });
    expect(map.addImage).toHaveBeenCalledWith(room?.layout?.['icon-image'], expect.anything());
    // The counts stay, whatever is around them.
    expect(getLayer('cluster-count')?.layout).toMatchObject({ 'text-allow-overlap': true });
  });
});
