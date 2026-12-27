// The operators in the management API (codigo/contratos/backoffice/admin): AdminListOperators and the commands on them.
import { query, type HttpClient } from '@mfp/web-networking';
import type { OperatorRole } from '../../domain/operator.ts';
import type { RefusalReason } from '../../domain/sensitive-action.ts';
import type { MemberStatus, OperatorTeam, TeamAction, TeamMember } from '../../domain/team.ts';
import { createHttpSensitiveActions } from './http-sensitive-actions.ts';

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
const COMMAND = {
  invite: 'AdminInviteOperator',
  'change-roles': 'AdminChangeOperatorRoles',
  'reset-factors': 'AdminResetOperatorFactors',
  deactivate: 'AdminDeactivateOperator',
} as const satisfies Record<TeamAction['type'], string>;

/** `code` of the problems the screen explains. */
const REFUSAL: Readonly<Record<string, RefusalReason>> = {
  last_platform_admin: 'last-admin',
  operator_already_exists: 'already-operator',
  role_not_allowed: 'role-not-allowed',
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
    ...createHttpSensitiveActions<TeamAction>(http, { commandOf: (action) => ({ name: COMMAND[action.type], body: bodyOf(action) }), refusals: REFUSAL }),
  };
}
