// Goals, progress entries and body assessments of module 03 (capacidades objetivos e progresso). Shapes follow
// codigo/contratos/health (QRY-ListGoals, QRY-GetProgressHistory, CMD-CreateGoal, CMD-RecordBodyAssessment…);
// the rules are pure (R2): no React, HTTP or browser APIs.

import { isSkinfoldProtocol, protocolById, rangeOf } from './measures.ts';

export type MemberKind = 'adult' | 'dependent';

export interface Member {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: MemberKind;
  readonly hasLinkedAccount: boolean;
  /** The viewer is this dependent's guardian. */
  readonly isGuardianOf: boolean;
}

/** Who is looking and whose data they may open (GetMyContext + ListFamilyMembers of the family service). */
export interface Household {
  readonly familyId: string;
  readonly viewerMemberId: string;
  readonly viewerKind: MemberKind;
  readonly members: ReadonlyArray<Member>;
}

export type GoalType = 'body_weight' | 'body_measure' | 'performance';
export type GoalStatus = 'active' | 'completed' | 'archived';
export type Direction = 'decrease' | 'increase';

export interface Goal {
  readonly goalId: string;
  readonly memberId: string;
  readonly type: GoalType;
  readonly measureId?: string | null;
  readonly performanceName?: string | null;
  readonly unit: string;
  readonly title: string;
  readonly initialValue: number;
  readonly targetValue: number;
  readonly currentValue: number;
  readonly direction: Direction;
  readonly percentComplete: number;
  readonly remaining: number;
  /** Local date (YYYY-MM-DD) or null. */
  readonly deadline: string | null;
  readonly status: GoalStatus;
  readonly targetReached: boolean;
  readonly entryCount: number;
  /** When the goal was created (UTC ISO instant, DEC-050). */
  readonly createdAt?: string;
  /** When it was completed or archived (UTC ISO instant, DEC-050); null while active. */
  readonly statusChangedAt?: string | null;
}

export type EntrySource = 'manual' | 'assessment' | 'estimated_from_skinfolds';

export interface ProgressEntry {
  readonly entryId: string;
  readonly memberId?: string;
  readonly measureId?: string | null;
  readonly performanceName?: string | null;
  readonly value: number;
  readonly unit: string;
  /** Local date (YYYY-MM-DD). */
  readonly date: string;
  readonly note?: string | null;
  readonly source: EntrySource;
  readonly assessmentId?: string | null;
  /** The starting value of the goal read; without a goal, of any goal of the member. */
  readonly isGoalInitial?: boolean;
  /** Starts another goal of the measure and counts for this one too: it is corrected here, not deleted alone. */
  readonly isOtherGoalInitial?: boolean;
  /** Without a goal in the read: the goals it counts for, decided by the service when it was written (RN-SAU-PROGRESSO-008). */
  readonly goalIds?: ReadonlyArray<string>;
  readonly createdBy: string;
  readonly editedBy?: string | null;
  /** When the entry was recorded (UTC ISO instant, never changes; DEC-050). */
  readonly createdAt?: string;
  /** When it was last edited (UTC ISO instant), null if never (DEC-050). */
  readonly editedAt?: string | null;
}

export interface ProgressHistory {
  readonly items: ReadonlyArray<ProgressEntry>;
  readonly targetValue?: number | null;
}

export interface NewGoal {
  readonly memberId: string;
  readonly type: GoalType;
  readonly measureId?: string;
  readonly performanceName?: string;
  readonly unit: string;
  readonly title: string;
  readonly initialValue: number;
  readonly targetValue: number;
  readonly deadline?: string;
}

export interface NewEntry {
  readonly memberId: string;
  readonly measureId?: string;
  readonly performanceName?: string;
  readonly unit?: string;
  readonly value: number;
  readonly date: string;
  readonly note?: string;
}

export type Sex = 'male' | 'female';

export interface NewAssessment {
  /** Client-generated (ULID), so a retry does not record twice. */
  readonly assessmentId: string;
  readonly memberId: string;
  /** null: free assessment (the measures the person chose). */
  readonly protocolId: AssessmentProtocolId | null;
  readonly date: string;
  readonly measures: ReadonlyArray<{ readonly measureId: string; readonly value: number }>;
  /** Sex and date of birth checked or entered before the estimate; the service saves them in the health profile (RN-SAU-PROGRESSO-011). */
  readonly estimateInputs?: { readonly sex: Sex; readonly birthDate: string };
  readonly note?: string;
}

/** Health profile of an adult member (RN-SAU-PROGRESSO-011, QRY-GetHealthProfile): every field optional, null when not informed. */
export interface HealthProfile {
  readonly memberId: string;
  readonly sex: Sex | null;
  /** Local date (YYYY-MM-DD). */
  readonly birthDate: string | null;
  readonly heightCm: number | null;
  readonly activityLevel: string | null;
  readonly restingEnergyKcal: number | null;
  /** UTC ISO instant of the last change, null if never informed. */
  readonly updatedAt: string | null;
}

