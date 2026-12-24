// The operators in the management API (codigo/contratos/backoffice/admin): AdminListOperators and the commands on them.
import { command, HttpError, query, type HttpClient } from '@mfp/web-networking';
import type { OperatorRole } from '../../domain/operator.ts';
import { TeamRefusal, type MemberStatus, type OperatorTeam, type TeamAction, type TeamMember, type TeamRefusalReason } from '../../domain/team.ts';

interface OperatorDto {
  readonly operatorId: string;
  readonly name: string;
  readonly email: string;
  readonly roles: readonly OperatorRole[];
  readonly status: MemberStatus;
  readonly factors: { readonly passkeys: number; readonly totp: boolean };
  readonly lastAccessAt: string | null;
  readonly inviteExpiresAt: string | null;
}
interface AdminListOperatorsDto {
  readonly items: readonly OperatorDto[];
  readonly nextCursor: string | null;
}
interface PreviewDto {
  readonly confirmationId: string;
  readonly expiresAt: string;
  readonly recentPasskeyRequired: boolean;
}

const COMMAND = {
  invite: 'AdminInviteOperator',
  'change-roles': 'AdminChangeOperatorRoles',
  'reset-factors': 'AdminResetOperatorFactors',
  deactivate: 'AdminDeactivateOperator',
} as const satisfies Record<TeamAction['type'], string>;

/** `code` of the problems the screen explains. */
const REFUSAL: Readonly<Record<string, TeamRefusalReason>> = {
  last_platform_admin: 'last-admin',
  operator_already_exists: 'already-operator',
  role_not_allowed: 'role-not-allowed',
  reauth_required: 'sign-in-needed',
};

const dateOf = (value: string | null): Date | null => (value ? new Date(value) : null);

const memberOf = (dto: OperatorDto): TeamMember => ({
  id: dto.operatorId,
  name: dto.name,
  email: dto.email,
  roles: dto.roles,
  status: dto.status,
  hasPasskey: dto.factors.passkeys > 0,
  hasAuthenticator: dto.factors.totp,
  lastAccessAt: dateOf(dto.lastAccessAt),
  inviteExpiresAt: dateOf(dto.inviteExpiresAt),
});

const bodyOf = (action: TeamAction) => {
  const reason = { category: action.reason.kind, text: action.reason.text };
  if (action.type === 'invite') return { email: action.email, name: action.name, roles: action.roles, reason };
  return { operatorId: action.memberId, ...(action.type === 'change-roles' ? { roles: action.roles } : {}), reason };
};

const refusalOf = (error: unknown, otherwise: TeamRefusalReason): TeamRefusal => {
  if (!(error instanceof HttpError)) return new TeamRefusal(otherwise, { cause: error });
  const known = error.problem?.code ? REFUSAL[error.problem.code] : undefined;
  return new TeamRefusal(known ?? (error.isClientError ? 'not-done' : otherwise), { cause: error });
};

export function createHttpOperatorTeam(http: HttpClient): OperatorTeam {
  return {
    async list(options) {
      const members: TeamMember[] = [];
      let cursor: string | null = null;
      do {
        const page: AdminListOperatorsDto = await query<AdminListOperatorsDto>(http, {
          service: 'backoffice',
          name: 'AdminListOperators',
          ...(cursor ? { params: { cursor } } : {}),
          ...(options?.signal ? { signal: options.signal } : {}),
        });
        members.push(...page.items.map(memberOf));
        cursor = page.nextCursor;
      } while (cursor);
      return members;
    },
    async prepare(action) {
      try {
        const { result } = await command<PreviewDto>(http, { service: 'backoffice', name: COMMAND[action.type], body: { ...bodyOf(action), dryRun: true } });
        if (!result) throw new Error('preview without result');
        return { id: result.confirmationId, expiresAt: new Date(result.expiresAt), signInNeeded: result.recentPasskeyRequired };
      } catch (error) {
        throw refusalOf(error, 'not-done');
      }
    },
    async execute(action, confirmationId) {
      try {
        // One key per confirmation: a repeated request never makes the change twice.
        await command(http, { service: 'backoffice', name: COMMAND[action.type], body: { ...bodyOf(action), confirmationId }, idempotencyKey: confirmationId });
      } catch (error) {
        throw refusalOf(error, 'outcome-unknown');
      }
    },
  };
}
