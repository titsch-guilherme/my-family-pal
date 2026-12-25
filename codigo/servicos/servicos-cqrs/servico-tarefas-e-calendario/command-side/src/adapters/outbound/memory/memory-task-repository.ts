import type { CloudEvent } from '@mfp/contracts';
import type { FamilyDirectory } from '@mfp/servico-tarefas-e-calendario-shared';
import { MemoryTaskReader } from '@mfp/servico-tarefas-e-calendario-shared/memory';
import { ConcurrentUpdateError, type Commit, type MemberDirectory, type TaskRepository } from '../../../ports/task-repository.ts';
import { toCloudEvent } from '../outbox/cloud-event.ts';

/** In-memory adapter (tests and the `memory` local profile), with the same version checks as DynamoDB. */
export class MemoryTaskRepository extends MemoryTaskReader implements TaskRepository {
  readonly outbox: CloudEvent[] = [];
  /** Test hook: runs before the version checks of the next commit (another writer at the same moment). */
  beforeNextCommit: (() => Promise<unknown>) | undefined;

  async commit({ familyId, change, meta }: Commit): Promise<void> {
    const hook = this.beforeNextCommit;
    this.beforeNextCommit = undefined;
    await hook?.();
    for (const { doc, before } of change.puts) {
      if (this.docs.get(this.keyOf(familyId, doc.kind, doc.id))?.version !== before?.version) throw new ConcurrentUpdateError();
    }
    for (const { kind, id, version } of change.unchanged) {
      if (this.docs.get(this.keyOf(familyId, kind, id))?.version !== version) throw new ConcurrentUpdateError();
    }
    for (const { doc } of change.puts) this.docs.set(this.keyOf(familyId, doc.kind, doc.id), doc);
    for (const event of change.events) this.outbox.push(toCloudEvent(event, meta));
  }
}

/** In-memory family projection. */
export class MemoryMemberDirectory implements MemberDirectory {
  readonly families = new Map<string, FamilyDirectory>();

  constructor(families: ReadonlyArray<FamilyDirectory> = []) {
    for (const family of families) this.families.set(family.familyId, family);
  }

  get(familyId: string): Promise<FamilyDirectory | undefined> {
    return Promise.resolve(this.families.get(familyId));
  }
}
