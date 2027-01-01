// Stars and rewards of the fake gateway (GetStars and ListRewards of the canonical sample data). Synthetic data only.
import type { BoardContext } from '../../domain/board.ts';
import { MAX_REWARDS, type Reward, type RewardRequest, type StarLine } from '../../domain/stars.ts';
import { TaskRefusedError, type TasksGateway } from '../../domain/tasks-gateway.ts';

interface Account {
  readonly total: number;
  readonly reserved: number;
  /** The newest first. */
  readonly history: ReadonlyArray<StarLine>;
}

export interface FakeStarsState {
  readonly accounts: Map<string, Account>;
  readonly rewards: Map<string, Reward>;
  readonly requests: Map<string, RewardRequest>;
  /** Marina redeems for the same member, on her device, just before the first redemption here. */
  spentElsewhere: boolean;
}

type Row = readonly [entryId: string, at: string, kind: StarLine['kind'], amount: number, label: string, actorMemberId: string];
const lines = (...rows: ReadonlyArray<Row>): ReadonlyArray<StarLine> => rows.map(([entryId, at, kind, amount, label, actorMemberId]) => ({ entryId, at, kind, amount, label, actorMemberId }));

const LIA = lines(
  ['l5', '2026-12-08T10:20:00Z', 'earned', 2, 'Arrumar a cama', 'marina'],
  ['l4', '2026-12-07T22:05:00Z', 'earned', 1, 'Guardar os brinquedos', 'marina'],
  ['l3', '2026-12-06T19:00:00Z', 'redeemed', -10, 'Sorvete no parque', 'marina'],
  ['l2', '2026-12-06T11:00:00Z', 'earned', 2, 'Arrumar a cama', 'marina'],
  ['l1', '2026-12-05T21:00:00Z', 'adjusted', -2, 'Lançadas por engano', 'guilherme'],
);
const THEO = lines(
  ['t3', '2026-12-07T20:00:00Z', 'earned', 2, 'Lição de casa', 'theo'],
  ['t2', '2026-12-06T13:00:00Z', 'earned', 3, 'Regar as plantas', 'theo'],
  ['t1', '2026-12-05T14:00:00Z', 'earned', 2, 'Arrumar o quarto', 'theo'],
);
const MARINA = lines(
  ['m3', '2026-12-08T12:00:00Z', 'reversed', -3, 'Lavar o banheiro', 'marina'],
  ['m2', '2026-12-07T18:00:00Z', 'redeemed', -15, 'Tarde livre', 'marina'],
  ['m1', '2026-12-07T13:00:00Z', 'earned', 3, 'Lavar o banheiro', 'marina'],
);
const reward = (rewardId: string, title: string, icon: string, cost: number, memberIds: Reward['memberIds'] = ['theo', 'lia']): Reward => ({ rewardId, title, icon, description: null, cost, memberIds, version: 1 });
const REWARDS = [reward('r-sorvete', 'Sorvete no parque', 'cone', 10), reward('r-filme', 'Escolher o filme de sexta', 'film', 10), reward('r-dormir', 'Dormir meia hora mais tarde', 'moon', 15), reward('r-zoo', 'Passeio no zoológico', 'pet', 60, null)];

export const createFakeStarsState = ({ empty, negative, spent, request }: { readonly empty: boolean; readonly negative: boolean; readonly spent: boolean; readonly request: RewardRequest['status'] | null }): FakeStarsState => ({
  accounts: new Map(
    empty
      ? []
      : [
          ['marina', negative ? { total: -2, reserved: 0, history: MARINA } : { total: 4, reserved: 0, history: MARINA.slice(2) }],
          ['theo', { total: 15, reserved: request === 'waiting' ? 10 : 0, history: THEO }],
          ['lia', { total: 12, reserved: 0, history: LIA }],
        ],
  ),
  rewards: new Map(empty ? [] : REWARDS.map((r) => [r.rewardId, r])),
  requests: new Map(request ? [['p-1', { requestId: 'p-1', rewardId: 'r-filme', title: 'Escolher o filme de sexta', cost: 10, memberId: 'theo', requestedAt: new Date(2026, 11, 8, 9, 5).toISOString(), status: request }]] : []),
  spentElsewhere: spent,
});

const NONE: Account = { total: 0, reserved: 0, history: [] };

