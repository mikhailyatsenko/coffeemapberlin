import { type ComponentType, type SVGProps } from 'react';
import { CrossIcon } from '../../CrossIcon';
import cls from './QuickChip.module.scss';

interface QuickChipProps {
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  isPressed: boolean;
  /** Whether what it was pressed for still goes on: a press means nothing then. */
  isBusy?: boolean;
  onClick: () => void;
}

/** A chip that one press turns on and another off. */
export const QuickChip = ({ label, Icon, isPressed, isBusy = false, onClick }: QuickChipProps) => (
  <button
    type="button"
    aria-pressed={isPressed}
    aria-busy={isBusy}
    // Not `disabled`, which would take the focus away.
    aria-disabled={isBusy}
    onClick={isBusy ? undefined : onClick}
  >
    <Icon className={cls.icon} aria-hidden="true" />
    {label}
    {isPressed && <CrossIcon />}
  </button>
);
