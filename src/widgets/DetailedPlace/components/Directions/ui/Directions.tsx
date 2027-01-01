import DirectionsIcon from 'shared/assets/directions-icon.svg?react';
import { type Destination, getDirectionsUrl } from '../lib/getDirectionsUrl';

interface DirectionsProps {
  destination: Destination;
  className?: string;
}

/** The way to a Place, on Google Maps. */
export const Directions = ({ destination, className }: DirectionsProps) => (
  <a
    className={className}
    href={getDirectionsUrl(destination)}
    target="_blank"
    rel="noopener noreferrer"
    title="Opens Google Maps in a new tab"
  >
    <DirectionsIcon width={20} height={20} fill="#787878" aria-hidden />
    Directions
  </a>
);