/** CMD-UpdateHealthProfile: an absent field does not change, null clears it. */
export interface HealthProfileChanges {
  readonly sex?: Sex | null;
  readonly birthDate?: string | null;
  readonly heightCm?: number | null;
  readonly activityLevel?: string | null;
  readonly restingEnergyKcal?: number | null;
}

/** The estimate equations are for adults (RN-SAU-PROGRESSO-010). */
export const ADULT_AGE = 18;

/** Whole years from `birthDate` to `date` (both YYYY-MM-DD): the age on the day of the assessment. */
export function ageOn(birthDate: string, date: string): number {
  const years = Number(date.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return date.slice(5) < birthDate.slice(5) ? years - 1 : years;
}

/** The latest date of birth that is 18 on `date` (29 Feb falls back to 28 Feb). */
export function latestAdultBirthDate(date: string): string {
  const year = Number(date.slice(0, 4)) - ADULT_AGE;
  const monthDay = date.slice(5);
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  return `${String(year).padStart(4, '0')}-${monthDay === '02-29' && !leap ? '02-28' : monthDay}`;
}

// ------------------------------------------------------------------------------------------- Progress

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * RN-SAU-OBJETIVO-003/-004: direction from target vs. initial; % = (initial − current) ÷ (initial − target),
 * clamped to 0–100 and rounded; remaining = |current − target|, 0 once reached.
 */
export function progressOf(initial: number, current: number, target: number) {
  const direction: Direction = target < initial ? 'decrease' : 'increase';
  const span = initial - target;
  const raw = span === 0 ? 100 : ((initial - current) / span) * 100;
  const percentComplete = Math.max(0, Math.min(100, Math.round(Math.round(raw * 1000) / 1000)));
  const targetReached = direction === 'decrease' ? current <= target : current >= target;
  const remaining = targetReached ? 0 : round2(Math.abs(current - target));
  return { direction, percentComplete, remaining, targetReached };
}

/** Latest entry by date (ties: the last one recorded), RN-SAU-PROGRESSO-003. */
export function latestOf<T extends { readonly date: string }>(entries: ReadonlyArray<T>): T | undefined {
  let best: T | undefined;
  for (const e of entries) if (!best || e.date >= best.date) best = e;
  return best;
}

/** Entries newest first (stable for the same date: last recorded first). */
export const newestFirst = <T extends { readonly date: string }>(entries: ReadonlyArray<T>): T[] =>
  entries
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (a.e.date === b.e.date ? b.i - a.i : a.e.date < b.e.date ? 1 : -1))
    .map(({ e }) => e);

export const oldestFirst = <T extends { readonly date: string }>(entries: ReadonlyArray<T>): T[] => newestFirst(entries).reverse();

export const entryKey = (e: { readonly measureId?: string | null; readonly performanceName?: string | null }): string =>
  e.measureId ? `m:${e.measureId}` : `p:${e.performanceName ?? ''}`;

export const goalKey = (g: Pick<Goal, 'measureId' | 'performanceName'>): string => entryKey(g);

// ---------------------------------------------------------------------------------------- Permissions

export const memberOf = (household: Household, memberId: string | null | undefined): Member | undefined =>
  household.members.find((m) => m.memberId === memberId);

/** The author the service gives, by name instead of a member id, for what the team recorded (RN-BKO-API-004). */
const TEAM_AUTHOR = 'Equipe My Family Pal';

/** The name of who recorded something; undefined for someone who is no longer in the family, known only by the id. */
export const authorName = (household: Household, createdBy: string): string | undefined =>
  createdBy === TEAM_AUTHOR ? TEAM_AUTHOR : memberOf(household, createdBy)?.displayName;

/**
 * Members whose health data the viewer opens (RN-SAU-OBJETIVO-008): an adult sees every active member, since every
 * active adult is a guardian of the dependents (RN-IDF-MEMBRO-004, DIV-015); a dependent only himself.
 */
export function visibleMembers(household: Household): ReadonlyArray<Member> {
  if (household.viewerKind === 'dependent') return household.members.filter((m) => m.memberId === household.viewerMemberId);
  return household.members;
}

/** Correcting or deleting entries: adults and guardians; a dependent with an account only records (PQ-026). */
export const canFixEntries = (household: Household): boolean => household.viewerKind === 'adult';

// ----------------------------------------------------------------------------------------- Validation

export type EntryError = 'positive' | 'futureDate' | 'range';

/** RF-SAU-PROGRESSO-001: positive value, date up to today; catalog range for skinfolds and circumferences. */
export function validateEntry(input: { readonly value: number | null; readonly date: string; readonly measureId?: string | null }, today: string) {
  const errors: { value?: EntryError; date?: EntryError } = {};
  const range = rangeOf(input.measureId);
  if (input.value === null || !Number.isFinite(input.value) || input.value <= 0) errors.value = 'positive';
  else if (range && (input.value < range.min || input.value > range.max)) errors.value = 'range';
  if (!input.date || input.date > today) errors.date = 'futureDate';
  return errors;
}

