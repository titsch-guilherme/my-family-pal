import type { AdminCommandOutput, AuditChange, AuditTarget, Reason, Session, TwoStepCommand } from '@mfp/admin-kit/core';
import { Draft } from '../domain/draft.ts';
import { activeAdults, type Family, type MemberRole } from '../domain/model.ts';
import * as rules from '../domain/operator-rules.ts';
import type { AccessLog } from '../ports/access-log.ts';
import type { Snapshot } from '../ports/identity-repository.ts';
import type { SessionDirectory } from '../ports/sign-in-directory.ts';
import { loadSnapshot, run, type CommandDeps } from './commands.ts';

export interface AdminActionDeps extends Pick<CommandDeps, 'repo' | 'clock' | 'ids'> {
  readonly sessions: SessionDirectory;
  readonly accesses: AccessLog;
}

export interface UserBody {
  readonly userId: string;
  readonly reason: Reason;
}
/** What the holder of the data asked for, and until when it has to be answered (RN-BKO-ACAO-005). */
export interface PrivacyRequestBody extends UserBody {
  readonly privacyRequest: { readonly number: string; readonly receivedAt: string; readonly dueAt?: string | undefined };
}
export interface FamilyBody {
  readonly familyId: string;
  readonly reason: Reason;
}
export interface MemberBody extends FamilyBody {
  readonly memberId: string;
}
export interface InviteBody extends FamilyBody {
  readonly inviteId: string;
}

/** How long a sign-in lasts without use: the same 30 days as in the record of the user (query side). */
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

type Target = Required<AuditTarget>;

interface Action<TBody, TResult> {
  readonly apply: (draft: Draft, body: TBody, author: rules.BlockAuthor) => void;
  /** On what it acts, read once the rules have passed. */
  readonly target: (body: TBody, before: Snapshot) => Target;
  /** What the operator reads before confirming. */
  readonly effect: (name: string, body: TBody, before: Snapshot) => string;
  /** Whether an action on an account reaches its family too. */
  readonly withFamily?: true;
  /** Whether the sessions of the accounts it changes end. */
  readonly signsOut?: true;
  /** Read before the action takes effect. */
  readonly outcome: (body: TBody) => Promise<{ readonly result: TResult; readonly changes: ReadonlyArray<AuditChange> }>;
}

const authorOf = ({ operator }: Session, reason: Reason): rules.BlockAuthor => ({ by: operator.name, reasonCategory: reason.category });

const changed = (field: string, before: string, after: string) => async () => ({ result: {}, changes: [{ field, before, after }] });

const user = ({ userId }: UserBody, { users }: Snapshot): Target => ({ type: 'user', id: userId, label: users.get(userId)?.displayName ?? userId });
const family = ({ familyId }: FamilyBody, before: Snapshot): Target => ({ type: 'family', id: familyId, label: before.family?.name ?? familyId });
const memberIn = (before: Snapshot, memberId: string) => before.family?.members.find((m) => m.memberId === memberId);
const member = ({ memberId }: MemberBody, before: Snapshot): Target => ({ type: 'member', id: memberId, label: memberIn(before, memberId)?.displayName ?? memberId });
/** The trail knows no invites: it is about the member who was invited. */
const invited = ({ inviteId }: InviteBody, before: Snapshot): Target => {
  const invite = before.family?.invites.find((i) => i.inviteId === inviteId);
  return { type: 'member', id: invite?.targetMemberId ?? inviteId, label: invite?.invitedName ?? inviteId };
};

/** The family of the only adult goes with the account. */
const endsWithAccount = (home: Family): boolean => activeAdults(home).length === 1;
const familyDeleted = ({ familyId }: Family): AuditChange[] => [{ field: 'family', before: 'active', after: 'deleted' }, { field: 'familyId', before: null, after: familyId }];

