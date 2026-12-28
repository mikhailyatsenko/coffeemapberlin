import type { BusinessStatus, OpeningHour } from '../../generated/graphql.js';

/** The enum's values as plain strings: importing the enum itself would bring Apollo into the function. */
export type BusinessStatusValue = `${BusinessStatus}`;

const CLOSED_MARKS: Partial<Record<BusinessStatusValue, string>> = {
  CLOSED_TEMPORARILY: 'Temporarily closed',
  CLOSED_PERMANENTLY: 'Permanently closed',
};

/** What stands by a closed Place's name; undefined for an open one. */
export const getClosedMark = (status?: BusinessStatusValue | null) => (status ? CLOSED_MARKS[status] : undefined);

export const isPermanentlyClosed = (status?: BusinessStatusValue | null) => status === 'CLOSED_PERMANENTLY';

interface PlaceHours {
  businessStatus?: BusinessStatusValue | null;
  openingHours?: Array<Pick<OpeningHour, 'day' | 'hours'>> | null;
}

/** The hours a Place can be visited in. A closed one keeps its stored hours, but nobody can come by them. */
export const getCurrentHours = ({ businessStatus, openingHours }: PlaceHours) =>
  getClosedMark(businessStatus) ? [] : openingHours ?? [];
