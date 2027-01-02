import { useEffect, useId, useRef } from 'react';
import DirectionsIcon from 'shared/assets/directions-icon.svg?react';
import { trackEvent } from 'shared/lib/analytics';
import { getMapServices } from '../lib/getMapServices';
import { type Destination } from '../lib/mapUrls';
import { useMenu } from '../model/useMenu';
import { useWalk } from '../model/useWalk';
import cls from './Directions.module.scss';

interface DirectionsProps {
  placeId: string;
  destination: Destination;
  /** The look of the button. */
  className?: string;
}

/** The way to a Place on foot: a button with a menu of map services and, when asked for, how long the walk is. */
export const Directions = ({ placeId, destination, className }: DirectionsProps) => {
  const { isOpen, rootRef, buttonRef, close, toggle, handleBlur } = useMenu();
  const { walkText, isLocating, failure, locate, forgetFailure } = useWalk(destination.coordinates);
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    menuRef.current?.scrollIntoView({ block: 'nearest' });
    // The button with the focus gives way to the walk.
    if (walkText && document.activeElement === document.body) menuRef.current?.focus({ preventScroll: true });
  }, [isOpen, walkText, failure]);

  const choose = (service: string) => {
    trackEvent('directions_click', { place_id: placeId, service });
    close();
  };

  return (
    <div ref={rootRef} className={cls.directions} onBlur={handleBlur}>
      <button
        ref={buttonRef}
        type="button"
        className={className}
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => {
          forgetFailure();
          toggle();
        }}
      >
        <DirectionsIcon width={20} height={20} fill="#787878" aria-hidden />
        Directions
      </button>
      {isOpen && (
        <div ref={menuRef} id={menuId} className={cls.menu} role="group" aria-label="Directions" tabIndex={-1}>
          {getMapServices(destination).map(({ id, name, url }) => (
            <a
              key={id}
              className={cls.item}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title="Opens in a new tab"
              onClick={() => {
                choose(id);
              }}
              // The middle button opens the link as well.
              onAuxClick={({ button }) => {
                if (button === 1) choose(id);
              }}
            >
              {name}
            </a>
          ))}
          {!walkText && (
            <button type="button" className={cls.item} aria-disabled={isLocating} onClick={locate}>
              {isLocating ? 'Locating…' : 'Show walking time'}
            </button>
          )}
          <p role="status" className={cls.note}>
            {walkText ?? failure}
          </p>
        </div>
      )}
    </div>
  );
};
