import clsx from 'clsx';
import { createPortal } from 'react-dom';
import { type ControlPosition, useControl } from 'react-map-gl/maplibre';
import { createControl } from '../lib/createControl';

interface LocateButtonProps {
  /** Where it is when it first shows; for another place give it another `key`. */
  corner: ControlPosition;
  /** Whether the map shows where the person is. */
  isActive: boolean;
  isLocating: boolean;
  onLocate: () => void;
}

/**
 * Looks like the library's own button, and is found by its classes as an obstacle for the open card. That one moves the
 * map by itself before it says where the person is, and never works again after a refusal.
 */
export const LocateButton = ({ corner, isActive, isLocating, onLocate }: LocateButtonProps) => {
  const { element } = useControl(createControl, { position: corner });

  return createPortal(
    <button
      type="button"
      className={clsx(
        'maplibregl-ctrl-geolocate',
        isActive && 'maplibregl-ctrl-geolocate-active',
        isLocating && 'maplibregl-ctrl-geolocate-waiting',
      )}
      title="Find my location"
      aria-label="Find my location"
      // Not `disabled`, which would take the focus away.
      aria-disabled={isLocating}
      onClick={onLocate}
    >
      <span className="maplibregl-ctrl-icon" aria-hidden="true" />
    </button>,
    element,
  );
};
