import type { UsageSettings } from './usage-settings.ts';

/** Limits of one request, from the person's message to the end of the answer (ADR-0063, RN-IA-LIMITES-018). */
export interface TurnLimits {
  readonly toolCalls: number;
  readonly modelCalls: number;
  readonly durationMs: number;
  /** Input tokens added up; what the provider reads from its cache does not count. */
  readonly inputTokens: number;
  readonly outputTokensPerCall: number;
  /** Automatic repetitions after a temporary error (ADR-0063 §3). */
  readonly transientRetries: number;
  /** New attempts at a proposal that came invalid. */
  readonly corrections: number;
}

/** The one limit the team does not change: how long an answer may be, with room for a plan of a whole week (DEC-2533). */
export const DEFAULT_OUTPUT_TOKENS = 4_000;

export const turnLimitsOf = ({ requestLimits: { durationSeconds, ...limits } }: UsageSettings, outputTokensPerCall: number): TurnLimits => ({
  ...limits,
  durationMs: durationSeconds * 1_000,
  outputTokensPerCall,
});

/** Why a request was cut: the `limit` field of the `turn.limited` event. */
export type TurnLimit = keyof TurnLimits | 'repeatedCall' | 'invalidCall' | 'proposalCorrections';

/** Requests the team sees as stopped by a limit, in the names of the contract (SIN-IA-14). `monthlyCap`: refused, over the cap. */
export const REQUEST_CUTS = ['toolCalls', 'modelCalls', 'duration', 'inputTokens', 'monthlyCap'] as const;
export type RequestCut = (typeof REQUEST_CUTS)[number];

/** `undefined`: ended by something the team has no setting for. */
export const requestCutOf = (limit: TurnLimit): RequestCut | undefined => {
  if (limit === 'durationMs') return 'duration';
  return limit === 'toolCalls' || limit === 'modelCalls' || limit === 'inputTokens' ? limit : undefined;
};

/** US dollars per million tokens, which is the same number in millionths of a dollar per token. */
export interface ModelPrices {
  readonly input: number;
  readonly output: number;
  readonly cacheRead: number;
  readonly cacheWrite: number;
}

export const costOf = (usage: ModelPrices, prices: ModelPrices): number =>
  Math.ceil(usage.input * prices.input + usage.output * prices.output + usage.cacheRead * prices.cacheRead + usage.cacheWrite * prices.cacheWrite);

/** Month of the family limit: UTC, `YYYY-MM`. */
export const monthOf = (now: Date): string => now.toISOString().slice(0, 7);

export const MICRO_USD = 1_000_000;

/** First day of the next month (`YYYY-MM-DD`), when the limit starts again (RN-IA-CONVERSA-015). */
export const nextMonthStart = (now: Date): string => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
