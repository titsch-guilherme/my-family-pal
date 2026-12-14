import type { DirectoryMember, FamilyDirectory } from '../domain/members.ts';

type Data = Readonly<Record<string, unknown>>;

const str = (data: Data, key: string): string | undefined => (typeof data[key] === 'string' ? (data[key] as string) : undefined);

/**
 * Members of the family as this service needs them to authorize (RN-IDF-MEMBRO-012, DEC-070 item 5): kind, role,
 * linked account and state, from the identity events (`mfp.family.*`). An event older than what the member already
 * shows is ignored, so redelivery and out-of-order delivery converge. Same rules as servico-saude's projection.
 */
export function applyFamilyEvent(directory: FamilyDirectory, name: string, data: Data, at: string): FamilyDirectory | 'unchanged' {
  const memberId = str(data, 'memberId');
  if (!memberId) return 'unchanged';
  const current = directory.members.find((m) => m.memberId === memberId);
  if (current && current.updatedAt > at) return 'unchanged';
  const upsert = (patch: Partial<DirectoryMember>): FamilyDirectory => {
    const base: DirectoryMember = current ?? { memberId, kind: 'adult', role: null, userId: null, status: 'active', updatedAt: at };
    const next: DirectoryMember = { ...base, ...patch, updatedAt: at };
    return { ...directory, members: [...directory.members.filter((m) => m.memberId !== memberId), next] };
  };
  switch (name) {
    case 'MemberJoined': {
      const kind = str(data, 'kind') === 'dependent' ? 'dependent' : 'adult';
      const role = str(data, 'role');
      return upsert({ kind, role: kind === 'dependent' ? null : role === 'admin' ? 'admin' : 'member', userId: str(data, 'userId') ?? null, status: 'active' });
    }
    case 'AccountLinkedToMember':
      return current ? upsert({ userId: str(data, 'userId') ?? null }) : 'unchanged';
    case 'AccountUnlinkedFromMember':
      return current ? upsert({ userId: null }) : 'unchanged';
    case 'DependentConvertedToAdult':
      return current ? upsert({ kind: 'adult', role: 'member', userId: str(data, 'userId') ?? current.userId }) : 'unchanged';
    case 'MemberRoleChanged':
      return current ? upsert({ role: str(data, 'role') === 'admin' ? 'admin' : 'member' }) : 'unchanged';
    case 'MemberRemoved':
    case 'MemberLeft':
      // Without the member yet (out-of-order delivery), the tombstone keeps an older MemberJoined from bringing it back.
      return upsert({ ...(current ? {} : { kind: str(data, 'kind') === 'dependent' ? 'dependent' : 'adult' }), status: 'removed', userId: null });
    default:
      return 'unchanged';
  }
}
