import clsx from 'clsx';
import { type ReactNode, useRef } from 'react';
import { MAP_COVER } from 'shared/lib/mapCover';
import { useHiddenSides } from '../hooks/useHiddenSides';
import cls from './ChipRow.module.scss';

interface ChipRowProps {
  as: 'nav' | 'section';
  label: string;
  /** The dark pill the row begins with. */
  title: ReactNode;
  /** List items, each with one link or button, which gets the look of a chip. */
  children: ReactNode;
}

/** One line of chips over the map that scrolls sideways and fades where more is hidden. */
export const ChipRow = ({ as: Element, label, title, children }: ChipRowProps) => {
  const rowRef = useRef<HTMLElement>(null);
  const { start, end } = useHiddenSides(rowRef);

  return (
    <Element
      ref={rowRef}
      className={clsx(cls.row, start && cls.fadeStart, end && cls.fadeEnd)}
      aria-label={label}
      {...MAP_COVER}
    >
      <div className={cls.title}>{title}</div>
      <ul className={cls.chips}>{children}</ul>
    </Element>
  );
};
