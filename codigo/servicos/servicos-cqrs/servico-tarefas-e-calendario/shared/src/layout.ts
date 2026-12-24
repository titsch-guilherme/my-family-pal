// Items of a document in either DynamoDB table (ADR-0020), without the SDK. A document has one main item and, when a query
// needs it from another angle, a copy written in the same transaction:
//   TASK#<id>                 every series            OPEN#<id>            the ones that may still have an occurrence
//   MARK#<date>#<key>         mark by original date   SHOWN#<day>#<key>    the ones shown on another day
//   DAYDONE#<date>~<memberId> the member finished the day
//   TEMPLATE#<id>             a template of the task box
// The board then reads its period with range queries, whatever the size of the history.
import { parseKey } from './keys.ts';
import type { AnyDoc, DocKind } from './model.ts';
import { shownOn } from './occurrences.ts';

const NO_DATE = '0000-00-00';

export const familyPk = (familyId: string): string => `FAMILY#${familyId}`;

export const mainSk = (kind: DocKind, id: string): string => (kind === 'MARK' ? `MARK#${parseKey(id)?.date ?? NO_DATE}#${id}` : `${kind}#${id}`);

/** Sort keys of the copies of a document, besides the main item. */
export const copySks = (doc: AnyDoc): string[] => {
  if (doc.kind === 'TASK') return doc.finished || doc.deleted ? [] : [`OPEN#${doc.id}`];
  if (doc.kind !== 'MARK') return [];
  const date = parseKey(doc.id)?.date ?? null;
  const day = shownOn(doc, date);
  return day === null || day === date ? [] : [`SHOWN#${day}#${doc.id}`];
};

/** Bounds of a range query over `MARK#` or `SHOWN#` (`~` sorts after every character of a key). */
export const dayRange = (prefix: 'MARK' | 'SHOWN', from: string, to: string): readonly [string, string] => [`${prefix}#${from}#`, `${prefix}#${to}#~~`];
