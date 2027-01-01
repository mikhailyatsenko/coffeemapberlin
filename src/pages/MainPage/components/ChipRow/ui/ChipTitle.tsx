import { type ReactNode } from 'react';
import cls from './ChipRow.module.scss';

/** The dark pill before the chips it is about. */
export const ChipTitle = ({ children }: { children: ReactNode }) => <div className={cls.title}>{children}</div>;
