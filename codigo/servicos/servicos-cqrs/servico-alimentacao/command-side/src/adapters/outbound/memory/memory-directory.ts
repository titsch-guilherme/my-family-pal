import type { FamilyDirectory, MemberDirectory } from '../../../ports/directory.ts';

/** In-memory family directory: tests and local runs without the identity events. */
export class MemoryDirectory implements MemberDirectory {
  readonly families = new Map<string, FamilyDirectory>();

  constructor(families: ReadonlyArray<FamilyDirectory> = []) {
    for (const f of families) this.families.set(f.familyId, f);
  }

  get(familyId: string): Promise<FamilyDirectory | undefined> {
    return Promise.resolve(structuredClone(this.families.get(familyId)));
  }
}
