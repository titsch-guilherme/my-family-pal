// Read your own write by document version (ADR-0078, amendment of 2026-12-20, DEC-900). In health the aggregate is the
// document: the command answers each document it wrote or removed, and the next read waits until the projection has it.
import type { DocKind } from './model.ts';
import type { Change } from './work.ts';

/** One document and the version it reached (`CommandAccepted.versions`, `@mfp/contracts`). */
export interface DocVersion {
  readonly aggregateId: string;
  readonly version: number;
}

/**
 * The `aggregateId` of a document in `CommandAccepted.versions`: `<kind>/<id>`, kind in lower case (`session/01J…`).
 * The kind lets a list query know which of the pairs it reads, including a document that does not exist there yet.
 */
export const versionedId = (kind: DocKind, id: string): string => `${kind.toLowerCase()}/${id}`;

/**
 * Not answered: the marker of the session in progress, which the projection never copies, and the log of the plans in
 * force, which the projector copies before the plan it follows (who waits for the plan has the log too, DEC-318).
 */
const NOT_ANSWERED: ReadonlySet<DocKind> = new Set<DocKind>(['ACTIVE', 'PLANLOG']);

/**
 * Each document the change wrote with the version it reached, and each one it removed with the version after the last
 * one read (the projection keeps a removal as a tombstone, which satisfies any version: ids are never reused).
 *
 * A change without events answers none: the projection copies documents only after an event, so it never gets that
 * version, and every read of a session would wait until it gave up (a set logged or a draft saved, DIV-1631).
 */
export const versionsOf = (change: Change): DocVersion[] => change.events.length === 0 ? [] : [
  ...change.puts.filter((doc) => !NOT_ANSWERED.has(doc.kind)).map((doc) => ({ aggregateId: versionedId(doc.kind, doc.id), version: doc.version })),
  ...change.deletes
    .filter((ref) => !NOT_ANSWERED.has(ref.kind))
    .map((ref) => ({ aggregateId: versionedId(ref.kind, ref.id), version: (change.expected.find((e) => e.kind === ref.kind && e.id === ref.id)?.version ?? 0) + 1 })),
];
