export const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export type WeekDay = (typeof WEEK_DAYS)[number];

/** A Place's hours for the whole week from Monday on; a day the Place gives no hours for is closed. */
export const getWeeklyHours = (openingHours: Array<{ day: string; hours: string }>) => {
  const hoursByDay = new Map(openingHours.map(({ day, hours }) => [day, hours]));
  return WEEK_DAYS.map((day) => ({ day, hours: hoursByDay.get(day) || 'Closed' }));
};
