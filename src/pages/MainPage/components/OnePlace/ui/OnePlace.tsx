import { ChipList, ChipRow, ChipTitle } from '../../ChipRow';
import { CrossIcon } from '../../CrossIcon';
import cls from './OnePlace.module.scss';

interface OnePlaceProps {
  name: string;
  onClose: () => void;
}

/** Says that one Place is shown, and leads back to all of them. */
export const OnePlace = ({ name, onClose }: OnePlaceProps) => (
  <ChipRow label="One place shown" contentKey={name}>
    <ChipTitle>
      <p>Only</p>
    </ChipTitle>
    <ChipList>
      <li>
        <button type="button" aria-label={`${name}: show all places instead`} onClick={onClose}>
          <span className={cls.name}>{name}</span>
          <CrossIcon />
        </button>
      </li>
    </ChipList>
  </ChipRow>
);
