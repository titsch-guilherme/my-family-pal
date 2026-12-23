import { Headers, type ServiceSlug } from '@mfp/contracts';
import { DomainError, ForbiddenError, UnauthorizedError, queryRoutePath } from '@mfp/service-kit';
import type { Caller } from '../../../ports/caller.ts';

export type Fetch = (url: string, init: RequestInit) => Promise<Response>;

const TIMEOUT_MS = 5_000;
const RETRIES = 1;
/** Short wait before the repetition (ADR-0063 §3). */
const RETRY_WAIT_MS = 200;

/** Which conversation a call comes from, for the services to record (RNF-AGENTE-SEG-016). */
const CONVERSATION_HEADER = 'x-conversation-id';
const TIME_ZONE_HEADER = 'x-time-zone';

export interface QueryOptions {
  readonly params?: Readonly<Record<string, unknown>>;
  readonly conversationId?: string;
}

/** `failed`: no usable answer, already counting the automatic repetition. */
export type QueryOutcome =
  | { readonly state: 'ok'; readonly body: unknown }
  | { readonly state: 'refused'; readonly status: number }
  | { readonly state: 'failed' };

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

  /** Repeats once on a temporary error (RNF-AGENTE-CUSTOS-003). */
  async ask(caller: Caller, slug: ServiceSlug, name: string, { params = {}, conversationId }: QueryOptions = {}): Promise<QueryOutcome> {
    const url = new URL(queryRoutePath({ slug, major: 1, name }), this.#baseUrl);
    for (const [param, value] of Object.entries(params)) url.searchParams.set(param, String(value));
    const headers = {
      accept: 'application/json',
      [Headers.authorization]: `Bearer ${caller.downstreamToken()}`,
      [Headers.correlationId]: caller.correlationId,
      [Headers.traceparent]: caller.traceparent,
      [TIME_ZONE_HEADER]: caller.timeZone,
      ...(conversationId ? { [CONVERSATION_HEADER]: conversationId } : {}),
    };
    for (let attempt = 0; attempt <= RETRIES; attempt += 1) {
      if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, RETRY_WAIT_MS));
      const response = await this.#get(url.href, headers);
      if (response?.ok) {
        // The timeout also covers the body: a cut or invalid one is a temporary error like any other.
        const body = await response.json().then((value: unknown) => ({ value }), () => undefined);
        if (body) return { state: 'ok', body: body.value };
        continue;
      }
      await response?.body?.cancel();
      if (response && response.status !== 429 && response.status < 500) return { state: 'refused', status: response.status };
    }
    return { state: 'failed' };
  }

  /** Body of a query the agent itself depends on, or `undefined` on 404. */
  async query(caller: Caller, slug: ServiceSlug, name: string): Promise<unknown> {
    const outcome = await this.ask(caller, slug, name);
    if (outcome.state === 'ok') return outcome.body;
    if (outcome.state === 'refused') {
      if (outcome.status === 404) return undefined;
      if (outcome.status === 401) throw new UnauthorizedError();
      if (outcome.status === 403) throw new ForbiddenError();
    }
    throw new DomainError('service-unavailable', 'A service the assistant depends on did not answer.', 503);
  }

  async #get(url: string, headers: Record<string, string>): Promise<Response | undefined> {
    try {
      return await this.#fetch(url, { method: 'GET', redirect: 'error', signal: AbortSignal.timeout(TIMEOUT_MS), headers });
    } catch {
      return undefined;
    }
  }
}
