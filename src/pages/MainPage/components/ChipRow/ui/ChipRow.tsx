import clsx from 'clsx';
import { Children, type ReactNode, useRef } from 'react';
import { MAP_COVER } from 'shared/lib/mapCover';
import { useFocusedChip } from '../hooks/useFocusedChip';
import { useHiddenSides } from '../hooks/useHiddenSides';
import { useWheelScroll } from '../hooks/useWheelScroll';
import cls from './ChipRow.module.scss';

interface ChipRowProps {
  as: 'nav' | 'section';
  label: string;
  /** The dark pill the row begins with. */
  title: ReactNode;
  /** List items, each with one link or button, which gets the look of a chip. */
  children: ReactNode;
}

/** One line of chips over the map that scrolls sideways, also with the wheel, and fades where more is hidden. */
export const ChipRow = ({ as: Element, label, title, children }: ChipRowProps) => {
  const rowRef = useRef<HTMLElement>(null);
  const { start, end } = useHiddenSides(rowRef);
  useWheelScroll(rowRef);
  const showFocusedChip = useFocusedChip(rowRef, Children.count(children));

  return (
    <Element
      ref={rowRef}
      className={clsx(cls.row, start && cls.fadeStart, end && cls.fadeEnd)}
      aria-label={label}
      onFocus={showFocusedChip}
      {...MAP_COVER}
    >
      <div className={cls.title}>{title}</div>
      <ul className={cls.chips}>{children}</ul>
    </Element>
  );
};
