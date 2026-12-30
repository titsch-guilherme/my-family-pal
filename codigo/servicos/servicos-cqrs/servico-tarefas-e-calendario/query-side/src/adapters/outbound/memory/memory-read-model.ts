import type { AnyDoc, FamilyDirectory } from '@mfp/servico-tarefas-e-calendario-shared';
import { MemoryTaskReader } from '@mfp/servico-tarefas-e-calendario-shared/memory';
import { DirectoryConflictError, FamilyDeletedError, type ReadModelRepository, type StoredDirectory, type WriteModelSource } from '../../../ports/read-model.ts';

/** In-memory read model (tests and the `memory` local profile). */
export class MemoryReadModel extends MemoryTaskReader implements ReadModelRepository {
  readonly directories = new Map<string, StoredDirectory>();
  readonly deletedFamilies = new Set<string>();

  constructor(directories: ReadonlyArray<FamilyDirectory> = []) {
    super();
    for (const directory of directories) this.directories.set(directory.familyId, { directory, version: 1 });
  }

  putIfNewer(doc: AnyDoc): Promise<void> {
    const key = this.keyOf(doc.familyId, doc.kind, doc.id);
    if ((this.docs.get(key)?.version ?? 0) < doc.version) this.docs.set(key, doc);
    return Promise.resolve();
  }

  getDirectory(familyId: string): Promise<StoredDirectory | undefined> {
    return Promise.resolve(this.directories.get(familyId));
  }

  putDirectory(directory: FamilyDirectory, expectedVersion: number | undefined): Promise<void> {
    if (this.deletedFamilies.has(directory.familyId)) return Promise.reject(new FamilyDeletedError());
    if (this.directories.get(directory.familyId)?.version !== expectedVersion) return Promise.reject(new DirectoryConflictError());
    this.directories.set(directory.familyId, { directory, version: (expectedVersion ?? 0) + 1 });
    return Promise.resolve();
  }

  deleteDirectory(familyId: string): Promise<void> {
    this.directories.delete(familyId);
    this.deletedFamilies.add(familyId);
    return Promise.resolve();
  }
}

/** In-memory stand-in of the command side's documents. */
export class MemoryWriteModelSource extends MemoryTaskReader implements WriteModelSource {
  put(doc: AnyDoc): void {
    this.docs.set(this.keyOf(doc.familyId, doc.kind, doc.id), doc);
  }
}
