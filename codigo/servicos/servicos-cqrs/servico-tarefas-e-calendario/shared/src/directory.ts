import type { AccessState, DirectoryMember, FamilyDirectory } from './model.ts';

type Data = Readonly<Record<string, unknown>>;

const str = (data: Data, key: string): string | undefined => (typeof data[key] === 'string' ? (data[key] as string) : undefined);

const ACCESS_EVENTS: ReadonlySet<string> = new Set(['UserBlocked', 'UserUnblocked', 'FamilyBlocked', 'FamilyUnblocked']);

/** Blocks and unblocks (RN-BKO-ACAO-003): the older of two events never wins over the newer, whatever else changed meanwhile. */
const applyAccessEvent = (directory: FamilyDirectory, name: string, data: Data, at: string): FamilyDirectory | 'unchanged' => {
  const access = { blocked: name === 'UserBlocked' || name === 'FamilyBlocked', updatedAt: at };
  const isLate = (current: { readonly access?: AccessState | undefined }): boolean => (current.access?.updatedAt ?? '') > at;
  if (name === 'FamilyBlocked' || name === 'FamilyUnblocked') return isLate(directory) ? 'unchanged' : { ...directory, access };
  const member = directory.members.find((m) => m.memberId === str(data, 'memberId') && m.userId === str(data, 'userId'));
  if (!member || isLate(member)) return 'unchanged';
  return { ...directory, members: directory.members.map((m) => (m === member ? { ...m, access } : m)) };
};

/**
 * Members of the family from the identity events (`mfp.family.*`), in the order they joined. An event older than what
 * the member already shows is ignored, so redelivery and out-of-order delivery converge. Same rules as the projections
 * of the other services, plus the date a member left, which the rotation needs.
 */
export const applyFamilyEvent = (directory: FamilyDirectory, name: string, data: Data, at: string): FamilyDirectory | 'unchanged' => {
  if (ACCESS_EVENTS.has(name)) return applyAccessEvent(directory, name, data, at);
  const memberId = str(data, 'memberId');
  if (!memberId) return 'unchanged';
  const current = directory.members.find((m) => m.memberId === memberId);
  if (current && current.updatedAt > at) return 'unchanged';
  const upsert = (patch: Partial<DirectoryMember>): FamilyDirectory => {
    const base: DirectoryMember = current ?? { memberId, kind: 'adult', role: null, userId: null, status: 'active', updatedAt: at };
    const next: DirectoryMember = { ...base, ...patch, updatedAt: at };
    return { ...directory, members: current ? directory.members.map((m) => (m === current ? next : m)) : [...directory.members, next] };
  };
  switch (name) {
    case 'MemberJoined': {
      const kind = str(data, 'kind') === 'dependent' ? 'dependent' : 'adult';
      const role = kind === 'dependent' ? null : str(data, 'role') === 'admin' ? 'admin' : 'member';
      return upsert({ kind, role, userId: str(data, 'userId') ?? null, status: 'active' });
    }
    case 'AccountLinkedToMember': {
      const userId = str(data, 'userId') ?? null;
      // Another account starts clean; the same one, delivered again, keeps the block that came after it.
      return current ? upsert({ userId, ...(current.userId === userId || !current.access ? {} : { access: undefined }) }) : 'unchanged';
    }
    case 'AccountUnlinkedFromMember':
      return current ? upsert({ userId: null, ...(current.access ? { access: undefined } : {}) }) : 'unchanged';
    case 'DependentConvertedToAdult':
      return current ? upsert({ kind: 'adult', role: 'member', userId: str(data, 'userId') ?? current.userId }) : 'unchanged';
    case 'MemberRoleChanged':
      return current ? upsert({ role: str(data, 'role') === 'admin' ? 'admin' : 'member' }) : 'unchanged';
    case 'MemberRemoved':
    case 'MemberLeft':
      // Without the member yet (out-of-order delivery), the tombstone keeps an older MemberJoined from bringing it back.
      return upsert({
        ...(current ? {} : { kind: str(data, 'kind') === 'dependent' ? 'dependent' : 'adult' }),
        status: 'removed',
        userId: null,
        removedOn: at.slice(0, 10),
      });
    default:
      return 'unchanged';
  }
};
