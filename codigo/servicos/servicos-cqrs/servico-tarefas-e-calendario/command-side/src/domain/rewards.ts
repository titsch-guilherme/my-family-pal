// Rewards of the family and what is asked for (RF-TAR-ESTRELA-004, -005).
import { activeMember, assertAdult, type Reward, type RewardRequest } from '@mfp/servico-tarefas-e-calendario-shared';
import { ConflictError, DomainError, ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import { availableOf, move, reserve, totalsOf } from './stars.ts';
import { invalid } from './tasks.ts';
import type { Work } from './work.ts';

/** RN-TAR-ESTRELA-008. */
export const MAX_REWARDS = 50;

export interface SaveRewardInput {
  readonly rewardId?: string;
  readonly expectedVersion?: number;
  readonly title: string;
  readonly icon?: string;
  readonly description?: string;
  readonly cost: number;
  /** Absent: for everybody. */
  readonly memberIds?: ReadonlyArray<string>;
}

export interface RedeemInput {
  readonly rewardId: string;
  readonly memberId: string;
  readonly expectedCost: number;
}

export interface RedeemResult {
  readonly outcome: 'redeemed' | 'requested';
  readonly requestId: string | null;
  readonly balance: number;
}

const find = (work: Work, rewardId: string): Reward => {
  const reward = work.get('REWARD', rewardId);
  if (!reward || reward.deleted) throw new NotFoundError('Esta recompensa não existe mais.', 'reward-not-found');
  return reward;
};

/** @param count rewards the family has. */
export const saveReward = (work: Work, count: number, { rewardId, expectedVersion, title, icon, description, cost, memberIds }: SaveRewardInput): string => {
  assertAdult(work.actor);
  // `dependentRequired` of the contract, which the route validator does not know.
  if ((rewardId === undefined) !== (expectedVersion === undefined)) throw invalid('/expectedVersion', 'goes with rewardId', 'Para mudar uma recompensa, diga qual é a versão dela.');
  const before = rewardId === undefined ? undefined : find(work, rewardId);
  if (before && before.version !== expectedVersion) throw new ConflictError('A recompensa mudou enquanto era editada. Abra de novo para ver como ficou.', 'version-conflict');
  if (!before && count >= MAX_REWARDS) throw new DomainError('too-many-rewards', `A família já tem ${MAX_REWARDS} recompensas.`, 422);
  for (const id of memberIds ?? []) activeMember(work.directory, id);
  const { now, actor } = work;
  const id = before?.id ?? work.ctx.newId();
  work.put({
    kind: 'REWARD',
    id,
    title,
    icon: icon ?? null,
    description: description || null,
    cost,
    memberIds: memberIds ?? null,
    deleted: false,
    cancelled: [],
    createdBy: before?.createdBy ?? actor.memberId,
    createdAt: before?.createdAt ?? now,
    updatedBy: actor.memberId,
    updatedAt: now,
  });
  work.emit('RewardSaved', { rewardId: id, cost }, id);
  return id;
};

const answerRequest = (work: Work, request: RewardRequest, status: RewardRequest['status']): void => {
  reserve(work, request.memberId, -request.cost);
  work.put({ ...request, status, decidedBy: work.actor.memberId, decidedAt: work.now });
};

/** RF-TAR-ESTRELA-004 C04. @param waiting every request of the family without an answer. */
export const deleteReward = (work: Work, waiting: ReadonlyArray<RewardRequest>, rewardId: string): void => {
  assertAdult(work.actor);
  const reward = find(work, rewardId);
  const own = waiting.filter((request) => request.rewardId === rewardId);
  // A request made meanwhile would be left behind. Every request changes the balance of who asks, always a dependent.
  for (const { memberId, kind } of work.directory.members) if (kind === 'dependent') work.relyOn('BALANCE', memberId);
  for (const request of own) answerRequest(work, request, 'cancelled');
  // The event has only the id of the reward: the projector learns here which requests and balances changed with it.
  const cancelled = own.map(({ id, memberId }) => ({ requestId: id, memberId }));
  work.put({ ...reward, title: '', icon: null, description: null, deleted: true, cancelled, updatedBy: work.actor.memberId, updatedAt: work.now });
  work.emit('RewardDeleted', { rewardId }, rewardId);
};

const insufficient = (missing: number, balance: number) =>
  new DomainError('insufficient-stars', missing === 1 ? 'Falta 1 estrela para esta recompensa.' : `Faltam ${missing} estrelas para esta recompensa.`, 422, [{ pointer: '/memberId', detail: `balance ${balance}` }]);

/** RF-TAR-ESTRELA-005: the adult redeems; the dependent asks, and the stars wait for the answer (RN-TAR-ESTRELA-010). */
export const redeem = (work: Work, waiting: ReadonlyArray<RewardRequest>, { rewardId, memberId, expectedCost }: RedeemInput): RedeemResult => {
  const { actor, now } = work;
  const asks = actor.kind !== 'adult';
  if (asks && memberId !== actor.memberId) throw new ForbiddenError('O dependente só pede recompensas para si.', 'dependent-own-stars-only');
  activeMember(work.directory, memberId);
  const { cost, title, memberIds } = find(work, rewardId);
  // Deleted or changed meanwhile: the command runs again on what it is now.
  work.relyOn('REWARD', rewardId);
  if (memberIds && !memberIds.includes(memberId)) throw new DomainError('reward-not-for-member', 'Esta recompensa não vale para este membro.', 422, [{ pointer: '/memberId', detail: 'not in the reward' }]);
  if (cost !== expectedCost) throw new ConflictError('O custo desta recompensa mudou. Veja o novo custo antes de continuar.', 'reward-changed');
  // Two equal requests would hold the stars twice for one wish.
  if (asks && waiting.some((r) => r.rewardId === rewardId && r.memberId === memberId)) throw new ConflictError('Esta recompensa já foi pedida e espera um adulto.', 'already-requested');
  const balance = availableOf(work, memberId);
  if (balance < cost) throw insufficient(cost - balance, balance);

  if (!asks) {
    move(work, { memberId, amount: -cost, kind: 'redeemed', label: title });
    work.emit('RewardRedeemed', { rewardId, memberId, cost }, rewardId);
    return { outcome: 'redeemed', requestId: null, balance: balance - cost };
  }
  const requestId = work.ctx.newId();
  reserve(work, memberId, cost);
  work.put({ kind: 'REQUEST', id: requestId, rewardId, title, cost, memberId, requestedAt: now, status: 'waiting', decidedBy: null, decidedAt: null });
  work.emit('RewardRequested', { requestId, rewardId, memberId }, rewardId);
  return { outcome: 'requested', requestId, balance: balance - cost };
};

/** RF-TAR-ESTRELA-005 C03: with the title and the cost of when it was asked for. */
export const decideRequest = (work: Work, requestId: string, decision: 'accept' | 'decline'): void => {
  assertAdult(work.actor);
  const request = work.get('REQUEST', requestId);
  if (!request) throw new NotFoundError('Este pedido não existe.', 'request-not-found');
  if (request.status !== 'waiting') throw new ConflictError('Este pedido já teve resposta.', 'request-decided');
  const { rewardId, memberId, cost, title } = request;
  if (decision === 'decline') {
    answerRequest(work, request, 'declined');
    work.emit('RewardRequestDeclined', { requestId, memberId }, requestId);
    return;
  }
  activeMember(work.directory, memberId);
  // A task undone after the request can leave less than what was held (RN-TAR-ESTRELA-004, -011).
  const { total } = totalsOf(work, memberId);
  if (total < cost) throw insufficient(cost - total, availableOf(work, memberId));
  answerRequest(work, request, 'accepted');
  move(work, { memberId, amount: -cost, kind: 'redeemed', label: title });
  work.emit('RewardRedeemed', { rewardId, memberId, cost }, requestId);
};
