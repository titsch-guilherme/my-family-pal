import type { CloudEvent } from '@mfp/contracts';
import type { AnyDoc, DocKind, DocMap, FamilyDirectory } from '../../../domain/model.ts';
import { ConcurrentUpdateError, type Commit, type HealthRepository, type MemberDirectory } from '../../../ports/health-repository.ts';
import { toCloudEvent } from '../outbox/cloud-event.ts';

const key = (familyId: string, kind: DocKind, id: string) => `${familyId}|${kind}|${id}`;

/** In-memory adapter (tests and the `memory` local profile): same version checks as DynamoDB, one "transaction" per commit. */
export class MemoryHealthRepository implements HealthRepository {
  readonly docs = new Map<string, AnyDoc>();
  readonly outbox: CloudEvent[] = [];
  /** Test hook: runs before the version checks of the next commit (simulates a concurrent writer). */
  beforeNextCommit: (() => void) | undefined;

  get<K extends DocKind>(familyId: string, kind: K, id: string): Promise<DocMap[K] | undefined> {
    return Promise.resolve(this.docs.get(key(familyId, kind, id)) as DocMap[K] | undefined);
  }

  list<K extends DocKind>(familyId: string, kind: K, memberId?: string | null): Promise<DocMap[K][]> {
    return Promise.resolve(
      [...this.docs.values()].filter(
        (d): d is DocMap[K] => d.familyId === familyId && d.kind === kind && (memberId === undefined || d.memberId === memberId),
      ),
    );
  }

  commit({ familyId, change, meta }: Commit): Promise<void> {
    const hook = this.beforeNextCommit;
    this.beforeNextCommit = undefined;
    hook?.();
    for (const expected of change.expected) {
      if (this.docs.get(key(familyId, expected.kind, expected.id))?.version !== expected.version) {
        return Promise.reject(new ConcurrentUpdateError());
      }
    }
    for (const doc of change.puts) this.docs.set(key(familyId, doc.kind, doc.id), doc);
    for (const ref of change.deletes) this.docs.delete(key(familyId, ref.kind, ref.id));
    for (const event of change.events) this.outbox.push(toCloudEvent(event, meta));
    return Promise.resolve();
  }
}

/** In-memory family projection (tests and the `memory` local profile, seeded with the sample family). */
export class MemoryMemberDirectory implements MemberDirectory {
  readonly families = new Map<string, FamilyDirectory>();

  constructor(families: ReadonlyArray<FamilyDirectory> = []) {
    for (const family of families) this.families.set(family.familyId, family);
  }

  get(familyId: string): Promise<FamilyDirectory | undefined> {
    return Promise.resolve(this.families.get(familyId));
  }
}
