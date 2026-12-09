import type { FamilyView, InvitePreviewView, UserView } from '../../../domain/views.ts';
import type { ReadModelRepository, WriteModelSource } from '../../../ports/read-model.ts';

/** In-memory read model (tests and the `memory` local profile). */
export class MemoryReadModel implements ReadModelRepository {
  readonly families = new Map<string, FamilyView>();
  readonly users = new Map<string, UserView>();
  readonly previews = new Map<string, InvitePreviewView>();

  getFamily(familyId: string) {
    return Promise.resolve(this.families.get(familyId));
  }

  putFamilyIfNewer(view: FamilyView): Promise<'applied' | 'skipped'> {
    const current = this.families.get(view.familyId);
    if (current && current.version >= view.version) return Promise.resolve('skipped');
    this.families.set(view.familyId, view);
    return Promise.resolve('applied');
  }

  deleteFamily(familyId: string) {
    this.families.delete(familyId);
    return Promise.resolve();
  }

  getUser(userId: string) {
    return Promise.resolve(this.users.get(userId));
  }

  putUserIfNewer(view: UserView): Promise<'applied' | 'skipped'> {
    const current = this.users.get(view.userId);
    if (current && current.version >= view.version) return Promise.resolve('skipped');
    this.users.set(view.userId, view);
    return Promise.resolve('applied');
  }

  deleteUser(userId: string) {
    this.users.delete(userId);
    return Promise.resolve();
  }

  getPreview(tokenHash: string) {
    return Promise.resolve(this.previews.get(tokenHash));
  }

  putPreview(view: InvitePreviewView) {
    this.previews.set(view.tokenHash, view);
    return Promise.resolve();
  }

  deletePreview(tokenHash: string) {
    this.previews.delete(tokenHash);
    return Promise.resolve();
  }
}

/** Write-model source over plain maps (tests feed it with the command side's state). */
export class MemoryWriteModelSource implements WriteModelSource {
  readonly families = new Map<string, FamilyView>();
  readonly users = new Map<string, UserView>();

  getFamily(familyId: string) {
    return Promise.resolve(this.families.get(familyId));
  }

  getUser(userId: string) {
    return Promise.resolve(this.users.get(userId));
  }
}
