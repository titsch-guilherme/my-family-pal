// Read your own write by document version (ADR-0078, amendment of 2026-12-20, DEC-900). In nutrition the aggregate is the
// document: the command answers each document it wrote or removed, and the next read waits until the projection has it.
import type { RecordKind } from './events.ts';

/** One document and the version it reached (`CommandAccepted.versions`, `@mfp/contracts`). */
export interface DocVersion {
  /** `<kind>/<id>` (`recipe/01J…`): the kind lets a query know which of the pairs it reads. */
  readonly aggregateId: string;
  readonly version: number;
}

/**
 * Records no query waits for (DEC-317): the uniqueness markers and the pointer of an entry live only on the write side,
 * and a version of the target history is projected before the target written with it, which the answer already has.
 */
const NOT_ANSWERED: ReadonlySet<RecordKind> = new Set<RecordKind>(['guard', 'entryref', 'targetsversion']);

interface Written {
  readonly puts?: ReadonlyArray<{ readonly record: { readonly kind: RecordKind; readonly id: string; readonly version: number } }>;
  readonly deletes?: ReadonlyArray<{ readonly kind: RecordKind; readonly id: string; readonly expectedVersion: number }>;
}

/**
 * Each document the command wrote with the version it reached, and each one it removed with the version after the last
 * one read (the projection keeps a removal as a tombstone, which satisfies any version: those ids are never reused).
 */
export const versionsOf = (written: Written): DocVersion[] => [
  ...(written.puts ?? []).filter(({ record }) => !NOT_ANSWERED.has(record.kind)).map(({ record }) => ({ aggregateId: `${record.kind}/${record.id}`, version: record.version })),
  ...(written.deletes ?? []).filter((d) => !NOT_ANSWERED.has(d.kind)).map((d) => ({ aggregateId: `${d.kind}/${d.id}`, version: d.expectedVersion + 1 })),
];