/** Actions of the operators on accounts and families. The preview applies the same rules as the execution, without saving. */
export const createAdminActions = (deps: AdminActionDeps) => {
  const { repo, clock, ids, sessions, accesses } = deps;

  const action = <TBody extends UserBody | FamilyBody, TResult = object>({ apply, target, effect, withFamily, signsOut, outcome }: Action<TBody, TResult>): TwoStepCommand<TBody, TResult> => ({
    async preview(body, session) {
      const before = 'userId' in body ? await loadSnapshot(repo, body.userId, withFamily ? undefined : '') : await loadSnapshot(repo, undefined, body.familyId);
      apply(new Draft({ now: clock.now(), newId: () => ids.next() }, before.family, before.users), body, authorOf(session, body.reason));
      const about = target(body, before);
      return { effect: effect(about.label, body, before), target: about };
    },
    async execute(body, session, { ctx, idempotency }): Promise<AdminCommandOutput<TResult>> {
      const { result, changes } = await outcome(body);
      const output = await run(
        deps,
        {
          actor: { userId: session.operator.operatorId, familyId: undefined, roles: [], memberships: {}, type: 'admin' },
          correlationId: ctx.correlationId,
          traceparent: ctx.traceparent,
          idempotency,
        },
        {
          by: 'operator',
          ...('userId' in body ? { subject: body.userId, ...(withFamily ? {} : { familyId: '' }) } : { familyId: body.familyId }),
          apply: (draft) => apply(draft, body, authorOf(session, body.reason)),
          // Before the commit: when the user pool fails nothing has changed, and the operator can try again.
          ...(signsOut ? { beforeCommit: ({ users }) => Promise.all(users.map(({ userId }) => sessions.endSessions(userId))) } : {}),
          output: () => ({ aggregateId: 'userId' in body ? body.userId : body.familyId, result }),
        },
      );
      return { ...output, result, changes };
    },
  });

  const roleChange = (role: MemberRole, before: MemberRole, effect: (name: string) => string) =>
    action<MemberBody>({
      apply: (draft, { memberId }) => rules.changeRole(draft, memberId, role),
      target: member,
      effect,
      outcome: changed('role', before, role),
    });

  const countOpenSessions = async (userId: string): Promise<number> => {
    const [account, used] = await Promise.all([repo.getUser(userId), accesses.listAccesses(userId)]);
    const since = new Date(clock.now().getTime() - SESSION_MS).toISOString();
    return used.filter(({ lastUsedAt }) => lastUsedAt >= since && lastUsedAt > (account?.sessionsEndedAt ?? '')).length;
  };

  return {
    blockUser: action<UserBody>({
      apply: (draft, { userId }, author) => rules.blockUser(draft, userId, author),
      target: user,
      effect: (name) => `${name} perde o acesso e as sessões são encerradas. Nenhum dado é alterado.`,
      signsOut: true,
      outcome: changed('status', 'active', 'blocked'),
    }),
    unblockUser: action<UserBody>({
      apply: (draft, { userId }) => rules.unblockUser(draft, userId),
      target: user,
      effect: (name) => `${name} pode entrar de novo.`,
      outcome: changed('status', 'blocked', 'active'),
    }),
    blockFamily: action<FamilyBody>({
      apply: (draft, _body, author) => rules.blockFamily(draft, author),
      target: family,
      effect: (name) => `Todos os membros de ${name} com conta perdem o acesso, e os convites pendentes não podem ser aceitos. Nenhum dado é alterado.`,
      signsOut: true,
      outcome: changed('status', 'active', 'blocked'),
    }),
    unblockFamily: action<FamilyBody>({
      apply: (draft) => rules.unblockFamily(draft),
      target: family,
      effect: (name) => `Os membros de ${name} podem entrar de novo, exceto quem estiver bloqueado individualmente.`,
      outcome: changed('status', 'blocked', 'active'),
    }),
    endUserSessions: action<UserBody, { readonly endedSessions: number }>({
      apply: (draft, { userId }) => rules.endSessions(draft, userId),
      target: user,
      effect: (name) => `Todos os aparelhos de ${name} pedem um novo login. Esta ação não pode ser desfeita.`,
      signsOut: true,
      async outcome({ userId }) {
        const endedSessions = await countOpenSessions(userId);
        return { result: { endedSessions }, changes: [{ field: 'sessions', before: endedSessions, after: 0 }] };
      },
    }),
    revokeInvite: action<InviteBody>({
      apply: (draft, { inviteId }) => rules.revokeInvite(draft, inviteId),
      target: invited,
      effect: (name) => `O link do convite de ${name} deixa de valer.`,
      // The trail points to the family, so the record says which of its invites.
      outcome: async ({ inviteId }) => ({ result: {}, changes: [{ field: 'invite', before: 'pending', after: 'revoked' }, { field: 'inviteId', before: null, after: inviteId }] }),
    }),
    promoteMember: roleChange('admin', 'member', (name) => `${name} passa a administrar a família.`),
    demoteMember: roleChange('member', 'admin', (name) => `${name} volta a ser membro da família.`),
    removeMember: action<MemberBody>({
      apply: (draft, { memberId }) => rules.removeMember(draft, memberId),
      target: member,
      effect: (name, { memberId }, before) =>
        memberIn(before, memberId)?.kind === 'dependent'
          ? `${name} sai da família e os dados do perfil são excluídos. Esta ação não pode ser desfeita.`
          : `${name} sai da família. A conta continua existindo. Esta ação não pode ser desfeita.`,
      outcome: changed('membership', 'member', 'removed'),
    }),
    deleteUserAccount: action<PrivacyRequestBody>({
      apply: (draft, { userId }) => rules.deleteAccount(draft, userId),
      withFamily: true,
      target: user,
      effect: (name, _body, { family: home }) =>
        home && endsWithAccount(home)
          ? `A conta de ${name} e a família ${home.name}, que fica sem adultos, são excluídas com todos os dados. Esta ação não pode ser desfeita.`
          : `A conta de ${name} e os dados pessoais são excluídos. Esta ação não pode ser desfeita.`,
      async outcome({ userId, privacyRequest }) {
        const { family: home } = await loadSnapshot(repo, userId, undefined);
        const request = Object.entries(privacyRequest).map(([field, after]) => ({ field: `privacyRequest.${field}`, before: null, after }));
        return { result: {}, changes: [{ field: 'account', before: 'active', after: 'deleted' }, ...(home && endsWithAccount(home) ? familyDeleted(home) : []), ...request] };
      },
    }),
  };
};

export type AdminActions = ReturnType<typeof createAdminActions>;
