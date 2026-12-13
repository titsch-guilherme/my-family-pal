import type { FamilyDirectory } from '../../../domain/members.ts';
import { DirectoryConflictError, type MirroredKind, type MirroredRecord } from '../../../ports/read-model.ts';

interface Stored {
  readonly id: string;
  readonly version: number;
  readonly deleted: boolean;
  readonly data?: unknown;
}

const key = (familyId: string, kind: MirroredKind, id: string) => `${familyId}#${kind}#${id}`;

/** In-memory copies of the write records and the family directory (local and tests). */
export class MemoryMirror {
  readonly records = new Map<string, Stored>();
  readonly directories = new Map<string, { directory: FamilyDirectory; version: number }>();

  async getRecord<T>(familyId: string, kind: MirroredKind, id: string): Promise<T | undefined> {
    const found = this.records.get(key(familyId, kind, id));
    return found && !found.deleted ? (structuredClone(found.data) as T) : undefined;
  }

  async listRecords<T>(familyId: string, kind: MirroredKind, idPrefix: string): Promise<T[]> {
    return (await this.#list(familyId, kind, idPrefix)).filter((r) => !r.deleted).map((r) => structuredClone(r.data) as T);
  }

  async listStored(familyId: string, kind: MirroredKind, idPrefix: string) {
    return (await this.#list(familyId, kind, idPrefix)).map(({ id, version, deleted }) => ({ id, version, deleted }));
  }

  async #list(familyId: string, kind: MirroredKind, idPrefix: string): Promise<Stored[]> {
    const prefix = key(familyId, kind, idPrefix);
    return [...this.records.entries()]
      .filter(([k]) => k.startsWith(prefix))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, r]) => r);
  }

  async putRecordIfNewer(record: MirroredRecord): Promise<'applied' | 'skipped'> {
    const k = key(record.familyId, record.kind, record.id);
    const current = this.records.get(k);
    if (current && current.version >= record.version) return 'skipped';
    this.records.set(k, { id: record.id, version: record.version, deleted: false, data: structuredClone(record.data) });
    return 'applied';
  }

  async removeRecord(familyId: string, kind: MirroredKind, id: string, version: number) {
    const k = key(familyId, kind, id);
    const current = this.records.get(k);
    this.records.set(k, { id, version: Math.max(version, current?.version ?? 0), deleted: true });
  }

  async getDirectory(familyId: string) {
    const found = this.directories.get(familyId);
    return found ? structuredClone(found) : undefined;
  }

  async putDirectory(directory: FamilyDirectory, expectedVersion: number | undefined) {
    const current = this.directories.get(directory.familyId);
    if ((current?.version ?? undefined) !== expectedVersion) throw new DirectoryConflictError();
    this.directories.set(directory.familyId, { directory: structuredClone(directory), version: (expectedVersion ?? 0) + 1 });
  }

  async deleteDirectory(familyId: string) {
    this.directories.delete(familyId);
  }
}
