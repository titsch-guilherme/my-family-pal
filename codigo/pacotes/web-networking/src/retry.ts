// When a failed read is worth asking again. Without React or TanStack Query: the query options only take the function.

import { isHttpError } from './http-error.ts';

/** The app's rule: at most twice more, never for a refusal (4xx) or a cancelled read. */
export const retryRead = (failures: number, error: Error): boolean => !(isHttpError(error) && (error.isClientError || error.kind === 'aborted')) && failures < 2;

/**
 * For the reads that show a failure at once instead of asking again: only the gateway's "too many requests" (429) is
 * asked again, as many times as the app's rule. The service was not reached and the limit frees up within a second
 * (E2E journey 01 against dev, DIV-1182), so an error on the screen would be about somebody else's traffic.
 */
export const retryThrottled = (failures: number, error: Error): boolean => isHttpError(error) && error.status === 429 && retryRead(failures, error);

/**
 * For the first reads of a service other than identity: right after the family is created, or a member joins, the
 * service has not heard of the member yet and refuses (`not-a-family-member`, E2E journey against dev, 2026-12-17).
 * That refusal is asked again after 1, 2 and 4 s (the waits of TanStack Query), with the screen loading.
 */
export const retryLateMember = (failures: number, error: Error): boolean =>
  isHttpError(error) && error.problem?.code === 'not-a-family-member' ? failures < 3 : retryRead(failures, error);

/** The gateway's own 429 has no `code`; the ones of a service do (`too-many-attempts`), and are an answer, not a wait. */
export const gatewayRefused = (error: unknown): boolean => isHttpError(error) && error.status === 429 && error.problem?.code === undefined;

/** Before each new try of a command the gateway refused; the limit frees up within a second or two. */
const TURN_WAITS_MS: readonly number[] = [500, 1000, 2000];

/**
 * Waits before the next try, from half to the whole time, so that who was refused together does not come back together.
 * `false`: no more tries. When the caller gives up, the wait ends and the next try fails as cancelled.
 */
export const waitForTurn = async (refusals: number, signal?: AbortSignal): Promise<boolean> => {
  const longest = TURN_WAITS_MS[refusals];
  if (longest === undefined) return false;
  if (signal?.aborted) return true;
  await new Promise<void>((resolve) => {
    const done = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', done);
      resolve();
    };
    const timer = setTimeout(done, longest * (0.5 + Math.random() / 2));
    signal?.addEventListener('abort', done);
  });
  return true;
};
