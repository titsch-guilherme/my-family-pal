import { Headers, type ServiceSlug } from '@mfp/contracts';
import { DomainError, ForbiddenError, UnauthorizedError, queryRoutePath } from '@mfp/service-kit';
import type { Caller } from '../../../ports/caller.ts';

export type Fetch = (url: string, init: RequestInit) => Promise<Response>;

const TIMEOUT_MS = 5_000;
const RETRIES = 1;

const unavailable = () => new DomainError('service-unavailable', 'A service the assistant depends on did not answer.', 503);

/**
 * Only way out to the CQRS services: published contracts, on the one configured origin, with the user's own token
 * (ADR-0017). There is no generic HTTP call. Redirects are refused, so the token never follows one to another host.
 */
export class ServiceClient {
  readonly #baseUrl: string;
  readonly #fetch: Fetch;

  constructor(baseUrl: string, fetchImpl: Fetch = fetch) {
    this.#baseUrl = new URL(baseUrl).origin;
    this.#fetch = fetchImpl;
  }

  /** Body of the query, or `undefined` on 404. Repeats once on a temporary error (RNF-AGENTE-CUSTOS-003). */
  async query(caller: Caller, slug: ServiceSlug, name: string): Promise<unknown> {
    const url = `${this.#baseUrl}${queryRoutePath({ slug, major: 1, name })}`;
    for (let attempt = 0; ; attempt += 1) {
      const response = await this.#get(url, caller);
      if (response?.ok) {
        // The timeout also covers the body: a cut or invalid one is a temporary error like any other.
        const body = await response.json().then((value: unknown) => ({ value }), () => undefined);
        if (body) return body.value;
        if (attempt >= RETRIES) throw unavailable();
        continue;
      }
      await response?.body?.cancel();
      if (response?.status === 404) return undefined;
      if (response?.status === 401) throw new UnauthorizedError();
      if (response?.status === 403) throw new ForbiddenError();
      const temporary = !response || response.status === 429 || response.status >= 500;
      if (!temporary || attempt >= RETRIES) throw unavailable();
    }
  }

  async #get(url: string, caller: Caller): Promise<Response | undefined> {
    try {
      return await this.#fetch(url, {
        method: 'GET',
        redirect: 'error',
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: {
          accept: 'application/json',
          [Headers.authorization]: `Bearer ${caller.downstreamToken()}`,
          [Headers.correlationId]: caller.correlationId,
          [Headers.traceparent]: caller.traceparent,
        },
      });
    } catch {
      return undefined;
    }
  }
}
