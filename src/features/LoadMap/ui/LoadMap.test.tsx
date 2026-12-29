import { MockedProvider } from '@apollo/client/testing';
import { render } from '@testing-library/react';
import { type ComponentProps, type RefCallback, useEffect } from 'react';
import { type Map as MapGL } from 'react-map-gl/maplibre';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getKeptMapView, type MapView, openMap } from 'shared/stores/lastMap';
import { LoadMap } from './LoadMap';

type MapProps = ComponentProps<typeof MapGL>;

let mapProps: MapProps;
// The real map needs WebGL.
vi.mock('react-map-gl/maplibre', () => ({
  Map: ({ ref, ...props }: MapProps & { ref: RefCallback<unknown> }) => {
    mapProps = props;
    useEffect(() => {
      ref({});
    }, [ref]);
    return null;
  },
  Source: () => null,
  Layer: () => null,
  Popup: () => null,
  GeolocateControl: () => null,
  NavigationControl: () => null,
}));

const renderMap = (initialView: MapView | null) =>
  render(
    <MockedProvider>
      <LoadMap
        placesGeo={{ type: 'FeatureCollection', features: [] }}
        initialView={initialView}
        placesKey="/"
        fitTo="berlin"
        placeToShow={null}
      />
    </MockedProvider>,
  );

describe('LoadMap', () => {
  beforeEach(() => {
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
});
