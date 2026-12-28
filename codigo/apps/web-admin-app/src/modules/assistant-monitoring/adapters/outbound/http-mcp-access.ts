// codigo/contratos/family/admin: queries/AdminListMemberMcpAccess and commands/Admin{Grant,Revoke}MemberMcpAccess.
import { query, type HttpClient } from '@mfp/web-networking';
import type { McpAccess, McpAccessAction, McpChange, McpMember, McpMemberRecord } from '../../domain/mcp-access.ts';
import { createHttpTwoSteps } from './http-two-steps.ts';

interface ChangeDto extends Pick<McpChange, 'change' | 'cause' | 'by' | 'channel'> {
  readonly at: string;
  readonly reason: { readonly text: string } | null;
}
interface MemberDto extends Pick<McpMember, 'familyId' | 'familyName' | 'memberId' | 'userId' | 'connectedClients'> {
  readonly memberName: string;
  readonly grantedBy: string | null;
  readonly grantedAt: string | null;
  readonly lastUsedAt: string | null;
  readonly history?: readonly ChangeDto[];
}
interface AdminListMemberMcpAccessDto {
  readonly items: readonly MemberDto[];
  readonly nextCursor: string | null;
}

const COMMAND = { grant: 'AdminGrantMemberMcpAccess', revoke: 'AdminRevokeMemberMcpAccess' } as const satisfies Record<McpAccessAction['type'], string>;

const memberOf = ({ familyId, familyName, memberId, userId, memberName, grantedBy, grantedAt, lastUsedAt, connectedClients }: MemberDto): McpMember => ({
  familyId,
  familyName,
  memberId,
  userId,
  name: memberName,
  granted: grantedAt === null ? null : { by: grantedBy ?? '—', at: new Date(grantedAt) },
  lastUsedAt: lastUsedAt === null ? null : new Date(lastUsedAt),
  connectedClients,
});
const recordOf = (dto: MemberDto): McpMemberRecord => ({
  ...memberOf(dto),
  history: (dto.history ?? []).map(({ at, change, cause, by, reason, channel }) => ({ at: new Date(at), change, cause, by, reason: reason?.text ?? null, channel })),
});

export function createHttpMcpAccess(http: HttpClient): McpAccess {
  const list = (params: Record<string, string>, signal?: AbortSignal) =>
    query<AdminListMemberMcpAccessDto>(http, { service: 'family', name: 'AdminListMemberMcpAccess', params, ...(signal ? { signal } : {}) });
  return {
    async granted({ cursor, signal } = {}) {
      const { items, nextCursor } = await list(cursor ? { cursor } : {}, signal);
      return { members: items.map(memberOf), nextCursor };
    },
    async member(ref, { signal } = {}) {
      const [found] = (await list({ ...ref }, signal)).items;
      return found ? recordOf(found) : null;
    },
    ...createHttpTwoSteps<McpAccessAction>(http, 'family', ({ type, familyId, memberId, reason }) => ({ name: COMMAND[type], body: { familyId, memberId, reason } })),
  };
}
