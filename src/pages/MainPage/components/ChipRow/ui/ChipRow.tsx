import clsx from 'clsx';
import { type ReactNode, useRef } from 'react';
import { MAP_COVER } from 'shared/lib/mapCover';
import { useFocusedChip } from '../hooks/useFocusedChip';
import { useHiddenSides } from '../hooks/useHiddenSides';
import { useSteadyChips } from '../hooks/useSteadyChips';
import { useWheelScroll } from '../hooks/useWheelScroll';
import cls from './ChipRow.module.scss';

interface ChipRowProps {
  label: string;
  /** Changes when chips come, go or are pressed. */
  contentKey: string;
  /** Changes when chips that stay get other names. */
  labelsKey?: string;
  /** `ChipTitle` and `ChipList`, as many as needed. */
  children: ReactNode;
}

/** One line of chips over the map that scrolls sideways, also with the wheel, and fades where more is hidden. */
export const ChipRow = ({ label, contentKey, labelsKey, children }: ChipRowProps) => {
  const rowRef = useRef<HTMLElement>(null);
  const { start, end } = useHiddenSides(rowRef);
  useWheelScroll(rowRef);
  const holdChip = useSteadyChips(rowRef, contentKey, labelsKey);
  const showFocusedChip = useFocusedChip(rowRef, contentKey);

  return (
    <section
      ref={rowRef}
      className={clsx(cls.row, start && cls.fadeStart, end && cls.fadeEnd)}
      aria-label={label}
      onFocus={showFocusedChip}
      onClickCapture={holdChip}
      {...MAP_COVER}
    >
      <div className={cls.content}>{children}</div>
    </section>
  );
};
