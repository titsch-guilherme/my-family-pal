import type { AdminCommandOutput, AuditChange, Reason, Session, TwoStepCommand } from '@mfp/admin-kit/core';
import * as rules from '../domain/block.ts';
import { Draft } from '../domain/draft.ts';
import type { AccessLog } from '../ports/access-log.ts';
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
export interface FamilyBody {
  readonly familyId: string;
  readonly reason: Reason;
}

/** How long a sign-in lasts without use: the same 30 days as in the record of the user (query side). */
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

interface Action<TBody, TResult> {
  readonly apply: (draft: Draft, body: TBody, author: rules.BlockAuthor) => void;
  /** What the operator reads before confirming; `name` is the account's or the family's. */
  readonly effect: (name: string) => string;
  /** Whether the sessions of the accounts it changes end. */
  readonly signsOut: boolean;
  /** Read before the action takes effect. */
  readonly outcome: (body: TBody) => Promise<{ readonly result: TResult; readonly changes: ReadonlyArray<AuditChange> }>;
}

const authorOf = ({ operator }: Session, reason: Reason): rules.BlockAuthor => ({ by: operator.name, reasonCategory: reason.category });

const statusChange = (before: 'active' | 'blocked', after: 'active' | 'blocked') => async () => ({ result: {}, changes: [{ field: 'status', before, after }] });

/** Actions of the operators on accounts and families. The preview applies the same rules as the execution, without saving. */
export const createAdminActions = (deps: AdminActionDeps) => {
  const { repo, clock, ids, sessions, accesses } = deps;

  const action = <TBody extends UserBody | FamilyBody, TResult>({ apply, effect, signsOut, outcome }: Action<TBody, TResult>): TwoStepCommand<TBody, TResult> => ({
    async preview(body, session) {
      const before = 'userId' in body ? await loadSnapshot(repo, body.userId, '') : await loadSnapshot(repo, undefined, body.familyId);
      apply(new Draft({ now: clock.now(), newId: () => ids.next() }, before.family, before.users), body, authorOf(session, body.reason));
      const target =
        'userId' in body
          ? { type: 'user' as const, id: body.userId, label: before.users.get(body.userId)?.displayName ?? body.userId }
          : { type: 'family' as const, id: body.familyId, label: before.family?.name ?? body.familyId };
      return { effect: effect(target.label), target };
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
          ...('userId' in body ? { subject: body.userId, familyId: '' } : { familyId: body.familyId }),
          apply: (draft) => apply(draft, body, authorOf(session, body.reason)),
          // Before the commit: when the user pool fails nothing has changed, and the operator can try again.
          ...(signsOut ? { beforeCommit: ({ users }) => Promise.all(users.map(({ userId }) => sessions.endSessions(userId))) } : {}),
          output: () => ({ aggregateId: 'userId' in body ? body.userId : body.familyId, result }),
        },
      );
      return { ...output, result, changes };
    },
  });

  const countOpenSessions = async (userId: string): Promise<number> => {
    const [user, used] = await Promise.all([repo.getUser(userId), accesses.listAccesses(userId)]);
    const since = new Date(clock.now().getTime() - SESSION_MS).toISOString();
    return used.filter(({ lastUsedAt }) => lastUsedAt >= since && lastUsedAt > (user?.sessionsEndedAt ?? '')).length;
  };

  return {
    blockUser: action<UserBody, object>({
      apply: (draft, { userId }, author) => rules.blockUser(draft, userId, author),
      effect: (name) => `${name} perde o acesso e as sessões são encerradas. Nenhum dado é alterado.`,
      signsOut: true,
      outcome: statusChange('active', 'blocked'),
    }),
    unblockUser: action<UserBody, object>({
      apply: (draft, { userId }) => rules.unblockUser(draft, userId),
      effect: (name) => `${name} pode entrar de novo.`,
      signsOut: false,
      outcome: statusChange('blocked', 'active'),
    }),
    blockFamily: action<FamilyBody, object>({
      apply: (draft, _body, author) => rules.blockFamily(draft, author),
      effect: (name) => `Todos os membros de ${name} com conta perdem o acesso, e os convites pendentes não podem ser aceitos. Nenhum dado é alterado.`,
      signsOut: true,
      outcome: statusChange('active', 'blocked'),
    }),
    unblockFamily: action<FamilyBody, object>({
      apply: (draft) => rules.unblockFamily(draft),
      effect: (name) => `Os membros de ${name} podem entrar de novo, exceto quem estiver bloqueado individualmente.`,
      signsOut: false,
      outcome: statusChange('blocked', 'active'),
    }),
    endUserSessions: action<UserBody, { readonly endedSessions: number }>({
      apply: (draft, { userId }) => rules.endSessions(draft, userId),
      effect: (name) => `Todos os aparelhos de ${name} pedem um novo login. Esta ação não pode ser desfeita.`,
      signsOut: true,
      async outcome({ userId }) {
        const endedSessions = await countOpenSessions(userId);
        return { result: { endedSessions }, changes: [{ field: 'sessions', before: endedSessions, after: 0 }] };
      },
    }),
  };
};

export type AdminActions = ReturnType<typeof createAdminActions>;
