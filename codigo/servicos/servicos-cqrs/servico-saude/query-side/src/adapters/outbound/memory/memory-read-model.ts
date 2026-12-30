import { SESSION_HEADER, type AnyDoc, type DocKind, type DocMap, type FamilyDirectory, type SessionHeader } from '../../../domain/model.ts';
import type { Reveal } from '../../../domain/reveal.ts';
import { DirectoryConflictError, FamilyDeletedError, type DocProgress, type ReadModelRepository, type StoredDirectory, type WriteModelSource } from '../../../ports/read-model.ts';

const key = (familyId: string, kind: DocKind, id: string) => `${familyId}|${kind}|${id}`;

/** In-memory read model (tests and the `memory` local profile). */
export class MemoryReadModel implements ReadModelRepository {
  readonly docs = new Map<string, AnyDoc | { readonly deleted: true }>();
  readonly directories = new Map<string, StoredDirectory>();
  readonly deletedFamilies = new Set<string>();

  constructor(directories: ReadonlyArray<FamilyDirectory> = []) {
    for (const directory of directories) this.directories.set(directory.familyId, { directory, version: 1 });
  }

  get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined> {
    const doc = this.docs.get(key(familyId, kind, id));
    return Promise.resolve(doc && !('deleted' in doc) ? (doc as DocMap[K]) : undefined);
  }

  list<K extends DocKind>(familyId: string, kind: K, memberId?: string | null): Promise<DocMap[K][]> {
    return Promise.resolve(
      [...this.docs.values()].filter(
        (d): d is DocMap[K] => !('deleted' in d) && d.familyId === familyId && d.kind === kind && (memberId === undefined || d.memberId === memberId),
      ),
    );
  }

  async listSessionHeaders(familyId: string): Promise<SessionHeader[]> {
    return (await this.list(familyId, 'SESSION')).map((s) => Object.fromEntries(SESSION_HEADER.map((name) => [name, s[name]])) as unknown as SessionHeader);
  }

  progressOf(familyId: string, kind: DocKind, id: string): Promise<DocProgress> {
    const doc = this.docs.get(key(familyId, kind, id));
    return Promise.resolve(!doc ? undefined : 'deleted' in doc ? 'removed' : { version: doc.version });
  }

  putIfNewer(doc: AnyDoc): Promise<void> {
    const current = this.docs.get(key(doc.familyId, doc.kind, doc.id));
    if (current && ('deleted' in current || current.version >= doc.version)) return Promise.resolve();
    this.docs.set(key(doc.familyId, doc.kind, doc.id), doc);
    return Promise.resolve();
  }

  remove(familyId: string, kind: DocKind, id: string): Promise<void> {
    this.docs.set(key(familyId, kind, id), { deleted: true });
    return Promise.resolve();
  }

  getDirectory(familyId: string): Promise<StoredDirectory | undefined> {
    return Promise.resolve(this.directories.get(familyId));
  }

  putDirectory(directory: FamilyDirectory, expectedVersion: number | undefined): Promise<void> {
    if (this.deletedFamilies.has(directory.familyId)) return Promise.reject(new FamilyDeletedError());
    const current = this.directories.get(directory.familyId);
    if (current?.version !== expectedVersion) return Promise.reject(new DirectoryConflictError());
    this.directories.set(directory.familyId, { directory, version: (expectedVersion ?? 0) + 1 });
    return Promise.resolve();
  }

  deleteDirectory(familyId: string): Promise<void> {
    this.directories.delete(familyId);
    this.deletedFamilies.add(familyId);
    return Promise.resolve();
  }

  readonly reveals = new Map<string, Reveal>();

  async putReveal(reveal: Reveal) {
    const k = `${reveal.familyId}|${reveal.memberId}|${reveal.operatorId}`;
    if ((this.reveals.get(k)?.revealedUntil ?? '') < reveal.revealedUntil) this.reveals.set(k, reveal);
  }

  async getReveal(familyId: string, memberId: string, operatorId: string) {
    return this.reveals.get(`${familyId}|${memberId}|${operatorId}`);
  }
}

/** In-memory stand-in of the command side's documents (tests). */
export class MemoryWriteModelSource implements WriteModelSource {
  readonly docs = new Map<string, AnyDoc>();

  put(doc: AnyDoc): void {
    this.docs.set(key(doc.familyId, doc.kind, doc.id), doc);
  }

  delete(familyId: string, kind: DocKind, id: string): void {
    this.docs.delete(key(familyId, kind, id));
  }

  get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined> {
    return Promise.resolve(this.docs.get(key(familyId, kind, id)) as DocMap[K] | undefined);
  }

  list<K extends DocKind>(familyId: string, kind: K, memberId?: string | null): Promise<DocMap[K][]> {
    return Promise.resolve(
      [...this.docs.values()].filter((d): d is DocMap[K] => d.familyId === familyId && d.kind === kind && (memberId === undefined || d.memberId === memberId)),
    );
  }
}
