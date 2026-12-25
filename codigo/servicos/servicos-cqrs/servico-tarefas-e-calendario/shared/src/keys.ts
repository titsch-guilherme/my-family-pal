// Occurrence key (ADR-0087): series, original date, member (or `open`) and part of the day. Opaque to the client. It has
// no `/`, `:` or `,`, which separate the pairs of `versions` (ADR-0078).
import { DAY_PARTS, type DayPart } from './model.ts';

export const OPEN = 'open';
const NO_DATE = 'no-date';

export interface KeyParts {
  readonly seriesId: string;
  readonly date: string | null;
  /** Position in an after-completion chain, where two occurrences may have the same date. */
  readonly link?: number;
  readonly memberId: string | null;
  readonly dayPart: DayPart | null;
}

export const occurrenceKey = ({ seriesId, date, link, memberId, dayPart }: KeyParts): string =>
  [seriesId, `${date ?? NO_DATE}${link === undefined ? '' : `+${link}`}`, memberId ?? OPEN, ...(dayPart ? [dayPart] : [])].join('~');

/** The key without the series id: how a series names its own occurrences. */
export const slotOf = (key: string): string => key.slice(key.indexOf('~') + 1);

const DATE_PART = /^(\d{4}-\d{2}-\d{2}|no-date)(?:\+(\d{1,9}))?$/;

/** `undefined` when the text is not a key of this service. */
export const parseKey = (key: string): KeyParts | undefined => {
  const [seriesId, datePart, member, dayPart, ...rest] = key.split('~');
  const match = DATE_PART.exec(datePart ?? '');
  if (!seriesId || !match || !member || rest.length > 0) return undefined;
  if (dayPart !== undefined && !DAY_PARTS.includes(dayPart as DayPart)) return undefined;
  return {
    seriesId,
    date: match[1] === NO_DATE ? null : (match[1] as string),
    ...(match[2] !== undefined ? { link: Number(match[2]) } : {}),
    memberId: member === OPEN ? null : member,
    dayPart: (dayPart as DayPart | undefined) ?? null,
  };
};
