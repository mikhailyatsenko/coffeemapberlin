import clsx from 'clsx';
import { useEachMinute } from 'shared/hooks/useEachMinute';
import { getOpenStatus } from 'shared/lib/openingHours';
import cls from './OpenStatus.module.scss';

interface OpenStatusProps {
  openingHours: Parameters<typeof getOpenStatus>[0];
  className?: string;
}

/** Whether a Place is open now, and until or from when, as the clock goes; nothing when its hours aren't known. */
export const OpenStatus = ({ openingHours, className }: OpenStatusProps) => {
  const text = useEachMinute((now) => getOpenStatus(openingHours, now)?.text ?? null);
  const state = useEachMinute((now) => getOpenStatus(openingHours, now)?.state ?? null);
  if (!text || !state) return null;

  return (
    <div className={clsx(cls.openStatus, cls[state], className)}>
      {/* The time stays in one piece where the text takes two lines. */}
      <p className={cls.text}>{text.replace(/ (?=[AP]M$)/, '\u00a0')}</p>
    </div>
  );
};
