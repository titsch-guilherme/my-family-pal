import type { AnyDoc, DocKind, DocMap, FamilyDirectory, TaskReader } from '@mfp/servico-tarefas-e-calendario-shared';

/** Family projection with its own version (optimistic writes by concurrent projector runs). */
export interface StoredDirectory {
  readonly directory: FamilyDirectory;
  readonly version: number;
}

/** Read model (`-read` table, ADR-0020): copies of the command side's documents and the family projection. */
export interface ReadModelRepository extends TaskReader {
  get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined>;
  /** Writes the document and its copies only if it is newer than the stored one. */
  putIfNewer(doc: AnyDoc): Promise<void>;
  getDirectory(familyId: string): Promise<StoredDirectory | undefined>;
  /** @throws DirectoryConflictError when `expectedVersion` is no longer the stored one. */
  putDirectory(directory: FamilyDirectory, expectedVersion: number | undefined): Promise<void>;
  deleteDirectory(familyId: string): Promise<void>;
}

/** The command side's documents (`-write` table, consistent reads): the projector re-reads what an event touched. */
export interface WriteModelSource {
  get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined>;
}

export class DirectoryConflictError extends Error {
  constructor() {
    super('The family projection changed concurrently.');
    this.name = 'DirectoryConflictError';
  }
}

export interface Clock {
  now(): Date;
}
