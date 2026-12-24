import { Headers, type ServiceSlug } from '@mfp/contracts';
import { DomainError, ForbiddenError, UnauthorizedError, commandRoutePath, queryRoutePath } from '@mfp/service-kit';
import type { Locale } from '../../../domain/message-request.ts';
import { DEFAULT_SETTINGS } from '../../../domain/usage-settings.ts';
import type { Caller } from '../../../ports/caller.ts';

export type Fetch = (url: string, init: RequestInit) => Promise<Response>;

const TIMEOUT_MS = 5_000;
/** A command writes and may call others: cutting it early leaves the person without knowing what happened. */
const COMMAND_TIMEOUT_MS = 15_000;
/** Short wait before the repetition (ADR-0063 §3). */
const RETRY_WAIT_MS = 200;

/** Which conversation a call comes from, for the services to record (RNF-AGENTE-SEG-016). */
const CONVERSATION_HEADER = 'x-conversation-id';
const TIME_ZONE_HEADER = 'x-time-zone';

export interface CommandOptions {
  readonly body: Readonly<Record<string, unknown>>;
  readonly idempotencyKey: string;
  readonly conversationId: string;
}

export interface QueryOptions {
  readonly params?: Readonly<Record<string, unknown>>;
  readonly conversationId?: string;
  /** Language of the names of the catalogs, for the services that answer with them. */
  readonly locale?: Locale;
}

/** `failed`: no usable answer, already counting the automatic repetition. */
export type ServiceOutcome =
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
  readonly #retries: () => Promise<number>;

  constructor(baseUrl: string, fetchImpl: Fetch = fetch, retries: () => Promise<number> = () => Promise.resolve(DEFAULT_SETTINGS.requestLimits.transientRetries)) {
    this.#baseUrl = new URL(baseUrl).origin;
    this.#fetch = fetchImpl;
    this.#retries = retries;
  }

  ask(caller: Caller, slug: ServiceSlug, name: string, { params = {}, conversationId, locale }: QueryOptions = {}): Promise<ServiceOutcome> {
    const url = new URL(queryRoutePath({ slug, major: 1, name }), this.#baseUrl);
    for (const [param, value] of Object.entries(params)) url.searchParams.set(param, String(value));
    return this.#call(url.href, { method: 'GET', headers: { ...this.#headers(caller, conversationId), ...(locale ? { 'accept-language': locale } : {}) } }, TIMEOUT_MS);
  }

  /** The automatic repetition carries the same key, so the command never executes twice (ADR-0063 §4). */
  send(caller: Caller, slug: ServiceSlug, name: string, { body, idempotencyKey, conversationId }: CommandOptions): Promise<ServiceOutcome> {
    const url = new URL(commandRoutePath({ slug, major: 1, name }), this.#baseUrl);
    const headers = { ...this.#headers(caller, conversationId), 'content-type': 'application/json', [Headers.idempotencyKey]: idempotencyKey };
    return this.#call(url.href, { method: 'POST', headers, body: JSON.stringify(body) }, COMMAND_TIMEOUT_MS);
  }

  #headers(caller: Caller, conversationId: string | undefined): Record<string, string> {
    return {
      accept: 'application/json',
      [Headers.authorization]: `Bearer ${caller.downstreamToken()}`,
      [Headers.correlationId]: caller.correlationId,
      [Headers.traceparent]: caller.traceparent,
      [TIME_ZONE_HEADER]: caller.timeZone,
      ...(conversationId ? { [CONVERSATION_HEADER]: conversationId } : {}),
    };
  }

  /** Repeats on a temporary error as many times as the team set, once by default (RNF-AGENTE-CUSTOS-003). */
  async #call(url: string, init: RequestInit, timeoutMs: number): Promise<ServiceOutcome> {
    for (let attempt = 0; attempt === 0 || attempt <= (await this.#retries()); attempt += 1) {
      if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, RETRY_WAIT_MS));
      const response = await this.#fetchOnce(url, init, timeoutMs);
      if (response?.ok) {
        // The timeout also covers the body: a cut or invalid one is a temporary error like any other.
        const body = await response.json().then((value: unknown) => ({ value }), () => undefined);
        if (body) return { state: 'ok', body: body.value };
        continue;
      }
      await response?.body?.cancel();
      // The first one may still be running, or have just ended: this conflict says nothing about it.
      if (attempt > 0 && response?.status === 409) continue;
      if (response && response.status !== 429 && response.status < 500) return { state: 'refused', status: response.status };
    }
    return { state: 'failed' };
  }

  /** Body of a query the agent itself depends on, or `undefined` on 404. */
  async query(caller: Caller, slug: ServiceSlug, name: string, params: Readonly<Record<string, string>> = {}): Promise<unknown> {
    const outcome = await this.ask(caller, slug, name, { params });
    if (outcome.state === 'ok') return outcome.body;
    if (outcome.state === 'refused') {
      if (outcome.status === 404) return undefined;
      if (outcome.status === 401) throw new UnauthorizedError();
      if (outcome.status === 403) throw new ForbiddenError();
    }
    throw new DomainError('service-unavailable', 'A service the assistant depends on did not answer.', 503);
  }

  async #fetchOnce(url: string, init: RequestInit, timeoutMs: number): Promise<Response | undefined> {
    try {
      return await this.#fetch(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(timeoutMs) });
    } catch {
      return undefined;
    }
  }
}
