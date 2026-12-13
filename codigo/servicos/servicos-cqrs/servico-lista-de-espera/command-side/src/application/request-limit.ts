import { DomainError } from '@mfp/service-kit/errors';
import type { Clock, RequestCounter, TokenKeys } from '../ports/waitlist.ts';

/** Window and ceiling of the public commands per caller address (ADR-0037 §6, interim until the edge WAF). */
export const REQUEST_WINDOW_MS = 10 * 60 * 1000;
export const MAX_REQUESTS_PER_WINDOW = 20;

/** 429 of a caller over the ceiling; the landing shows its generic retry message, as for any other failure. */
export class TooManyRequestsError extends DomainError {
  constructor() {
    super('waitlist-too-many-requests', 'Too many requests from this address. Try again in a few minutes.', 429);
  }
}

interface Deps {
  readonly counter: RequestCounter;
  readonly keys: TokenKeys;
  readonly clock: Clock;
}

/**
 * Counts one public request of `address` and refuses it past the ceiling. Without an address (local runs) it lets the
 * request through: the stage throttling still caps the route as a whole.
 */
export const admitRequest =
  ({ counter, keys, clock }: Deps) =>
  async (address: string | undefined): Promise<void> => {
    if (!address) return;
    const now = clock.now().getTime();
    const windowStart = new Date(now - (now % REQUEST_WINDOW_MS));
    const hits = await counter.hit(keys.hashSource(address), windowStart, REQUEST_WINDOW_MS);
    if (hits > MAX_REQUESTS_PER_WINDOW) throw new TooManyRequestsError();
  };
