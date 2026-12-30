import type { AnyDoc, DocKind, DocMap, FamilyDirectory, SessionHeader } from '../domain/model.ts';
import type { Reveal } from '../domain/reveal.ts';

/** Family projection with its own version (optimistic writes by concurrent projector runs). */
export interface StoredDirectory {
  readonly directory: FamilyDirectory;
  readonly version: number;
}

/** See `ReadModelRepository.progressOf`. */
export type DocProgress = { readonly version: number } | 'removed' | undefined;

/** The operators' reveals still open, copied from the identity events (RN-BKO-VISAO-005). */
export interface RevealCopies {
  /** Never shortens one already stored: events may arrive twice or out of order. */
  putReveal(reveal: Reveal): Promise<void>;
  /** May answer one that is over: who reads it compares the deadline. */
  getReveal(familyId: string, memberId: string, operatorId: string): Promise<Reveal | undefined>;
}

/**
 * Read model (`-read` table, ADR-0020): copies of the command side's documents, moved forward by the projector, and
 * the family projection built from the identity events. Reads always carry the family.
 */
export interface ReadModelRepository extends RevealCopies {
  get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined>;
  list<K extends DocKind>(familyId: string, kind: K, memberId?: string | null): Promise<DocMap[K][]>;
  /** Every session of the family without its exercises: the history grows without end and the Home reads all of it. */
  listSessionHeaders(familyId: string): Promise<SessionHeader[]>;
  /**
   * How far the projection got with one document (ADR-0078): its version, `removed` when it left a tombstone, or
   * `undefined` when the projection has not seen it yet.
   */
  progressOf(familyId: string, kind: DocKind, id: string): Promise<DocProgress>;
  /** Writes the document only if it is newer than the stored one and was not deleted (tombstone). */
  putIfNewer(doc: AnyDoc): Promise<void>;
  /** Removes the document and leaves a tombstone, so a late copy never brings it back. */
  remove(familyId: string, kind: DocKind, id: string): Promise<void>;
  getDirectory(familyId: string): Promise<StoredDirectory | undefined>;
  /** @throws DirectoryConflictError when `expectedVersion` is no longer the stored one. FamilyDeletedError: the family is gone. */
  putDirectory(directory: FamilyDirectory, expectedVersion: number | undefined): Promise<void>;
  /** For good: a late event of the family never brings its members back. */
  deleteDirectory(familyId: string): Promise<void>;
}

/** The command side's documents (`-write` table, consistent reads): the projector re-reads what an event touched. */
export interface WriteModelSource {
  get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined>;
  list<K extends DocKind>(familyId: string, kind: K, memberId?: string | null): Promise<DocMap[K][]>;
}

export class DirectoryConflictError extends Error {
  constructor() {
    super('The family projection changed concurrently.');
    this.name = 'DirectoryConflictError';
  }
}

export class FamilyDeletedError extends Error {
  constructor() {
    super('The family was deleted.');
    this.name = 'FamilyDeletedError';
  }
}

export interface Clock {
  now(): Date;
}
