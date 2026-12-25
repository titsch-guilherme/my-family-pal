// The records in the management API: codigo/contratos/family/admin/queries/{AdminGetUser,AdminGetFamily}.v1.json.
import { isHttpError, query, type HttpClient } from '@mfp/web-networking';
import type { AccountStatus } from '../../domain/account-search.ts';
import type { ReasonKind } from '../../domain/reason.ts';
import type { Block, Device, FamilyRecord, LoginProvider, MemberRole, RecordDirectory, UserRecord } from '../../domain/records.ts';

interface BlockDto {
  readonly since: string;
  readonly by: string;
  readonly reasonCategory: ReasonKind;
}
export interface UserDto {
  readonly userId: string;
  readonly name: string;
  readonly email: string;
  readonly loginProviders: readonly LoginProvider[];
  readonly createdAt: string | null;
  readonly lastAccessAt: string | null;
  readonly status: AccountStatus;
  readonly block: BlockDto | null;
  readonly locale: string;
  readonly unitSystem: 'metric' | 'imperial';
  readonly family: { readonly familyId: string; readonly name: string; readonly role: MemberRole; readonly joinedAt: string } | null;
  readonly sessions: readonly { readonly device: Device; readonly lastUsedAt: string }[];
}
export interface FamilyDto {
  readonly familyId: string;
  readonly name: string;
  readonly createdAt: string | null;
  readonly status: AccountStatus;
  readonly block: BlockDto | null;
  readonly hasActiveAdmin: boolean;
  readonly members: readonly {
    readonly memberId: string;
    readonly displayName: string;
    readonly role: MemberRole;
    readonly status: 'active' | 'pending';
    readonly accountStatus: AccountStatus | null;
    readonly userId: string | null;
    readonly email?: string | null;
    readonly guardians: readonly string[];
    readonly lastAccessAt?: string | null;
  }[];
  readonly invites: readonly { readonly memberId: string; readonly invitedName: string; readonly status: 'valid' | 'expired'; readonly createdAt: string; readonly expiresAt: string }[];
}

const dateOf = (value: string | null | undefined): Date | null => (value ? new Date(value) : null);
const blockOf = (dto: BlockDto | null): Block | null => dto && { since: new Date(dto.since), by: dto.by, reason: dto.reasonCategory };

export const userOf = (dto: UserDto): UserRecord => ({
  id: dto.userId,
  name: dto.name,
  email: dto.email,
  loginProviders: dto.loginProviders,
  createdAt: dateOf(dto.createdAt),
  lastAccessAt: dateOf(dto.lastAccessAt),
  status: dto.status,
  block: blockOf(dto.block),
  locale: dto.locale === 'und' ? null : dto.locale,
  units: dto.unitSystem,
  family: dto.family && { id: dto.family.familyId, name: dto.family.name, role: dto.family.role, joinedAt: new Date(dto.family.joinedAt) },
  sessions: dto.sessions.map((s) => ({ device: s.device, lastUsedAt: new Date(s.lastUsedAt) })),
});

export const familyOf = (dto: FamilyDto): FamilyRecord => ({
  id: dto.familyId,
  name: dto.name,
  createdAt: dateOf(dto.createdAt),
  status: dto.status,
  block: blockOf(dto.block),
  hasActiveAdmin: dto.hasActiveAdmin,
  members: dto.members.map((m) => ({
    id: m.memberId,
    name: m.displayName,
    role: m.role,
    pending: m.status === 'pending',
    account: m.userId ? { userId: m.userId, email: m.email ?? null, status: m.accountStatus ?? 'active' } : null,
    guardians: m.guardians,
    lastAccessAt: dateOf(m.lastAccessAt),
  })),
  invites: dto.invites.map((i) => ({ memberId: i.memberId, name: i.invitedName, expired: i.status === 'expired', createdAt: new Date(i.createdAt), expiresAt: new Date(i.expiresAt) })),
});

export function createHttpRecordDirectory(http: HttpClient): RecordDirectory {
  const read = async <Dto, Result>(name: string, params: Record<string, string>, toRecord: (dto: Dto) => Result, reason: { kind: ReasonKind; text: string }, signal?: AbortSignal) => {
    try {
      const sensitiveParams = { reason: { category: reason.kind, text: reason.text } };
      return toRecord(await query<Dto>(http, { service: 'family', name, params, sensitiveParams, ...(signal ? { signal } : {}) }));
    } catch (error) {
      if (isHttpError(error) && error.status === 404) return null;
      throw error;
    }
  };
  return {
    user: (userId, reason, options) => read('AdminGetUser', { userId }, userOf, reason, options?.signal),
    family: (familyId, reason, options) => read('AdminGetFamily', { familyId }, familyOf, reason, options?.signal),
  };
}
