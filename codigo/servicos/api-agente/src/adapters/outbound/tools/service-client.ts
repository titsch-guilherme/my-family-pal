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
/** Waits for the projection to reach what the person just changed: it takes under a second (ADR-0078, amendment). */
const CATCH_UP_WAITS_MS = [500, 1_000, 2_000];
/** Most pairs one read carries, by contract. */
const MAX_VERSIONS = 50;
/** Services whose queries take `versions` (DEC-900). */
const WITH_VERSIONS: ReadonlySet<ServiceSlug> = new Set<ServiceSlug>(['health', 'nutrition']);

/** What every service answers to who the team blocked. */
const BLOCKED = 'account-blocked';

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
  /** `code`: why, in the fixed words of the service (RFC 9457). Never its free text, which may repeat what someone wrote. */
  | { readonly state: 'refused'; readonly status: number; readonly code?: string }
  | { readonly state: 'failed' };

const problemOf = (response: Response): Promise<unknown> => response.json().catch(() => undefined);
/** Shape of every code of the services, such as `no-recipes`. Anything else is left out. */
const CODE = /^[a-z][a-z0-9-]{0,59}$/;
const codeOf = (problem: unknown): string | undefined => {
  const code = (problem as { readonly code?: unknown } | null | undefined)?.code;
  return typeof code === 'string' && CODE.test(code) ? code : undefined;
};

/** What a service said when it refused (RFC 9457). The body as it came: only a channel that shows it reads it. */
export type RefusalObserver = (caller: Caller, refusal: { readonly status: number; readonly problem: unknown }) => void;

/**
 * Only way out to the CQRS services: published contracts, on the one configured origin, with the user's own token
 * (ADR-0017). There is no generic HTTP call. Redirects are refused, so the token never follows one to another host.
 */
export class ServiceClient {
  readonly #baseUrl: string;
  readonly #fetch: Fetch;
  readonly #retries: () => Promise<number>;
  readonly #onRefused: RefusalObserver | undefined;
  /** What each request of a person changed, for its own reads to wait for. A caller lives as long as its request. */
  readonly #written = new WeakMap<Caller, Map<string, number>>();

  constructor(baseUrl: string, fetchImpl: Fetch = fetch, retries: () => Promise<number> = () => Promise.resolve(DEFAULT_SETTINGS.requestLimits.transientRetries), onRefused?: RefusalObserver) {
    this.#baseUrl = new URL(baseUrl).origin;
    this.#fetch = fetchImpl;
    this.#retries = retries;
    this.#onRefused = onRefused;
  }

  /** Reads what this same request changed, once the projection has it (ADR-0078). Lag never becomes an error. */
  async ask(caller: Caller, slug: ServiceSlug, name: string, { params = {}, conversationId, locale }: QueryOptions = {}): Promise<ServiceOutcome> {
    const url = new URL(queryRoutePath({ slug, major: 1, name }), this.#baseUrl);
    for (const [param, value] of Object.entries(params)) url.searchParams.set(param, String(value));
    const init = { method: 'GET', headers: { ...this.#headers(caller, conversationId), ...(locale ? { 'accept-language': locale } : {}) } };
    const written = WITH_VERSIONS.has(slug) ? [...(this.#written.get(caller) ?? [])].slice(-MAX_VERSIONS) : [];
    if (written.length > 0) {
      const waiting = new URL(url);
      waiting.searchParams.set('versions', written.map(([aggregateId, version]) => `${aggregateId}:${version}`).join(','));
      for (const wait of [0, ...CATCH_UP_WAITS_MS]) {
        if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
        const outcome = await this.#call(caller, waiting.href, init, TIMEOUT_MS);
        if (outcome.state !== 'refused' || outcome.status !== 409) return outcome;
      }
    }
    return await this.#call(caller, url.href, init, TIMEOUT_MS);
  }

  /** The automatic repetition carries the same key, so the command never executes twice (ADR-0063 §4). */
  async send(caller: Caller, slug: ServiceSlug, name: string, { body, idempotencyKey, conversationId }: CommandOptions): Promise<ServiceOutcome> {
    const url = new URL(commandRoutePath({ slug, major: 1, name }), this.#baseUrl);
    const headers = { ...this.#headers(caller, conversationId), 'content-type': 'application/json', [Headers.idempotencyKey]: idempotencyKey };
    const outcome = await this.#call(caller, url.href, { method: 'POST', headers, body: JSON.stringify(body) }, COMMAND_TIMEOUT_MS);
    if (outcome.state === 'ok' && WITH_VERSIONS.has(slug)) this.#remember(caller, outcome.body);
    return outcome;
  }

  #remember(caller: Caller, accepted: unknown): void {
    const { versions = [] } = accepted as { readonly versions?: ReadonlyArray<{ readonly aggregateId: string; readonly version: number }> };
    const written = this.#written.get(caller) ?? new Map<string, number>();
    for (const { aggregateId, version } of versions) {
      // Last again: the reads carry the newest writes.
      written.delete(aggregateId);
      written.set(aggregateId, version);
    }
    this.#written.set(caller, written);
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
  async #call(caller: Caller, url: string, init: RequestInit, timeoutMs: number): Promise<ServiceOutcome> {
    for (let attempt = 0; attempt === 0 || attempt <= (await this.#retries()); attempt += 1) {
      if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, RETRY_WAIT_MS));
      const response = await this.#fetchOnce(url, init, timeoutMs);
      if (response?.ok) {
        // The timeout also covers the body: a cut or invalid one is a temporary error like any other.
        const body = await response.json().then((value: unknown) => ({ value }), () => undefined);
        if (body) return { state: 'ok', body: body.value };
        continue;
      }
      const wasRefused = response !== undefined && response.status !== 429 && response.status < 500;
      const problem = wasRefused ? await problemOf(response) : undefined;
      await response?.body?.cancel().catch(() => undefined);
      // The first one may still be running, or have just ended: this conflict says nothing about it.
      if (attempt > 0 && init.method === 'POST' && response?.status === 409) continue;
      if (wasRefused) {
        this.#onRefused?.(caller, { status: response.status, problem });
        const code = codeOf(problem);
        return { state: 'refused', status: response.status, ...(code ? { code } : {}) };
      }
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
      // Only of an account or a family the team blocked, which the apps tell apart (RN-BKO-ACAO-003).
      if (outcome.status === 403) throw new ForbiddenError(undefined, outcome.code === BLOCKED ? BLOCKED : undefined);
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