export const createFakeStars = (state: FakeStarsState, { memberId: me, isAdult, members }: BoardContext, now: () => Date) => {
  const { accounts, rewards, requests } = state;
  let ids = 0;
  const accountOf = (memberId: string) => accounts.get(memberId) ?? NONE;
  const availableOf = (memberId: string) => accountOf(memberId).total - accountOf(memberId).reserved;
  const move = (memberId: string, kind: StarLine['kind'], amount: number, label: string): void => {
    if (amount === 0) return;
    const { total, reserved, history } = accountOf(memberId);
    accounts.set(memberId, { total: total + amount, reserved, history: [{ entryId: `n${(ids += 1)}`, at: now().toISOString(), kind, amount, label, actorMemberId: me }, ...history] });
  };
  const reserve = (memberId: string, amount: number): void => {
    const account = accountOf(memberId);
    accounts.set(memberId, { ...account, reserved: account.reserved + amount });
  };
  const rewardOf = (rewardId: string): Reward => {
    const found = rewards.get(rewardId);
    if (!found) throw new TaskRefusedError('gone');
    return found;
  };

  const gateway = (wait: () => Promise<void>): Pick<TasksGateway, 'getStars' | 'adjustStars' | 'listRewards' | 'saveReward' | 'deleteReward' | 'redeemReward' | 'decideRequest'> => ({
    async getStars({ memberId }) {
      await wait();
      const seen = members.filter((m) => isAdult || m.memberId === me);
      return {
        members: seen.map((m) => ({ memberId: m.memberId, balance: availableOf(m.memberId), reserved: accountOf(m.memberId).reserved })),
        history: memberId === undefined ? null : accountOf(memberId).history,
        nextToken: null,
      };
    },
    async adjustStars({ memberId, amount, reason }) {
      await wait();
      move(memberId, 'adjusted', amount, reason);
    },
    async listRewards() {
      await wait();
      return {
        rewards: [...rewards.values()].filter((r) => isAdult || r.memberIds === null || r.memberIds.includes(me)).sort((a, b) => a.cost - b.cost),
        requests: [...requests.values()].filter((r) => (isAdult ? r.status === 'waiting' : r.memberId === me)),
      };
    },
    async saveReward({ reward: content, existing }) {
      await wait();
      if (!existing) {
        if (rewards.size >= MAX_REWARDS) throw new TaskRefusedError('tooManyRewards');
        const rewardId = `r-new-${(ids += 1)}`;
        rewards.set(rewardId, { ...content, rewardId, version: 1 });
        return;
      }
      const { rewardId, version } = rewardOf(existing.rewardId);
      if (version !== existing.expectedVersion) throw new TaskRefusedError('changed');
      rewards.set(rewardId, { ...content, rewardId, version: version + 1 });
    },
    async deleteReward({ rewardId }) {
      await wait();
      rewardOf(rewardId);
      rewards.delete(rewardId);
      for (const request of requests.values()) {
        if (request.rewardId !== rewardId || request.status !== 'waiting') continue;
        reserve(request.memberId, -request.cost);
        requests.delete(request.requestId);
      }
    },
    async redeemReward({ rewardId, memberId, expectedCost }) {
      await wait();
      const { cost, title, memberIds } = rewardOf(rewardId);
      if (memberIds && !memberIds.includes(memberId)) throw new TaskRefusedError('membersChanged');
      if (cost !== expectedCost) throw new TaskRefusedError('costChanged');
      if (state.spentElsewhere) {
        state.spentElsewhere = false;
        move(memberId, 'redeemed', -10, 'Sorvete no parque');
      }
      if (availableOf(memberId) < cost) throw new TaskRefusedError('notEnoughStars', undefined, availableOf(memberId));
      if (isAdult) move(memberId, 'redeemed', -cost, title);
      else {
        reserve(memberId, cost);
        const requestId = `p-new-${(ids += 1)}`;
        requests.set(requestId, { requestId, rewardId, title, cost, memberId, requestedAt: now().toISOString(), status: 'waiting' });
      }
      return { balance: availableOf(memberId) };
    },
    async decideRequest({ requestId, decision }) {
      await wait();
      const request = requests.get(requestId);
      if (request?.status !== 'waiting') throw new TaskRefusedError('alreadyAnswered');
      const { memberId, cost, title } = request;
      if (decision === 'accept' && accountOf(memberId).total < cost) throw new TaskRefusedError('notEnoughStars', undefined, availableOf(memberId));
      reserve(memberId, -cost);
      if (decision === 'accept') {
        requests.delete(requestId);
        move(memberId, 'redeemed', -cost, title);
      } else requests.set(requestId, { ...request, status: 'declined' });
    },
  });
  return { gateway, move } as const;
};
