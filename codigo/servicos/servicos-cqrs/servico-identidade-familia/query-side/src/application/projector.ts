import type { CloudEvent } from '@mfp/contracts';
import { firstName, type FamilyView, type InvitePreviewView, type UserView } from '../domain/views.ts';
import type { ReadModelRepository, WriteModelSource } from '../ports/read-model.ts';
import { SERVICE_SLUG } from '../service-info.ts';

export type ProjectionOutcome = 'applied' | 'skipped' | 'ignored';

/** `familyid` of account events (they belong to no family). */
export const NO_FAMILY = 'none';

const EVENT_PREFIX = `mfp.${SERVICE_SLUG}.`;

const idsIn = (data: unknown): string[] => {
  const d = (data ?? {}) as Record<string, unknown>;
  return ['userId', 'acceptedByUserId', 'createdBy'].flatMap((key) => (typeof d[key] === 'string' ? [d[key] as string] : []));
};

/** Only stored fields of the views (the source may carry storage attributes). */
const familyView = (f: FamilyView): FamilyView => ({
  familyId: f.familyId,
  name: f.name,
  ...(f.createdAt ? { createdAt: f.createdAt } : {}),
  ...(f.block ? { block: f.block } : {}),
  version: f.version,
  members: f.members.map((m) => ({
    memberId: m.memberId,
    displayName: m.displayName,
    kind: m.kind,
    role: m.role ?? null,
    status: m.status,
    accountLink: m.accountLink,
    ...(m.userId ? { userId: m.userId } : {}),
    createdAt: m.createdAt,
    ...(m.joinedAt ? { joinedAt: m.joinedAt } : {}),
  })),
  invites: f.invites.map((i) => ({
    inviteId: i.inviteId,
    type: i.type,
    targetMemberId: i.targetMemberId,
    invitedName: i.invitedName,
    tokenHash: i.tokenHash,
    ...(i.tokenCiphertext ? { tokenCiphertext: i.tokenCiphertext } : {}),
    createdByMemberId: i.createdByMemberId,
    createdAt: i.createdAt,
    expiresAt: i.expiresAt,
    status: i.status,
  })),
});

const userView = (u: UserView): UserView => ({
  userId: u.userId,
  email: u.email,
  displayName: u.displayName,
  ...(u.createdAt ? { createdAt: u.createdAt } : {}),
  ...(u.block ? { block: u.block } : {}),
  ...(u.pictureUrl ? { pictureUrl: u.pictureUrl } : {}),
  termsAcceptedVersion: u.termsAcceptedVersion,
  ...(u.termsAcceptedAt ? { termsAcceptedAt: u.termsAcceptedAt } : {}),
  ...(u.familyId ? { familyId: u.familyId } : {}),
  ...(u.memberId ? { memberId: u.memberId } : {}),
  ...(u.removedFromFamilyName ? { removedFromFamilyName: u.removedFromFamilyName } : {}),
  ...(u.preferences ? { preferences: u.preferences } : {}),
  ...(u.dataExports ? { dataExports: u.dataExports } : {}),
  ...(u.mcpAccess ? { mcpAccess: u.mcpAccess } : {}),
  ...(u.mcpNotice ? { mcpNotice: { version: u.mcpNotice.version, acceptedAt: u.mcpNotice.acceptedAt } } : {}),
  ...(u.mcpAccessHistory ? { mcpAccessHistory: u.mcpAccessHistory } : {}),
  ...(u.sessionsEndedAt ? { sessionsEndedAt: u.sessionsEndedAt } : {}),
  version: u.version,
});

/** Previews of the invites that can still be accepted; the rest, and those of a blocked family, answer "unavailable" by being absent. */
const previewsOf = (family: FamilyView): InvitePreviewView[] =>
  family.invites
    .filter((invite) => invite.status === 'open' && !family.block)
    .flatMap((invite) => {
      const inviter = family.members.find((m) => m.memberId === invite.createdByMemberId);
      return [
        {
          tokenHash: invite.tokenHash,
          familyId: family.familyId,
          inviteId: invite.inviteId,
          type: invite.type,
          familyName: family.name,
          inviterFirstName: firstName(inviter?.displayName ?? family.name),
          invitedName: invite.invitedName,
          expiresAt: invite.expiresAt,
        },
      ];
    });

/**
 * Brings the family and its invite previews to the state of the write model. The writes are separate and another
 * delivery may run between them, so the state is read again at the end: if the family changed or was deleted meanwhile,
 * this delivery may have written over what the other one left, and starts again from the new state (DIV-2961).
 */
const projectFamily = async (source: WriteModelSource, views: ReadModelRepository, familyId: string, userIds: Set<string>): Promise<boolean> => {
  let applied = false;
  let written: FamilyView['invites'] = [];
  for (;;) {
    const previous = await views.getFamily(familyId, true);
    const current = await source.getFamily(familyId);
    for (const member of [...(previous?.members ?? []), ...(current?.members ?? [])]) {
      if (member.userId) userIds.add(member.userId);
    }
    if (!current) {
      for (const invite of [...(previous?.invites ?? []), ...written]) await views.deletePreview(invite.tokenHash);
      if (previous) await views.deleteFamily(familyId);
      return applied || previous !== undefined;
    }
    const view = familyView(current);
    const moved = (await views.putFamilyIfNewer(view)) === 'applied';
    applied ||= moved;
    // The family and its previews are separate writes: a projection that failed between them left the family at this
    // version without the previews, and its retry finds nothing newer. So the same version writes them again (DIV-2960).
    if (!moved && previous?.version !== view.version) return applied;
    const open = previewsOf(view);
    const keep = new Set(open.map((p) => p.tokenHash));
    for (const preview of open) await views.putPreview(preview);
    for (const invite of [...(previous?.invites ?? []), ...view.invites]) {
      if (!keep.has(invite.tokenHash)) await views.deletePreview(invite.tokenHash);
    }
    written = view.invites;
    if ((await source.getFamily(familyId))?.version === view.version) return applied;
  }
};

/** Same rule as `projectFamily`: an account deleted while this delivery was writing does not come back (DIV-2961). */
const projectUser = async (source: WriteModelSource, views: ReadModelRepository, userId: string): Promise<boolean> => {
  const user = await source.getUser(userId);
  if (user) {
    const applied = (await views.putUserIfNewer(userView(user))) === 'applied';
    if (!applied || (await source.getUser(userId))) return applied;
  }
  if (!(await views.getUser(userId, true))) return false;
  await views.deleteUser(userId);
  return true;
};

/**
 * Idempotent projector of every `mfp.family.*` event: re-reads the family and the accounts the event touches from
 * the write model and moves the read model forward to that state (`IfNewer` by aggregate version). Redelivery, out of
 * order delivery and replays converge to the same documents. Other event types are `ignored`.
 */
export const createProjector =
  (source: WriteModelSource, views: ReadModelRepository) =>
  async (event: CloudEvent): Promise<ProjectionOutcome> => {
    if (!event.type.startsWith(EVENT_PREFIX)) return 'ignored';
    const userIds = new Set(idsIn(event.data));
    let applied = false;
    if (event.familyid && event.familyid !== NO_FAMILY) applied = await projectFamily(source, views, event.familyid, userIds);
    for (const userId of userIds) if (await projectUser(source, views, userId)) applied = true;
    return applied ? 'applied' : 'skipped';
  };

export type Projector = ReturnType<typeof createProjector>;
