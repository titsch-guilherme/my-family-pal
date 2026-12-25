// Stars and rewards as each member sees them (RN-TAR-ESTRELA-007): in the order of the family, never a ranking.
import { activeMember, type DirectoryMember, type FamilyDirectory, type Reward, type RewardRequest, type StarEntry, type StarKind } from '@mfp/servico-tarefas-e-calendario-shared';
import { ForbiddenError, ValidationError } from '@mfp/service-kit/errors';
import type { ReadModelRepository } from '../ports/read-model.ts';

const PAGE = 50;
/** A declined request goes on showing to whoever asked, for this long. */
const DECLINED_SHOWN_MS = 7 * 24 * 60 * 60 * 1000;

export interface StarsAnswer {
  readonly members: ReadonlyArray<{ readonly memberId: string; readonly balance: number; readonly reserved: number }>;
  readonly history: ReadonlyArray<Pick<StarEntry, 'at' | 'amount' | 'label' | 'actorMemberId'> & { readonly entryId: string; readonly kind: StarKind }> | null;
  readonly nextToken: string | null;
}

export interface RewardList {
  readonly rewards: ReadonlyArray<Pick<Reward, 'title' | 'icon' | 'description' | 'cost' | 'memberIds' | 'version'> & { readonly rewardId: string }>;
  readonly requests: ReadonlyArray<Pick<RewardRequest, 'rewardId' | 'title' | 'cost' | 'memberId' | 'requestedAt'> & { readonly requestId: string; readonly status: 'waiting' | 'declined' }>;
}

const entryIdOf = ({ id, memberId }: StarEntry): string => id.slice(memberId.length + 1);

const pageOf = async (read: ReadModelRepository, familyId: string, memberId: string, token: string | undefined) => {
  if (token !== undefined && !/^[0-9A-Z]{26}$/.test(token)) throw new ValidationError('Invalid nextToken.', [{ pointer: '/nextToken', detail: 'invalid' }]);
  const found = await read.statement(familyId, { memberId, limit: PAGE + 1, ...(token ? { after: `${memberId}~${token}` } : {}) });
  const lines = found.slice(0, PAGE);
  return {
    history: lines.map((line) => ({ entryId: entryIdOf(line), at: line.at, kind: line.movement, amount: line.amount, label: line.label, actorMemberId: line.actorMemberId })),
    nextToken: found.length > PAGE ? entryIdOf(lines.at(-1) as StarEntry) : null,
  };
};

export const statementOf = async (
  read: ReadModelRepository,
  directory: FamilyDirectory,
  viewer: DirectoryMember,
  { memberId, nextToken }: { readonly memberId?: string; readonly nextToken?: string },
): Promise<StarsAnswer> => {
  const { familyId } = directory;
  const own = viewer.kind === 'dependent';
  if (own && memberId !== undefined && memberId !== viewer.memberId) throw new ForbiddenError('O dependente só vê as próprias estrelas.', 'dependent-own-stars-only');
  if (memberId !== undefined) activeMember(directory, memberId);
  const [balances, page] = await Promise.all([read.balances(familyId), memberId === undefined ? { history: null, nextToken: null } : pageOf(read, familyId, memberId, nextToken)]);
  const members = directory.members
    .filter((m) => m.status === 'active' && (!own || m.memberId === viewer.memberId))
    .map((m) => {
      const { total = 0, reserved = 0 } = balances.find((b) => b.id === m.memberId) ?? {};
      return { memberId: m.memberId, balance: total - reserved, reserved };
    });
  return { members, ...page };
};

const byTitle = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });

export const listRewards = async (read: ReadModelRepository, familyId: string, viewer: DirectoryMember, now: Date): Promise<RewardList> => {
  const since = new Date(now.getTime() - DECLINED_SHOWN_MS).toISOString();
  const [rewards, requests] = await Promise.all([read.rewards(familyId), read.requests(familyId, since.slice(0, 10))]);
  const own = viewer.kind === 'dependent';
  const mine = (memberId: string) => memberId === viewer.memberId;
  return {
    rewards: rewards
      .filter(({ memberIds }) => !own || memberIds === null || memberIds.some(mine))
      .sort((a, b) => a.cost - b.cost || byTitle.compare(a.title, b.title))
      .map(({ id, title, icon, description, cost, memberIds, version }) => ({ rewardId: id, title, icon, description, cost, memberIds, version })),
    requests: requests
      .filter(({ memberId, status, decidedAt }) => (status === 'waiting' ? !own || mine(memberId) : mine(memberId) && (decidedAt ?? '') >= since))
      .sort((a, b) => (a.requestedAt < b.requestedAt ? -1 : 1))
      .map(({ id, rewardId, title, cost, memberId, requestedAt, status }) => ({ requestId: id, rewardId, title, cost, memberId, requestedAt, status: status as 'waiting' | 'declined' })),
  };
};
