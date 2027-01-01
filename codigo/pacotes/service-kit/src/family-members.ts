// Members of a family as the other services know them, from the identity events (`mfp.family.*`). The events may come
// twice, late and in any order, above all when the archive of the bus is replayed: each part of a member (the account,
// the role and whether they are in the family) follows the newest event about that part, and an event that comes before
// the member is kept with them, out of the family until `MemberJoined` arrives. So any order ends in the same state.

export interface MemberAccess {
  readonly blocked: boolean;
  readonly updatedAt: string;
}

/** What changes on its own, each with the time of the last event that changed it. */
type Part = 'account' | 'role' | 'status';

export interface FamilyMember {
  readonly memberId: string;
  readonly kind: 'adult' | 'dependent';
  readonly role: 'admin' | 'member' | null;
  readonly userId: string | null;
  readonly status: 'active' | 'pending' | 'removed';
  /** Time of the last identity event applied to this member. */
  readonly updatedAt: string;
  /** The parts that changed before `updatedAt`; an empty time is a part that no event told yet. */
  readonly partsAt?: Partial<Readonly<Record<Part, string>>> | undefined;
  readonly access?: MemberAccess | undefined;
}

export interface FamilyMembers<M extends FamilyMember> {
  readonly familyId: string;
  readonly members: ReadonlyArray<M>;
  readonly access?: MemberAccess | undefined;
}

type Data = Readonly<Record<string, unknown>>;
type Account = Pick<FamilyMember, 'userId'>;
type Role = Pick<FamilyMember, 'kind' | 'role'>;
type Status = Pick<FamilyMember, 'status'>;
interface Parts {
  readonly account?: Account;
  readonly role?: Role;
  readonly status?: Status;
}

const PARTS: ReadonlyArray<Part> = ['account', 'role', 'status'];
const str = (data: Data, key: string): string | undefined => (typeof data[key] === 'string' ? (data[key] as string) : undefined);

/** What each event says of the member. */
const partsOf = (name: string, data: Data): Parts | undefined => {
  const userId = str(data, 'userId') ?? null;
  const isDependent = str(data, 'kind') === 'dependent';
  switch (name) {
    case 'MemberJoined':
      return { account: { userId }, role: isDependent ? { kind: 'dependent', role: null } : { kind: 'adult', role: str(data, 'role') === 'admin' ? 'admin' : 'member' }, status: { status: 'active' } };
    case 'AccountLinkedToMember':
      return { account: { userId } };
    case 'AccountUnlinkedFromMember':
      return { account: { userId: null } };
    case 'DependentConvertedToAdult':
      // The account came before, in its own `AccountLinkedToMember`: taken from here it would look like a new one.
      return { role: { kind: 'adult', role: 'member' } };
    case 'MemberRoleChanged':
      return { role: { kind: 'adult', role: str(data, 'role') === 'admin' ? 'admin' : 'member' } };
    case 'MemberRemoved':
    case 'MemberLeft':
      return { account: { userId: null }, status: { status: 'removed' } };
    default:
      return undefined;
  }
};

const partAt = (member: FamilyMember, part: Part): string => member.partsAt?.[part] ?? member.updatedAt;
/** Out of the family because they left, and not only because `MemberJoined` is still to come. */
export const hasLeft = (member: Pick<FamilyMember, 'status' | 'partsAt'>): boolean => member.status === 'removed' && member.partsAt?.status !== '';
const latest = (a: string, b: string): string => (a > b ? a : b);
/** Only the parts older than the member, so a member with nothing out of step is written as before. */
const timesOf = (times: Readonly<Record<Part, string>>, updatedAt: string): Pick<FamilyMember, 'partsAt'> => {
  const older = PARTS.filter((part) => times[part] !== updatedAt).map((part) => [part, times[part]] as const);
  return older.length > 0 ? { partsAt: Object.fromEntries(older) } : {};
};

/** A member that only a later event spoke of: out of the family until `MemberJoined`. */
const unseen = (memberId: string, kind: FamilyMember['kind']): FamilyMember => ({
  memberId, kind, role: null, userId: null, status: 'removed', updatedAt: '', partsAt: { account: '', role: '', status: '' },
});

/** Blocks and unblocks (RN-BKO-ACAO-003): the older of two events never wins over the newer, whatever else changed meanwhile. */
const withAccess = (member: FamilyMember, userId: string | undefined, access: MemberAccess): FamilyMember | undefined => {
  if ((member.access?.updatedAt ?? '') > access.updatedAt) return undefined;
  // About what was before this link of an account: a blocked account links to nobody. Without the times of the parts, only
  // another account tells it. When the account is not here yet, its event is still to come.
  if ((member.partsAt || member.userId !== userId) && partAt(member, 'account') > access.updatedAt) return undefined;
  return { ...member, access };
};

const withParts = (member: FamilyMember, parts: Parts, at: string): FamilyMember | undefined => {
  const isNew = (part: Part): boolean => parts[part] !== undefined && partAt(member, part) <= at;
  if (!PARTS.some(isNew)) return undefined;
  const { partsAt: _partsAt, access, ...rest } = member;
  const updatedAt = latest(member.updatedAt, at);
  const account = isNew('account') ? parts.account : undefined;
  // A link starts clean; what was said of the account after it stays.
  const keepsAccess = access && (!account || access.updatedAt > at);
  const times = { account: account ? at : partAt(member, 'account'), role: isNew('role') ? at : partAt(member, 'role'), status: isNew('status') ? at : partAt(member, 'status') };
  return {
    ...rest,
    ...account,
    ...(isNew('role') ? parts.role : {}),
    ...(isNew('status') ? parts.status : {}),
    updatedAt,
    ...timesOf(times, updatedAt),
    ...(keepsAccess ? { access } : {}),
  };
};

/** The family after an event, or `unchanged` when it says nothing here or something newer is already known. */
export const applyFamilyEvent = <M extends FamilyMember, D extends FamilyMembers<M>>(directory: D, name: string, data: Data, at: string): D | 'unchanged' => {
  const access = { blocked: name === 'UserBlocked' || name === 'FamilyBlocked', updatedAt: at };
  if (name === 'FamilyBlocked' || name === 'FamilyUnblocked') return (directory.access?.updatedAt ?? '') > at ? 'unchanged' : { ...directory, access };
  const memberId = str(data, 'memberId');
  if (!memberId) return 'unchanged';
  const current = directory.members.find((m) => m.memberId === memberId);
  const member = current ?? unseen(memberId, str(data, 'kind') === 'dependent' ? 'dependent' : 'adult');
  const parts = partsOf(name, data);
  const next = name === 'UserBlocked' || name === 'UserUnblocked' ? withAccess(member, str(data, 'userId'), access) : parts && withParts(member, parts, at);
  if (!next) return 'unchanged';
  return { ...directory, members: current ? directory.members.map((m) => (m === current ? (next as M) : m)) : [...directory.members, next as M] };
};
