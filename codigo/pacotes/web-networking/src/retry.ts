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
