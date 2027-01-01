import type { AggregateVersion } from '@mfp/contracts';
import type { Actor, CommandOutput, IdempotencyContext } from '@mfp/service-kit';
import { ConflictError, DomainError, ForbiddenError } from '@mfp/service-kit/errors';
import { Draft, type Change } from '../domain/draft.ts';
import type { Family, MemberKind, MemberRole, UserAccount } from '../domain/model.ts';
import type { PreferencesUpdate } from '../domain/preferences.ts';
import { grantMcpAccess, revokeMcpAccess, type McpAccessAuthor } from '../domain/mcp-access.ts';
import { acceptMcpNotice, allowMcpClient, disconnectMcpClient, refuseMcpClient, withdrawMcpNotice } from '../domain/mcp-connections.ts';
import * as rules from '../domain/rules.ts';
import { inviteLinkUrl, sealInviteLink } from './invite-link-replay.ts';
import {
  ConcurrentUpdateError,
  type Clock,
  type IdGenerator,
  type IdentityRepository,
  type InviteTokenSealer,
  type InviteTokens,
  type Snapshot,
} from '../ports/identity-repository.ts';

export interface CommandDeps {
  readonly repo: IdentityRepository;
  readonly clock: Clock;
  readonly ids: IdGenerator;
  readonly tokens: InviteTokens;
  readonly sealer: InviteTokenSealer;
  /** Version of the Terms of Use and Privacy Policy in force (RN-IDF-AUTH-011). */
  readonly termsVersion: string;
  /** Version of the notice of the MCP in force (RN-IA-MCP-004). */
  readonly mcpNoticeVersion: number;
  /** `https://my-family-pal.com` in prod, `https://dev.my-family-pal.com` in dev (RN-IDF-CONVITE-006). */
  readonly inviteBaseUrl: string;
}

/** What every command receives from the HTTP adapter. */
export interface CommandEnvelope {
  readonly actor: Actor;
  readonly correlationId: string;
  readonly traceparent: string;
  readonly idempotency: IdempotencyContext;
}

const MAX_ATTEMPTS = 3;

interface Plan<R> {
  /** Family the command works on (`undefined`: the actor's current family, if any). */
  readonly familyId?: string | undefined;
  /** Account the command works on when it is not the actor's (system and operator commands only). */
  readonly subject?: string | undefined;
  /** Accepts a `system` actor (the test-account cleanup, ADR-0066). */
  readonly allowSystem?: boolean | undefined;
  /** Only for an operator of the backoffice, whom `@mfp/admin-kit` has already authorized (ADR-0061). */
  readonly by?: 'operator' | undefined;
  /**
   * The actor leaves their current family, when it is not `familyId`, in the same transaction (RF-IDF-CONVITE-013,
   * cr01 IDF-006): the draft starts on that family and `apply` moves on to `familyId`.
   */
  readonly leaveCurrentFamily?: boolean | undefined;
  readonly apply: (draft: Draft, before: Snapshot) => R;
  readonly output: (result: R, change: Change) => CommandOutput;
  /** Effect outside the write model that has to happen for the command to be saved; repeated on a retry. */
  readonly beforeCommit?: ((change: Change) => Promise<unknown>) | undefined;
  /** What the idempotency record keeps when it must not be the response itself (a secret in it, cr01 IDF-005). */
  readonly stored?: ((output: CommandOutput) => CommandOutput) | undefined;
}

/**
 * Runs one command: reads the family and the accounts of its members, applies the rule to a draft and commits
 * state + outbox + idempotency in one transaction. A concurrent change of the same family or account is retried
 * on fresh state (two simultaneous accepts of one link: only the first wins, RN-IDF-CONVITE-014).
 */
