import { type ReactNode } from 'react';
import cls from './MapNote.module.scss';

/** A card with a message over the main map: where the list is, or the strip of cards on a phone. */
export const MapNote = ({ children }: { children: ReactNode }) => <div className={cls.note}>{children}</div>;
