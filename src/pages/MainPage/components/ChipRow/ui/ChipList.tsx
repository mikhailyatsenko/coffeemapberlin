import { type ReactNode } from 'react';
import cls from './ChipRow.module.scss';

interface ChipListProps {
  /** List items, each with one link or button, which gets the look of a chip; filled while `aria-pressed`. */
  children: ReactNode;
}

export const ChipList = ({ children }: ChipListProps) => <ul className={cls.chips}>{children}</ul>;
