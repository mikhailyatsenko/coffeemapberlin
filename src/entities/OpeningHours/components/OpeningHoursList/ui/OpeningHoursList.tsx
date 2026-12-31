import clsx from 'clsx';
import { useMemo } from 'react';
import { DAY_SHORT_NAMES } from 'entities/OpeningHours/constants';
import { type OpeningHoursProps } from 'entities/OpeningHours/types';
import { getWeeklyHours } from 'shared/lib/openingHours';
import cls from './OpeningHoursList.module.scss';

export const OpeningHoursList: React.FC<{ openingHours: OpeningHoursProps['openingHours']; todayDay: string }> = ({
  openingHours,
  todayDay,
}) => {
  const sortedOpeningHours = useMemo(() => getWeeklyHours(openingHours ?? []), [openingHours]);

  if (!openingHours || openingHours.length === 0) return null;

  return (
    <div className={cls.openingHoursList}>
      {sortedOpeningHours.map(({ day, hours }) => (
        <div key={day} className={clsx(cls.openingHoursItem, { [cls.today]: day === todayDay })}>
          <span className={cls.openingHoursDay}>{DAY_SHORT_NAMES[day]}</span>
          <span className={cls.openingHoursTime}>{hours}</span>
        </div>
      ))}
      <p className={cls.note}>Hours may differ on public holidays</p>
    </div>
  );
};
