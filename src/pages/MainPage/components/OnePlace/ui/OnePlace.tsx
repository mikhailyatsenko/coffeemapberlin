import { ChipRow } from '../../ChipRow';
import { CrossIcon } from '../../CrossIcon';
import cls from './OnePlace.module.scss';

interface OnePlaceProps {
  name: string;
  onClose: () => void;
}

/** Says that one Place is shown, and leads back to all of them. */
export const OnePlace = ({ name, onClose }: OnePlaceProps) => (
  <ChipRow as="section" label="One place shown" title={<p>Only</p>}>
    <li>
      <button type="button" aria-label={`${name}: show all places instead`} onClick={onClose}>
        <span className={cls.name}>{name}</span>
        <CrossIcon />
      </button>
    </li>
  </ChipRow>
);