/** Parses "81,4" or "81.4"; null when it is not a number. */
export function parseDecimal(text: string): number | null {
  const clean = text.trim().replace(/\s/g, '');
  if (!clean) return null;
  const normalized = clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

// ------------------------------------------------------------------------------- Body fat estimate

/**
 * Body fat estimated from skinfolds (RN-SAU-PROGRESSO-010): Jackson & Pollock body density, Siri equation, one
 * decimal. Only for adults (18+); null when it does not apply.
 */
export function estimateBodyFat(protocolId: string, values: ReadonlyArray<number>, sex: Sex, ageYears: number): number | null {
  if (!isSkinfoldProtocol(protocolId) || ageYears < 18) return null;
  const sites = protocolById(protocolId)?.measures.length ?? 0;
  if (values.length !== sites || values.some((v) => !(v > 0))) return null;
  const s = values.reduce((a, b) => a + b, 0);
  let density: number;
  if (sites === 3) {
    density = sex === 'male' ? 1.10938 - 0.0008267 * s + 0.0000016 * s * s - 0.0002574 * ageYears : 1.0994921 - 0.0009929 * s + 0.0000023 * s * s - 0.0001392 * ageYears;
  } else {
    density = sex === 'male' ? 1.112 - 0.00043499 * s + 0.00000055 * s * s - 0.00028826 * ageYears : 1.097 - 0.00046971 * s + 0.00000056 * s * s - 0.00012828 * ageYears;
  }
  return Math.round((495 / density - 450) * 10) / 10;
}

// ------------------------------------------------------------------------------------- Chart axis

const NICE = [1, 2, 2.5, 3, 5];

function niceStep(raw: number): number {
  if (raw <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(raw));
  for (const n of NICE) if (n * power >= raw - 1e-9) return n * power;
  return 10 * power;
}

/**
 * Value axis of the progress chart, four ticks from top to bottom. With a target: from the whole value above the
 * data down in "nice" steps until the target fits; without: one unit of margin above and below, split in thirds.
 * A single value gets ±0.7 % around it.
 */
export function chartAxis(values: ReadonlyArray<number>, target?: number | null): { readonly domain: readonly [number, number]; readonly ticks: ReadonlyArray<number> } {
  if (values.length === 0) return { domain: [0, 1], ticks: [1, 0] };
  if (values.length === 1) {
    const v = values[0]!;
    const d = Math.max(0.1, Math.round(v * 0.007 * 10) / 10);
    return { domain: [v - d, v + d], ticks: [v + d, v, v - d] };
  }
  const all = target === null || target === undefined ? values : [...values, target];
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  if (target === null || target === undefined) {
    const top = Math.ceil(hi) + 1;
    const bottom = Math.floor(lo) - 1;
    const step = (top - bottom) / 3;
    return { domain: [bottom, top], ticks: [top, top - step, top - 2 * step, bottom] };
  }
  const top = Math.ceil(hi);
  const step = niceStep((top - Math.floor(lo)) / 3);
  const bottom = top - 3 * step;
  return { domain: [bottom, top], ticks: [top, top - step, top - 2 * step, bottom] };
}

/** Days between two local dates. */
export const daysBetween = (from: string, to: string): number => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

/** Local date `months` before `date` (same day of month). */
export function monthsBefore(date: string, months: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - months);
  return d.toISOString().slice(0, 10);
}

/** Local date `days` after `date`. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export type AssessmentProtocolId = 'jackson-pollock-3-male' | 'jackson-pollock-3-female' | 'jackson-pollock-7' | 'circumferences-full';

/** One body assessment of a member (QRY-ListBodyAssessments, DEC-050), newest first. */
export interface BodyAssessmentSummary {
  readonly assessmentId: string;
  /** Local date (YYYY-MM-DD). */
  readonly date: string;
  /** null: free assessment (measures chosen by the person). */
  readonly protocolId: AssessmentProtocolId | null;
  readonly measureCount: number;
  readonly estimatedBodyFatPercent: number | null;
}

/**
 * The goal CMD-CreateGoal just created, as the list will read it: at its start value, nothing done yet, active, with
 * the initial entry. Shown until the read model has it (RN-APP-DADOS-008, RF-APP-DADOS-006 C01 and C04).
 */
export function goalFromCreation(goal: NewGoal, goalId: string, createdAt: string): Goal {
  return {
    goalId,
    memberId: goal.memberId,
    type: goal.type,
    measureId: goal.measureId ?? null,
    performanceName: goal.performanceName ?? null,
    unit: goal.unit,
    title: goal.title,
    initialValue: goal.initialValue,
    targetValue: goal.targetValue,
    currentValue: goal.initialValue,
    direction: goal.targetValue < goal.initialValue ? 'decrease' : 'increase',
    percentComplete: 0,
    remaining: Math.abs(goal.targetValue - goal.initialValue),
    deadline: goal.deadline ?? null,
    status: 'active',
    targetReached: false,
    entryCount: 1,
    createdAt,
    statusChangedAt: null,
  };
}
