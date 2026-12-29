import { type ReactNode } from 'react';
import { MAP_COVER } from 'shared/lib/mapCover';
import cls from './ChipRow.module.scss';

interface ChipRowProps {
  as: 'nav' | 'section';
  label: string;
  /** The dark pill the row begins with. */
  title: ReactNode;
  /** List items, each with one link or button, which gets the look of a chip. */
  children: ReactNode;
}

/** One line of chips over the map that scrolls sideways. */
export const ChipRow = ({ as: Element, label, title, children }: ChipRowProps) => (
  <Element className={cls.row} aria-label={label} {...MAP_COVER}>
    <div className={cls.title}>{title}</div>
    <ul className={cls.chips}>{children}</ul>
  </Element>
);
