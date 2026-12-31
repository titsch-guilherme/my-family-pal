// Items of a document in either DynamoDB table (ADR-0020), without the SDK. A document has one main item and, when a query
// needs it from another angle, a copy written in the same transaction:
//   TASK#<id>                 every series            OPEN#<id>            the ones that may still have an occurrence
//   MARK#<date>#<key>         mark by original date   SHOWN#<day>#<key>    the ones shown on another day
//   DAYDONE#<date>~<memberId> the member finished the day
//   TEMPLATE#<id>             a template of the task box
//   BALANCE#<memberId>        stars of a member      STAR#<memberId>~<id>  a line of the statement, by time
//   REWARD#<id>               a reward
//   REQUEST#<id>              a request of a reward  ASKED#waiting#<id>    without an answer
//                                                    ASKED#<day>#<id>      declined on that day
//   CALEVENT#<id>             a calendar event       ONDAY#<day>#<id>     a short one, by its first day
//                                                    LASTS#<day>#<id>     a long or repeating one, by its last day
//   CONNECTION#<id>           a connected account or link
//   CREDENTIAL#<id>           its token or link, encrypted, only in the write table
//   PENDING#<state>           a connection being authorized, only in the write table, for minutes
//   REMINDERS#<item>          reminders waiting, only in the write table; its next time is also in the partition REMINDERS
// The board then reads its period with range queries, whatever the size of the history.
import { addDays } from './dates.ts';
import { daysOf, isLong, lastDayOf, NEVER_ENDS, SHORT_DAYS } from './calendar.ts';
import { parseKey } from './keys.ts';
import type { AnyDoc, DocKind, ReminderPlan } from './model.ts';
import { shownOn } from './occurrences.ts';

const NO_DATE = '0000-00-00';

export const familyPk = (familyId: string): string => `FAMILY#${familyId}`;

export const mainSk = (kind: DocKind, id: string): string => (kind === 'MARK' ? `MARK#${parseKey(id)?.date ?? NO_DATE}#${id}` : `${kind}#${id}`);

/** Sort keys of the copies of a document, besides the main item. */
export const copySks = (doc: AnyDoc): string[] => {
  if (doc.kind === 'TASK') return doc.finished || doc.deleted ? [] : [`OPEN#${doc.id}`];
  if (doc.kind === 'CALEVENT') {
    if (doc.deleted) return [];
    return [isLong(doc) ? `LASTS#${lastDayOf(doc)}#${doc.id}` : `ONDAY#${daysOf(doc.when)[0]}#${doc.id}`];
  }
  if (doc.kind === 'REQUEST') {
    if (doc.status === 'waiting') return [`ASKED#waiting#${doc.id}`];
    return doc.status === 'declined' && doc.decidedAt ? [`ASKED#${doc.decidedAt.slice(0, 10)}#${doc.id}`] : [];
  }
  if (doc.kind !== 'MARK') return [];
  const date = parseKey(doc.id)?.date ?? null;
  const day = shownOn(doc, date);
  return day === null || day === date ? [] : [`SHOWN#${day}#${doc.id}`];
};

/** Partition with the next time of every plan of reminders, whatever the family: what the sweep reads. */
export const DUE_REMINDERS_PK = 'REMINDERS';
export const dueReminderSk = (plan: Pick<ReminderPlan, 'familyId' | 'id' | 'nextAt'>): string | undefined => (plan.nextAt === null ? undefined : `${plan.nextAt}#${plan.familyId}#${plan.id}`);

/** Requests declined since a day and, as letters sort after digits, every one that waits. */
export const askedRange = (since: string): readonly [string, string] => [`ASKED#${since}`, 'ASKED#waiting#~~'];

/** Bounds of a range query over `MARK#` or `SHOWN#` (`~` sorts after every character of a key). */
export const dayRange = (prefix: 'MARK' | 'SHOWN', from: string, to: string): readonly [string, string] => [`${prefix}#${from}#`, `${prefix}#${to}#~~`];

/** Every event that may be on a day of the period, with a day to spare on both ends, as the day belongs to the device. */
export const eventRanges = (from: string, to: string): ReadonlyArray<readonly [string, string]> => [
  [`ONDAY#${addDays(from, -SHORT_DAYS)}#`, `ONDAY#${addDays(to, 1)}#~~`],
  [`LASTS#${addDays(from, -1)}#`, `LASTS#${NEVER_ENDS}#~~`],
];
