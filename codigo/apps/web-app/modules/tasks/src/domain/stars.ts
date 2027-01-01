// Stars of each member and the rewards they are for (RF-TAR-ESTRELA-001 to -006).

export interface MemberStars {
  readonly memberId: string;
  /** What can be used: the stars held by a request are out of it, and it can be below zero. */
  readonly balance: number;
  readonly reserved: number;
}

export interface StarLine {
  readonly entryId: string;
  readonly at: string;
  readonly kind: 'earned' | 'reversed' | 'redeemed' | 'adjusted';
  readonly amount: number;
  /** The task or the reward at that moment, or the reason of an adjustment. */
  readonly label: string;
  readonly actorMemberId: string;
}

export interface Stars {
  /** In the order of the family; a dependent gets only their own. */
  readonly members: ReadonlyArray<MemberStars>;
  /** A page, the newest first; `null` when nobody was asked for. */
  readonly history: ReadonlyArray<StarLine> | null;
  readonly nextToken: string | null;
}

export interface RewardContent {
  readonly title: string;
  readonly icon: string | null;
  readonly description: string | null;
  readonly cost: number;
  /** `null`: for everybody, also for whoever joins later. */
  readonly memberIds: ReadonlyArray<string> | null;
}

export interface Reward extends RewardContent {
  readonly rewardId: string;
  readonly version: number;
}

export interface RewardRequest {
  readonly requestId: string;
  readonly rewardId: string;
  readonly title: string;
  readonly cost: number;
  readonly memberId: string;
  readonly requestedAt: string;
  readonly status: 'waiting' | 'declined';
}

export interface Rewards {
  readonly rewards: ReadonlyArray<Reward>;
  readonly requests: ReadonlyArray<RewardRequest>;
}

export const MAX_REWARDS = 50;
export const COST_MAX = 1000;
export const ADJUST_MAX = 100;
export const REASON_MAX = 100;

export const balanceOf = (members: ReadonlyArray<MemberStars>, memberId: string): MemberStars => members.find((m) => m.memberId === memberId) ?? { memberId, balance: 0, reserved: 0 };

export const isFor = ({ memberIds }: Pick<Reward, 'memberIds'>, memberId: string): boolean => memberIds === null || memberIds.includes(memberId);

export const waitingOf = ({ requests }: Rewards): ReadonlyArray<RewardRequest> => requests.filter((r) => r.status === 'waiting');

/** The last answer of "no" that whoever asked still has to see: not one of a reward asked for again. */
export const lastDeclined = ({ requests }: Rewards): RewardRequest | undefined =>
  requests.findLast((r) => r.status === 'declined' && !requests.some((other) => other.status === 'waiting' && other.rewardId === r.rewardId));

/** What the form of a reward holds. */
export interface RewardForm {
  readonly title: string;
  readonly icon: string | null;
  readonly description: string;
  readonly cost: string;
  readonly memberIds: ReadonlyArray<string>;
}

export type RewardField = 'title' | 'cost' | 'members';

/** Also with the separator of thousands, as the message of the field writes it. */
const costOf = (text: string): number => (/^(\d+|\d{1,3}([.,]\d{3})+)$/.test(text.trim()) ? Number(text.replace(/[.,]/g, '')) : 0);

export const rewardForm = (family: ReadonlyArray<string>, reward?: Reward): RewardForm => ({
  title: reward?.title ?? '',
  icon: reward?.icon ?? null,
  description: reward?.description ?? '',
  cost: reward ? String(reward.cost) : '',
  // Whoever left the family is not there to be chosen.
  memberIds: reward?.memberIds?.filter((id) => family.includes(id)) ?? family,
});

export const validateReward = ({ title, cost, memberIds }: RewardForm): ReadonlyArray<RewardField> => [
  ...(title.trim() ? [] : (['title'] as const)),
  ...(costOf(cost) >= 1 && costOf(cost) <= COST_MAX ? [] : (['cost'] as const)),
  ...(memberIds.length > 0 ? [] : (['members'] as const)),
];

/** Everybody chosen is a reward for everybody. */
export const rewardOf = ({ title, icon, description, cost, memberIds }: RewardForm, family: ReadonlyArray<string>): RewardContent => ({
  title: title.trim(),
  icon,
  description: description.trim() || null,
  cost: costOf(cost),
  memberIds: family.every((id) => memberIds.includes(id)) ? null : family.filter((id) => memberIds.includes(id)),
});

/** What the person changed over the reward as it is now: the command sends the whole reward. */
export const mergeReward = (before: RewardContent, mine: RewardContent, now: RewardContent): RewardContent => {
  const pick = <K extends keyof RewardContent>(key: K): RewardContent[K] => (JSON.stringify(mine[key]) === JSON.stringify(before[key]) ? now[key] : mine[key]);
  return { title: pick('title'), icon: pick('icon'), description: pick('description'), cost: pick('cost'), memberIds: pick('memberIds') };
};
