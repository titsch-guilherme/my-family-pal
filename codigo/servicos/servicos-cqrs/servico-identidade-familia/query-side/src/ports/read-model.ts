import type { AccessView, FamilyView, InvitePreviewView, McpUseView, UserView } from '../domain/views.ts';

/**
 * Every account and family, for the backoffice only (ADR-0061): the family API never gets this port. The adapters
 * leave out what the lists do not need (invites, preferences, the history of the MCP access).
 */
export interface AccountDirectory {
  listAccounts(): Promise<{
    readonly families: ReadonlyArray<FamilyView>;
    readonly users: ReadonlyArray<UserView>;
    readonly accesses: ReadonlyArray<AccessView>;
    readonly mcpUses: ReadonlyArray<McpUseView>;
  }>;
  getFamily(familyId: string): Promise<FamilyView | undefined>;
  getUser(userId: string): Promise<UserView | undefined>;
  listAccesses(userId: string): Promise<ReadonlyArray<AccessView>>;
}

/** Written by the pre token trigger, the only place that sees every sign-in and refresh. */
export interface AccessLog {
  recordAccess(access: AccessView): Promise<void>;
}

/**
 * Read model (table `-read`). Every family read REQUIRES the family id (ADR-0020); "list everything" is only
 * in `AccountDirectory`.
 * Writes are only done by the projector and only move forward (`IfNewer`): redelivered or older events are skipped.
 */
/** Decrypts the stored invite token (ADR-0041); KMS in AWS, local AES-GCM in local/test. */
export interface InviteTokenOpener {
  open(ciphertext: string, context: { readonly familyId: string; readonly tokenHash: string }): Promise<string>;
}

export interface ReadModelRepository {
  /** `consistent` sees every write already done: the projector decides from it what to write or clean (DIV-2961). */
  getFamily(familyId: string, consistent?: boolean): Promise<FamilyView | undefined>;
  putFamilyIfNewer(view: FamilyView): Promise<'applied' | 'skipped'>;
  deleteFamily(familyId: string): Promise<void>;
  getUser(userId: string, consistent?: boolean): Promise<UserView | undefined>;
  putUserIfNewer(view: UserView): Promise<'applied' | 'skipped'>;
  deleteUser(userId: string): Promise<void>;
  /** Written by the MCP gate of the command side, not projected. */
  listMcpUses(userId: string): Promise<ReadonlyArray<McpUseView>>;
  getPreview(tokenHash: string): Promise<InvitePreviewView | undefined>;
  putPreview(view: InvitePreviewView): Promise<void>;
  deletePreview(tokenHash: string): Promise<void>;
}

/**
 * Current state announced by an event, read from the service's own write table (03-cqrs-e-eventos §7: projections
 * can be rebuilt from the write table). The events stay thin (no names), so the projector reads the state they
 * point to; the shapes are the write model's, as stored.
 */
export interface WriteModelSource {
  getFamily(familyId: string): Promise<FamilyView | undefined>;
  getUser(userId: string): Promise<UserView | undefined>;
}
