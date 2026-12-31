import type { Change } from './work.ts';

/** One document and the version it reached (`CommandAccepted.versions`, ADR-0078). */
export interface DocVersion {
  readonly aggregateId: string;
  readonly version: number;
}

/** What the client waits for on its next read: `<kind>/<id>`, such as `task/<seriesId>`, `mark/<occurrenceKey>` or
 * `balance/<memberId>`. A line of the statement is waited for by itself: several events carry the same balance, and
 * another one can bring it before the line. The day marker is not read, and a credential and a connection not
 * finished never leave the write table. */
const NOT_WAITED_FOR: ReadonlySet<string> = new Set(['DAYDONE', 'CREDENTIAL', 'PENDING']);

export const versionsOf = (change: Change): DocVersion[] =>
  change.puts.flatMap(({ doc }) => (NOT_WAITED_FOR.has(doc.kind) ? [] : [{ aggregateId: `${doc.kind.toLowerCase()}/${doc.id}`, version: doc.version }]));
