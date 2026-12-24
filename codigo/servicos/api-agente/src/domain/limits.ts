/** Limits of one request, from the person's message to the end of the answer (ADR-0063, RN-IA-LIMITES-018). */
export interface TurnLimits {
  readonly toolCalls: number;
  readonly modelCalls: number;
  readonly durationMs: number;
  /** Input tokens added up; what the provider reads from its cache does not count. */
  readonly inputTokens: number;
  readonly outputTokensPerCall: number;
}

export const DEFAULT_TURN_LIMITS: TurnLimits = {
  toolCalls: 8,
  modelCalls: 6,
  durationMs: 60_000,
  inputTokens: 40_000,
  outputTokensPerCall: 1_000,
};

/** Accepted range of each value when it comes from the configuration. */
export const TURN_LIMIT_RANGES: Readonly<Record<keyof TurnLimits, readonly [min: number, max: number]>> = {
  toolCalls: [1, 20],
  modelCalls: [1, 12],
  durationMs: [5_000, 120_000],
  inputTokens: [4_000, 200_000],
  outputTokensPerCall: [200, 8_000],
};

/** Why a request was cut: the `limit` field of the `turn.limited` event. */
export type TurnLimit = keyof TurnLimits | 'repeatedCall' | 'invalidCall' | 'proposalCorrections';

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

/** First day of the next month (`YYYY-MM-DD`), when the limit starts again (RN-IA-CONVERSA-015). */
export const nextMonthStart = (now: Date): string => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
