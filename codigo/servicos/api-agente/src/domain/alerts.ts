/** What one request did that asks for a look of the team: counts only, never content (SIN-IA-17, RNF-AGENTE-SEG-018). */
export interface SignalCounts {
  /** A service said no (`403` or `404`) to a tool. */
  readonly serviceRefusals: number;
  /** The gate did not let a call of the model out. */
  readonly executorBlocks: number;
  /** The request was stopped by a limit (ADR-0063). */
  readonly limitedRequests: number;
}

export interface Signal extends SignalCounts {
  /** UTC, ISO 8601. */
  readonly at: string;
  readonly familyId: string;
  readonly familyName: string;
  readonly userId: string;
  readonly userName: string;
  /** A request over the monthly cap: the family reached it. */
  readonly overCap?: boolean;
}

export type AlertKind = 'service-refusals' | 'executor-blocks' | 'limited-requests' | 'early-monthly-cap';

export interface Alert {
  readonly kind: AlertKind;
  /** Both `null` when the alert is about the family. */
  readonly userId: string | null;
  readonly userName: string | null;
  readonly familyId: string;
  readonly familyName: string;
  readonly detectedAt: string;
  readonly counts: SignalCounts;
}

/** ADR-0072 §4, to be calibrated in dev. For the monthly cap, the threshold is the day of the month before which it is early. */
export const ALERT_RULES = [
  { kind: 'service-refusals', threshold: 5, window: 'ten-minutes' },
  { kind: 'executor-blocks', threshold: 3, window: 'ten-minutes' },
  { kind: 'limited-requests', threshold: 3, window: 'day' },
  { kind: 'early-monthly-cap', threshold: 10, window: 'month' },
] as const satisfies ReadonlyArray<{ readonly kind: AlertKind; readonly threshold: number; readonly window: 'ten-minutes' | 'day' | 'month' }>;

const TEN_MINUTES_MS = 10 * 60 * 1_000;
const NOTHING: SignalCounts = { serviceRefusals: 0, executorBlocks: 0, limitedRequests: 0 };
const PER_PERSON = [
  ['service-refusals', 'serviceRefusals'],
  ['executor-blocks', 'executorBlocks'],
  ['limited-requests', 'limitedRequests'],
] as const;

const rule = (kind: AlertKind): number => ALERT_RULES.find((each) => each.kind === kind)?.threshold ?? Infinity;

/** The three counts as the person had them at that moment, each in its own window. */
const countsAt = (signals: readonly Signal[], at: string): SignalCounts => {
  const until = signals.filter((signal) => signal.at <= at);
  const recent = until.filter((signal) => Date.parse(at) - Date.parse(signal.at) < TEN_MINUTES_MS);
  const today = until.filter((signal) => signal.at.slice(0, 10) === at.slice(0, 10));
  const total = (some: readonly Signal[], field: keyof SignalCounts): number => some.reduce((sum, signal) => sum + signal[field], 0);
  return { serviceRefusals: total(recent, 'serviceRefusals'), executorBlocks: total(recent, 'executorBlocks'), limitedRequests: total(today, 'limitedRequests') };
};

const personAlerts = (signals: readonly Signal[]): readonly Alert[] => {
  const moments = signals.map((signal) => ({ signal, counts: countsAt(signals, signal.at) }));
  return PER_PERSON.flatMap(([kind, field]) => {
    // One alert of each kind, at its worst; the latest of equals.
    const worst = moments.filter(({ counts }) => counts[field] >= rule(kind)).reduce<(typeof moments)[number] | undefined>((best, each) => (best && best.counts[field] > each.counts[field] ? best : each), undefined);
    if (!worst) return [];
    const { signal, counts } = worst;
    return [{ kind, userId: signal.userId, userName: signal.userName, familyId: signal.familyId, familyName: signal.familyName, detectedAt: signal.at, counts }];
  });
};

const earlyCapAlerts = (signals: readonly Signal[]): readonly Alert[] => {
  const first = signals.find((signal) => signal.overCap && Number(signal.at.slice(8, 10)) < rule('early-monthly-cap'));
  return first ? [{ kind: 'early-monthly-cap', userId: null, userName: null, familyId: first.familyId, familyName: first.familyName, detectedAt: first.at, counts: NOTHING }] : [];
};

/** The alerts the signals raise, the newest first. None of them pauses anyone (PQ-349). */
export const alertsOf = (signals: readonly Signal[]): readonly Alert[] => {
  const ordered = signals.toSorted((a, b) => a.at.localeCompare(b.at));
  return [...Map.groupBy(ordered, ({ userId }) => userId).values()]
    .flatMap(personAlerts)
    .concat([...Map.groupBy(ordered, ({ familyId }) => familyId).values()].flatMap(earlyCapAlerts))
    .toSorted((a, b) => b.detectedAt.localeCompare(a.detectedAt));
};
