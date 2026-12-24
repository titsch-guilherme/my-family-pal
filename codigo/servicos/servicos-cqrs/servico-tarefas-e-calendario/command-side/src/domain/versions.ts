import type { Change } from './work.ts';

/** One document and the version it reached (`CommandAccepted.versions`, ADR-0078). */
export interface DocVersion {
  readonly aggregateId: string;
  readonly version: number;
}

/** What the client waits for on its next read: `<kind>/<id>`, such as `task/<seriesId>`, `mark/<occurrenceKey>` or
 * `balance/<memberId>`. The day marker is not read. */
export const versionsOf = (change: Change): DocVersion[] =>
  change.puts.flatMap(({ doc }) => (doc.kind === 'DAYDONE' ? [] : [{ aggregateId: `${doc.kind.toLowerCase()}/${doc.id}`, version: doc.version }]));
