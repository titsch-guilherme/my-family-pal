import { TooManyRequestsError } from '@mfp/service-kit/errors';
import type { CallCounter, Clock } from './ports.ts';

/** RN-BKO-API-006: of one operator, over every service and channel. */
export const CALLS_PER_SECOND = 20;
export const CALLS_PER_DAY = 10_000;

export class RateLimitedError extends TooManyRequestsError {
  /** The first refusal of the second or of the day. The trail keeps only this one: a loop must not flood it. */
  readonly first: boolean;

  constructor(message: string, retryAfterSeconds: number, first: boolean) {
    super(message, retryAfterSeconds, 'rate_limited');
    this.first = first;
  }
}

const DAY_MS = 24 * 60 * 60_000;

/** Counts the call, refused ones included, and refuses it over the limit of the day (UTC) or of the second. */
export const limitCalls =
  ({ calls, clock }: { readonly calls: CallCounter; readonly clock: Clock }) =>
  async (subject: string): Promise<void> => {
    const now = clock.now();
    const { inSecond, inDay } = await calls.add(subject, now);
    if (inDay > CALLS_PER_DAY) {
      const untilTomorrow = Math.ceil((DAY_MS - (now.getTime() % DAY_MS)) / 1000);
      throw new RateLimitedError('Você chegou ao limite de chamadas do dia.', untilTomorrow, inDay === CALLS_PER_DAY + 1);
    }
    if (inSecond > CALLS_PER_SECOND) throw new RateLimitedError('Muitas chamadas em pouco tempo. Espere um instante.', 1, inSecond === CALLS_PER_SECOND + 1);
  };