export const run = async <R>(deps: Pick<CommandDeps, 'repo' | 'clock' | 'ids'>, envelope: CommandEnvelope, plan: Plan<R>): Promise<CommandOutput> => {
  const { actor } = envelope;
  const operator = actor.type === 'admin';
  const person = actor.type === 'user' || actor.type === 'assistant';
  if (plan.by === 'operator' ? !operator : !person && !(plan.allowSystem && actor.type === 'system')) {
    throw new ForbiddenError('Operation allowed only to the user themself.', 'user-required');
  }
  for (let attempt = 1; ; attempt += 1) {
    const before = await loadSnapshot(deps.repo, plan.subject ?? (operator ? undefined : actor.userId), plan.familyId, plan.leaveCurrentFamily === true);
    if (person) await assertNotBlocked(deps.repo, before, actor.userId);
    const draft = new Draft({ now: deps.clock.now(), newId: () => deps.ids.next() }, before.leaving ?? before.family, before.users);
    const result = plan.apply(draft, before);
    const change = draft.change();
    const output = withVersions(plan.output(result, change), change);
    await plan.beforeCommit?.(change);
    try {
      await deps.repo.commit({
        before,
        change,
        meta: {
          correlationId: envelope.correlationId,
          traceparent: envelope.traceparent,
          causationId: envelope.idempotency.key,
          actorType: actor.type,
          actorId: actor.userId,
          origin: actor.origin,
        },
        idempotency: envelope.idempotency.recordFor(plan.stored ? plan.stored(output) : output),
      });
      return output;
    } catch (error) {
      if (!(error instanceof ConcurrentUpdateError)) throw error;
      if (attempt >= MAX_ATTEMPTS) {
        throw new ConflictError('Another change was made at the same time; try again.', 'concurrent-update');
      }
    }
  }
};

/**
 * The aggregates the command changed, with the version each one reached (ADR-0078): the family, the family it left in
 * the same transaction and the accounts. The client sends the version back as `minVersion` on the next read.
 */
export const versionsOf = (change: Change): AggregateVersion[] => [
  ...(change.family ? [{ aggregateId: change.family.familyId, version: change.family.version }] : []),
  ...(change.otherFamilies ?? []).flatMap(({ after }) => (after ? [{ aggregateId: after.familyId, version: after.version }] : [])),
  ...change.users.map((user) => ({ aggregateId: user.userId, version: user.version })),
];

/** Who the record of the access names when a test asked for it (RF-IA-MCP-009). */
const E2E_AUTHOR: McpAccessAuthor = { by: 'Teste E2E', reason: { category: 'other', text: 'Teste E2E' }, channel: 'api' };

const withVersions = (output: CommandOutput, change: Change): CommandOutput => {
  const versions = versionsOf(change);
  return versions.length > 0 ? { ...output, versions } : output;
};

/**
 * RN-BKO-ACAO-003: a blocked account, or one of a blocked family, does nothing. Read from the write model, so it counts
 * at once, before the token expires.
 */
const assertNotBlocked = async (repo: IdentityRepository, { family, leaving, users }: Snapshot, userId: string): Promise<void> => {
  const user = users.get(userId);
  if (!user) return;
  const own = user.familyId ? ([family, leaving].find((f) => f?.familyId === user.familyId) ?? (await repo.getFamily(user.familyId))) : undefined;
  if (user.block || own?.block) throw new ForbiddenError('The account is blocked.', 'account-blocked');
};

export const loadSnapshot = async (repo: IdentityRepository, userId: string | undefined, familyId: string | undefined, leaving = false): Promise<Snapshot> => {
  const actor = userId ? await repo.getUser(userId) : undefined;
  const family = await repo.getFamily(familyId ?? actor?.familyId ?? '');
  const users = new Map<string, UserAccount>();
  if (actor) users.set(actor.userId, actor);
  if (family) await loadMemberAccounts(repo, family, users);
  const current = leaving && actor?.familyId && actor.familyId !== familyId ? await repo.getFamily(actor.familyId) : undefined;
  if (current) await loadMemberAccounts(repo, current, users);
  return current ? { family, users, leaving: current } : { family, users };
};

const loadMemberAccounts = async (repo: IdentityRepository, family: Family, users: Map<string, UserAccount>) => {
  for (const member of family.members) {
    if (member.userId && !users.has(member.userId)) {
      const user = await repo.getUser(member.userId);
      if (user) users.set(user.userId, user);
    }
  }
};

const inviteUrl = (deps: CommandDeps, token: string): string => inviteLinkUrl(deps.inviteBaseUrl, token);

