// The minimal copy of a member's health data the suggested target reads (DEC-744, RN-ALI-MACRO-014 and -015): the
// profile, the body weight entries and the body weight goals of an adult, from the health events (`mfp.health.*`).
// Each item keeps the instant of the event that wrote it, so redelivery and out-of-order delivery converge, and a
// deleted entry or goal leaves its id behind so an older event does not bring it back.

type Data = Readonly<Record<string, unknown>>;

export interface HealthProfileCopy {
  readonly sex: 'male' | 'female' | null;
  readonly birthDate: string | null;
  readonly heightCm: number | null;
  readonly activityLevel: string | null;
  readonly restingEnergyKcal: number | null;
  readonly at: string;
}

export interface WeightCopy {
  readonly entryId: string;
  readonly date: string;
  readonly createdAt: string;
  readonly kg: number;
  readonly at: string;
}

export interface WeightGoalCopy {
  readonly goalId: string;
  readonly status: string;
  readonly targetKg: number;
  /** The name the member gave the goal; null for the default name (DEC-746). Older events carry none. */
  readonly title?: string | null;
  readonly at: string;
}

export interface MemberHealth {
  readonly familyId: string;
  readonly memberId: string;
  readonly profile: HealthProfileCopy | null;
  readonly weights: readonly WeightCopy[];
  readonly goals: readonly WeightGoalCopy[];
  /** Entries and goals deleted, so an older event does not bring them back. */
  readonly removed: readonly string[];
}

/** Body weight entries kept: enough for the current weight after a few deletions. */
export const MAX_WEIGHTS = 30;
const MAX_REMOVED = 100;

const str = (data: Data, key: string): string | undefined => (typeof data[key] === 'string' ? (data[key] as string) : undefined);
const num = (data: Data, key: string): number | null => (typeof data[key] === 'number' ? (data[key] as number) : null);
const strOrNull = (data: Data, key: string): string | null => str(data, key) ?? null;

export const emptyHealth = (familyId: string, memberId: string): MemberHealth => ({ familyId, memberId, profile: null, weights: [], goals: [], removed: [] });

/** The latest body weight: the latest date, then the latest recorded (RN-ALI-MACRO-014). */
export const currentWeight = (health: MemberHealth | undefined): WeightCopy | undefined =>
  [...(health?.weights ?? [])].sort((a, b) => (a.date === b.date ? a.createdAt.localeCompare(b.createdAt) : a.date.localeCompare(b.date))).at(-1);

/** The active body weight goal (RN-SAU-OBJETIVO-002): at most one, the latest written if the copy holds more. */
export const activeWeightGoal = (health: MemberHealth | undefined): WeightGoalCopy | undefined =>
  [...(health?.goals ?? [])].filter((g) => g.status === 'active').sort((a, b) => a.at.localeCompare(b.at)).at(-1);

const keepLatest = (weights: readonly WeightCopy[]): WeightCopy[] =>
  [...weights].sort((a, b) => (a.date === b.date ? a.createdAt.localeCompare(b.createdAt) : a.date.localeCompare(b.date))).slice(-MAX_WEIGHTS);

/** Applies one health event; `unchanged` when it carries nothing this service keeps or is older than the copy. */
export function applyHealthEvent(current: MemberHealth, name: string, data: Data, at: string): MemberHealth | 'unchanged' {
  const removed = new Set(current.removed);
  const forget = (id: string): MemberHealth => ({ ...current, removed: [...current.removed.filter((r) => r !== id), id].slice(-MAX_REMOVED) });
  switch (name) {
    case 'HealthProfileUpdated': {
      if (current.profile && current.profile.at > at) return 'unchanged';
      const sex = str(data, 'sex');
      return {
        ...current,
        profile: {
          sex: sex === 'male' || sex === 'female' ? sex : null,
          birthDate: strOrNull(data, 'birthDate'),
          heightCm: num(data, 'heightCm'),
          activityLevel: strOrNull(data, 'activityLevel'),
          restingEnergyKcal: num(data, 'restingEnergyKcal'),
          at,
        },
      };
    }
    case 'ProgressRecorded':
    case 'ProgressEntryUpdated': {
      const entryId = str(data, 'entryId');
      const kg = num(data, 'bodyWeightKg');
      const date = str(data, 'date');
      if (!entryId || removed.has(entryId)) return 'unchanged';
      const known = current.weights.find((w) => w.entryId === entryId);
      if (known && known.at > at) return 'unchanged';
      const others = current.weights.filter((w) => w.entryId !== entryId);
      if (kg === null || !date) return known ? { ...current, weights: others } : 'unchanged';
      return { ...current, weights: keepLatest([...others, { entryId, date, createdAt: str(data, 'createdAt') ?? at, kg, at }]) };
    }
    case 'ProgressEntryDeleted': {
      const entryId = str(data, 'entryId');
      if (!entryId) return 'unchanged';
      const next = forget(entryId);
      return { ...next, weights: current.weights.filter((w) => w.entryId !== entryId) };
    }
    case 'GoalCreated':
    case 'GoalUpdated': {
      const goalId = str(data, 'goalId');
      const targetKg = num(data, 'targetBodyWeightKg');
      if (!goalId || removed.has(goalId) || targetKg === null) return 'unchanged';
      const known = current.goals.find((g) => g.goalId === goalId);
      if (known && known.at > at) return 'unchanged';
      const status = str(data, 'status') ?? known?.status ?? 'active';
      const title = 'title' in data ? strOrNull(data, 'title') : (known?.title ?? null);
      return { ...current, goals: [...current.goals.filter((g) => g.goalId !== goalId), { goalId, status, targetKg, title, at }] };
    }
    case 'GoalDeleted': {
      const goalId = str(data, 'goalId');
      if (!goalId) return 'unchanged';
      const next = forget(goalId);
      return { ...next, goals: current.goals.filter((g) => g.goalId !== goalId) };
    }
    default:
      return 'unchanged';
  }
}
