import type { AccessView, FamilyView, InvitePreviewView, McpUseView, UserView } from '../../../domain/views.ts';
import type { AccessLog, AccountDirectory, ReadModelRepository, WriteModelSource } from '../../../ports/read-model.ts';

/** Same rule as the DynamoDB adapter: a document without `createdAt` is rewritten once at the same version. */
const isNewer = (current: { version: number; createdAt?: string | undefined }, view: { version: number }) =>
  current.version < view.version || (current.version === view.version && !current.createdAt);

/** In-memory read model (tests and the `memory` local profile). */
export class MemoryReadModel implements ReadModelRepository, AccountDirectory, AccessLog {
  readonly families = new Map<string, FamilyView>();
  readonly users = new Map<string, UserView>();
  readonly previews = new Map<string, InvitePreviewView>();
  readonly accesses = new Map<string, AccessView>();
  mcpUses: McpUseView[] = [];

  listAccounts() {
    return Promise.resolve({ families: [...this.families.values()], users: [...this.users.values()], accesses: [...this.accesses.values()], mcpUses: this.mcpUses });
  }

  listAccesses(userId: string) {
    return Promise.resolve([...this.accesses.values()].filter((a) => a.userId === userId));
  }

  recordAccess(access: AccessView) {
    this.accesses.set(`${access.userId}#${access.clientId}`, access);
    return Promise.resolve();
  }

  getFamily(familyId: string) {
    return Promise.resolve(this.families.get(familyId));
  }

  putFamilyIfNewer(view: FamilyView): Promise<'applied' | 'skipped'> {
    const current = this.families.get(view.familyId);
    if (current && !isNewer(current, view)) return Promise.resolve('skipped');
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
    if (current && !isNewer(current, view)) return Promise.resolve('skipped');
    this.users.set(view.userId, view);
    return Promise.resolve('applied');
  }

  deleteUser(userId: string) {
    this.users.delete(userId);
    for (const [key, access] of this.accesses) if (access.userId === userId) this.accesses.delete(key);
    this.mcpUses = this.mcpUses.filter((use) => use.userId !== userId);
    return Promise.resolve();
  }

  listMcpUses(userId: string) {
    return Promise.resolve(this.mcpUses.filter((use) => use.userId === userId));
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