export interface AccountProfile {
  readonly email: string;
  readonly name: string;
  readonly pictureUrl?: string | undefined;
  /** `auth_time` of the token (seconds), for destructive actions. */
  readonly authTime?: number | undefined;
}

export interface InviteOutput {
  readonly inviteId: string;
  readonly memberId: string;
  readonly type: 'join' | 'link';
  readonly url: string;
  readonly expiresAt: string;
  readonly validityDays: number;
}

/** Use cases of the command side (one per contract in `codigo/contratos/family/commands`). */
export const createCommandHandlers = (deps: CommandDeps) => {
  const familyOutput = (familyId: string) => (result: unknown, change: Change): CommandOutput => ({
    aggregateId: familyId,
    result: { ...(result as object), version: change.family?.version ?? undefined },
  });

  /** What the person does with their own access to the MCP: on a screen of the app, and never through an assistant (ADR-0084). */
  const ownMcp = (envelope: CommandEnvelope, apply: (draft: Draft, userId: string) => void) => {
    const { userId, type, origin } = envelope.actor;
    if (type !== 'user' || origin) throw new ForbiddenError('The MCP access is managed by the user themself.', 'user-required');
    return run(deps, envelope, { apply: (draft) => apply(draft, userId), output: () => ({ aggregateId: userId, result: {} }) });
  };

  const inviteCommand = (
    envelope: CommandEnvelope,
    familyId: string,
    apply: (draft: Draft, secret: rules.InviteSecret) => rules.InviteResult,
  ) => {
    const { token, tokenHash } = deps.tokens.generate();
    const sealing = deps.sealer.seal(token, { familyId, tokenHash });
    return sealing.then((tokenCiphertext) => run<rules.InviteResult>(deps, envelope, {
      familyId,
      apply: (draft) => apply(draft, { tokenHash, tokenCiphertext }),
      output: (result, change): CommandOutput<InviteOutput & { version?: number }> => ({
        aggregateId: familyId,
        result: {
          inviteId: result.inviteId,
          memberId: result.memberId,
          type: result.type,
          url: inviteUrl(deps, token),
          expiresAt: result.expiresAt,
          validityDays: 7,
          ...(change.family ? { version: change.family.version } : {}),
        },
      }),
      // The link carries the token: the idempotency record keeps the sealed token, never the URL (ADR-0041).
      stored: (output) => sealInviteLink(output, { tokenCiphertext, tokenHash }),
    }));
  };

  return {
    registerUserAccount: (envelope: CommandEnvelope, body: { termsVersion: string }, profile: AccountProfile) =>
      run(deps, envelope, {
        apply: (draft) =>
          rules.registerUserAccount(
            draft,
            { userId: envelope.actor.userId, email: profile.email, name: profile.name, pictureUrl: profile.pictureUrl },
            body.termsVersion,
            deps.termsVersion,
          ),
        output: (result) => ({ aggregateId: result.userId, result }),
      }),

    /**
     * CMD-UpdateMyPreferences (ADR-0070): the account owner only, by themself or through the assistant
     * (`update_my_preferences`, ADR-0082 §4); always their own account, never another member's.
     */
    updateMyPreferences: (envelope: CommandEnvelope, body: PreferencesUpdate, missing: ReadonlyArray<string> = []) => {
      if (envelope.actor.type !== 'user' && envelope.actor.type !== 'assistant') {
        throw new ForbiddenError('Preferences are changed by the user themself.', 'user-required');
      }
      return run(deps, envelope, {
        familyId: '',
        apply: (draft) => rules.updateMyPreferences(draft, envelope.actor.userId, body, missing),
        output: (result) => ({ aggregateId: envelope.actor.userId, result }),
      });
    },

    acceptMcpNotice: (envelope: CommandEnvelope, body: { noticeVersion: number; timeZone?: string }) =>
      ownMcp(envelope, (draft, userId) => acceptMcpNotice(draft, userId, body, deps.mcpNoticeVersion)),
    withdrawMcpNotice: (envelope: CommandEnvelope) => ownMcp(envelope, withdrawMcpNotice),
    disconnectMcpClient: (envelope: CommandEnvelope, body: { connectionId: string }) =>
      ownMcp(envelope, (draft, userId) => disconnectMcpClient(draft, userId, body.connectionId)),
    allowMcpClient: (envelope: CommandEnvelope, body: { connectionId: string }) =>
      ownMcp(envelope, (draft, userId) => allowMcpClient(draft, userId, body.connectionId)),
    refuseMcpClient: (envelope: CommandEnvelope, body: { connectionId: string }) =>
      ownMcp(envelope, (draft, userId) => refuseMcpClient(draft, userId, body.connectionId)),

    deleteUserAccount: (envelope: CommandEnvelope, profile: AccountProfile) =>
      run(deps, envelope, {
        apply: (draft) => rules.deleteUserAccount(draft, envelope.actor.userId, profile.authTime),
        output: (result) => ({ aggregateId: envelope.actor.userId, result }),
      }),

    /**
     * Data side of CMD-DeleteTestAccount (RN-IDF-TESTE-010): the rule of CMD-DeleteUserAccount without the
     * reauthentication window, run by the system for an E2E test account. The caller checks the reserved domain.
     */
    deleteTestAccountData: (envelope: CommandEnvelope, userId: string) =>
      run(deps, envelope, {
        subject: userId,
        allowSystem: true,
        apply: (draft) => rules.deleteUserAccount(draft, userId, Math.floor(draft.ctx.now.getTime() / 1000)),
        output: (result) => ({ aggregateId: userId, result }),
      }),

    /** Of CMD-SetTestAccountMcpAccess (RN-IA-MCP-012): the rules of the operators' grant. The caller checks the reserved domain. */
    setTestAccountMcpAccess: (envelope: CommandEnvelope, userId: string, granted: boolean) =>
      run(deps, envelope, {
        subject: userId,
        allowSystem: true,
        apply: (draft) => {
          const { memberId, mcpAccess } = draft.requireUser(userId);
          if (granted === (mcpAccess !== undefined)) return;
          (granted ? grantMcpAccess : revokeMcpAccess)(draft, memberId ?? '', E2E_AUTHOR);
        },
        output: () => ({ aggregateId: userId, result: {} }),
      }),

    createFamily: (envelope: CommandEnvelope, body: { name: string }) =>
      run(deps, envelope, {
        apply: (draft) => rules.createFamily(draft, envelope.actor.userId, body.name),
        output: (result, change) => ({
          aggregateId: result.familyId,
          result: { ...result, version: change.family?.version },
        }),
      }),

    renameFamily: (envelope: CommandEnvelope, body: { familyId: string; name: string }) =>
      run(deps, envelope, {
        familyId: body.familyId,
        apply: (draft) => rules.renameFamily(draft, envelope.actor.userId, body.familyId, body.name),
        output: familyOutput(body.familyId),
      }),

    changeMemberRole: (envelope: CommandEnvelope, body: { familyId: string; memberId: string; role: MemberRole }) =>
      run(deps, envelope, {
        familyId: body.familyId,
        apply: (draft) => rules.changeMemberRole(draft, envelope.actor.userId, body.familyId, body.memberId, body.role),
        output: familyOutput(body.familyId),
      }),

    removeMember: (envelope: CommandEnvelope, body: { familyId: string; memberId: string }) =>
      run<{ kind: MemberKind }>(deps, envelope, {
        familyId: body.familyId,
        apply: (draft) => rules.removeMember(draft, envelope.actor.userId, body.familyId, body.memberId),
        output: familyOutput(body.familyId),
      }),

    leaveFamily: (envelope: CommandEnvelope, body: { familyId: string }) =>
      run(deps, envelope, {
        familyId: body.familyId,
        apply: (draft) => rules.leaveFamily(draft, envelope.actor.userId, body.familyId),
        output: familyOutput(body.familyId),
      }),

    addDependent: (envelope: CommandEnvelope, body: { familyId: string; displayName: string }) =>
      run(deps, envelope, {
        familyId: body.familyId,
        apply: (draft) => rules.addDependent(draft, envelope.actor.userId, body.familyId, body.displayName),
        output: familyOutput(body.familyId),
      }),

    updateMemberProfile: (envelope: CommandEnvelope, body: { familyId: string; memberId: string; displayName: string }) =>
      run(deps, envelope, {
        familyId: body.familyId,
        apply: (draft) =>
          rules.updateMemberProfile(draft, envelope.actor.userId, body.familyId, body.memberId, body.displayName),
        output: familyOutput(body.familyId),
      }),

    unlinkAccountFromMember: (envelope: CommandEnvelope, body: { familyId: string; memberId: string }) =>
      run(deps, envelope, {
        familyId: body.familyId,
        apply: (draft) => rules.unlinkAccount(draft, envelope.actor.userId, body.familyId, body.memberId),
        output: familyOutput(body.familyId),
      }),

    convertDependentToAdult: (envelope: CommandEnvelope, body: { familyId: string; memberId: string }) =>
      run(deps, envelope, {
        familyId: body.familyId,
        apply: (draft) => rules.convertDependentToAdult(draft, envelope.actor.userId, body.familyId, body.memberId),
        output: familyOutput(body.familyId),
      }),

    createInvite: (envelope: CommandEnvelope, body: { familyId: string; invitedName: string }) =>
      inviteCommand(envelope, body.familyId, (draft, secret) =>
        rules.createInvite(draft, envelope.actor.userId, body.familyId, body.invitedName, secret),
      ),

    renewInvite: (envelope: CommandEnvelope, body: { familyId: string; memberId: string }) =>
      inviteCommand(envelope, body.familyId, (draft, secret) =>
        rules.renewInvite(draft, envelope.actor.userId, body.familyId, body.memberId, secret),
      ),

    createAccountLinkInvite: (envelope: CommandEnvelope, body: { familyId: string; memberId: string }) =>
      inviteCommand(envelope, body.familyId, (draft, secret) =>
        rules.createAccountLinkInvite(draft, envelope.actor.userId, body.familyId, body.memberId, secret),
      ),

    revokeInvite: (envelope: CommandEnvelope, body: { familyId: string; inviteId: string }) =>
      run(deps, envelope, {
        familyId: body.familyId,
        apply: (draft) => rules.revokeInvite(draft, envelope.actor.userId, body.familyId, body.inviteId),
        output: familyOutput(body.familyId),
      }),

    acceptInvite: async (envelope: CommandEnvelope, body: { inviteToken: string; leaveCurrentFamily?: boolean }) => {
      const location = await deps.repo.findInviteByTokenHash(deps.tokens.hash(body.inviteToken));
      if (!location) throw new DomainError('invite-unavailable', 'Invite unavailable.');
      return run(deps, envelope, {
        familyId: location.familyId,
        leaveCurrentFamily: body.leaveCurrentFamily === true,
        apply: (draft, before) =>
          before.leaving
            ? rules.switchFamilyAndAcceptInvite(draft, envelope.actor.userId, before.leaving.familyId, before.family, location.inviteId)
            : rules.acceptInvite(draft, envelope.actor.userId, location.inviteId),
        output: (result, change) => ({
          aggregateId: result.familyId,
          result: { ...result, ...(change.family ? { version: change.family.version } : {}) },
        }),
      });
    },

    /**
     * Scheduler only (`system`, the expiry sweep): through `run`, so a concurrent change of the family is retried on
     * fresh state like any command (cr01 IDF-007).
     */
    expireInvite: async (envelope: CommandEnvelope, body: { inviteId: string }) => {
      if (envelope.actor.type !== 'system') {
        throw new ForbiddenError('Operation reserved to the scheduler.', 'system-only');
      }
      const location = await deps.repo.findInviteById(body.inviteId);
      if (!location) throw new DomainError('invite-not-found', 'Invite not found.', 404);
      return run(deps, envelope, {
        familyId: location.familyId,
        allowSystem: true,
        apply: (draft) => rules.expireInvite(draft, body.inviteId),
        output: (result) => ({ aggregateId: location.familyId, result }),
      });
    },
  };
};

export type CommandHandlers = ReturnType<typeof createCommandHandlers>;
