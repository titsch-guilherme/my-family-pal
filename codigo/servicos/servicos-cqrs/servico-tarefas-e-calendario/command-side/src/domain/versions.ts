import type { Change } from './work.ts';

/** One document and the version it reached (`CommandAccepted.versions`, ADR-0078). */
export interface DocVersion {
  readonly aggregateId: string;
  readonly version: number;
}

/** What the client waits for on its next read: `<kind>/<id>`, such as `task/<seriesId>`, `mark/<occurrenceKey>` or
 * `balance/<memberId>`. The day marker is not read, and the projector writes a line of the statement before the balance
 * that counts it: waiting for the balance is enough. */
const NOT_WAITED_FOR: ReadonlySet<string> = new Set(['DAYDONE', 'STAR']);

export const versionsOf = (change: Change): DocVersion[] =>
  change.puts.flatMap(({ doc }) => (NOT_WAITED_FOR.has(doc.kind) ? [] : [{ aggregateId: `${doc.kind.toLowerCase()}/${doc.id}`, version: doc.version }]));
