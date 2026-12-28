import { Client, StreamableHTTPClientTransport, type CallToolResult } from '@modelcontextprotocol/client';
import type { ServiceApp } from '@mfp/service-kit';
import { onTestFinished } from 'vitest';
import type { Level } from '../src/domain/confirmation.ts';
import { buildApp, type AppParts } from '../src/main/app.ts';
import { loadConfig } from '../src/main/config.ts';
import { createLocalParts } from '../src/main/local.ts';
import type { ActionRecord } from '../src/ports/action-records.ts';
import type { Access } from '../src/ports/member-access.ts';
import type { Connection } from '../src/ports/member-authenticator.ts';

export const NOW = new Date('2026-12-28T15:00:00.000Z');

/** What a service received. */
export interface Received {
  readonly operation: string;
  readonly method: string;
  readonly url: URL;
  readonly headers: Headers;
  readonly body: Record<string, unknown> | undefined;
}

type Handler = (request: Received) => { readonly status?: number; readonly body?: unknown };

export const problem = (status: number, code: string, detail: string) => ({ status, body: { type: `https://my-family-pal.com/errors/${code}`, title: 'x', status, code, detail } });
export const accepted = (result: unknown = {}, aggregateId = 'agg-1') => ({ body: { commandId: 'c-1', status: 'completed', aggregateId, version: 2, result } });

const adult = (memberId: string, displayName: string, role: 'admin' | 'member') => ({ memberId, displayName, kind: 'adult', role, status: 'active' });
export const MEMBERS = [adult('m-guilherme', 'Guilherme', 'admin'), adult('m-marina', 'Marina', 'member'), { memberId: 'm-lia', displayName: 'Lia', kind: 'dependent', role: null, status: 'active', isGuardianOf: true }];

/** By the derived token of the tests, which starts with the person. */
const PEOPLE: Readonly<Record<string, object>> = {
  guilherme: { memberId: 'm-guilherme', kind: 'adult', role: 'admin' },
  marina: { memberId: 'm-marina', kind: 'adult', role: 'member' },
  lia: { memberId: 'm-lia', kind: 'dependent', role: null },
};
const NAMES: Readonly<Record<string, string>> = { guilherme: 'Guilherme', marina: 'Marina', lia: 'Lia' };

const personOf = ({ headers }: Received): string => /^Bearer derived-(\w+)/.exec(headers.get('authorization') ?? '')?.[1] ?? '';

const DEFAULTS: Readonly<Record<string, Handler>> = {
  GetMyContext: (request) => ({ body: { userId: personOf(request), displayName: NAMES[personOf(request)], family: { familyId: 'f1', name: 'Família de Guilherme', ...PEOPLE[personOf(request)] }, guardianOf: [] } }),
  GetMyPreferences: () => ({ body: { language: { value: 'pt-BR', updatedAt: NOW.toISOString() } } }),
  ListFamilyMembers: () => ({ body: { items: MEMBERS } }),
  GetFood: () => ({ body: { foodId: 'x1', name: 'Bolo de cenoura', allergens: [] } }),
  GetDietaryRestrictions: () => ({ body: { diet: null, restrictions: [], excludedAllergens: [] } }),
  GetRecipe: () => ({ body: { recipeId: 'r1', name: 'Bolo de cenoura', allergens: [], perServing: { kcal: 200, proteinG: 3, carbsG: 30, fatG: 8 } } }),
};

/** The services of the tests. What has no handler is a command that was made, or an empty query. */
export const fakeServices = (handlers: Readonly<Record<string, Handler>> = {}) => {
  const received: Received[] = [];
  const fetcher: NonNullable<AppParts['fetcher']> = (address, init) => {
    const url = new URL(address);
    const request: Received = {
      operation: url.pathname.split('/').at(-1) as string,
      method: init.method ?? 'GET',
      url,
      headers: new Headers(init.headers),
      body: init.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : undefined,
    };
    received.push(request);
    const answer: ReturnType<Handler> = (handlers[request.operation] ?? DEFAULTS[request.operation])?.(request) ?? (request.method === 'POST' ? accepted() : {});
    const { status = 200, body = {} } = answer;
    return Promise.resolve(Response.json(body, { status }));
  };
  return { fetcher, received, commands: () => received.filter(({ method }) => method === 'POST') };
};

export const config = loadConfig({ SERVICE_ENV: 'test' });

export interface World {
  readonly app: ServiceApp;
  readonly services: ReturnType<typeof fakeServices>;
  readonly records: ActionRecord[];
  /** Scopes asked for the derived tokens. */
  readonly issued: Array<{ readonly writes?: string }>;
  readonly logs: string[];
  /** Everyone has the access until a test says otherwise. */
  readonly access: Map<string, Access>;
  readonly controls: { paused: boolean; levels: Record<string, Level> };
  readonly clock: { now: Date };
}

export const makeWorld = (handlers: Readonly<Record<string, Handler>> = {}, parts: Partial<AppParts> = {}): World => {
  const services = fakeServices(handlers);
  const records: ActionRecord[] = [];
  const issued: World['issued'] = [];
  const logs: string[] = [];
  const access: World['access'] = new Map();
  const controls: World['controls'] = { paused: false, levels: {} };
  const clock = { now: NOW };
  const app = buildApp(
    { ...config, logLevel: 'debug' },
    {
      ...createLocalParts(config),
      fetcher: services.fetcher,
      access: { check: ({ personId }: Connection) => Promise.resolve(access.get(personId) ?? { state: 'granted', familyId: 'f1' }) },
      controls: { read: () => Promise.resolve(structuredClone(controls)) },
      tokens: {
        issue: ({ personId }, scope) => {
          issued.push(scope);
          return Promise.resolve(`derived-${personId}`);
        },
      },
      records: { write: (record) => Promise.resolve(void records.push(record)) },
      now: () => clock.now,
      logStream: { write: (line) => void logs.push(line) },
      ...parts,
    },
  );
  onTestFinished(() => app.close());
  return { app, services, records, issued, logs, access, controls, clock };
};

/** `fetch` into the app, with no network. */
export const fetchInto =
  (app: ServiceApp): typeof fetch =>
  async (input, init) => {
    const { pathname, search } = new URL(String(input));
    const response = await app.inject({
      method: (init?.method ?? 'GET') as 'GET',
      url: `${pathname}${search}`,
      headers: Object.fromEntries(new Headers(init?.headers)),
      ...(init?.body ? { payload: String(init.body) } : {}),
    });
    const headers = Object.entries(response.headers).map(([name, value]) => [name, String(value)] as [string, string]);
    return new Response([202, 204].includes(response.statusCode) ? null : response.body, { status: response.statusCode, headers });
  };

/** The official client of the protocol, connected as a person (`guilherme`), by a connection (`guilherme.phone`). */
export const connect = async ({ app }: Pick<World, 'app'>, token = 'guilherme', mode: 'legacy' | 'modern' = 'legacy'): Promise<Client> => {
  const client = new Client({ name: 'test', version: '1' }, { versionNegotiation: { mode: mode === 'modern' ? { pin: '2026-07-28' } : 'legacy' } });
  await client.connect(new StreamableHTTPClientTransport(new URL(config.resourceUrl), { fetch: fetchInto(app), requestInit: { headers: { authorization: `Bearer ${token}` } } }));
  onTestFinished(() => client.close());
  return client;
};

export interface Said {
  readonly isError: boolean;
  readonly kind?: string;
  readonly code?: string;
  readonly message?: string;
  readonly notice?: string;
  readonly nextCursor?: string;
  readonly data: Record<string, unknown> & { readonly confirmation_id?: string };
  readonly [name: string]: unknown;
}

export const call = async (client: Client, name: string, args: Record<string, unknown> = {}): Promise<Said> => {
  const result = (await client.callTool({ name, arguments: args })) as CallToolResult;
  const [block] = result.content;
  if (block?.type !== 'text') throw new Error('The first block is not text.');
  return { ...(JSON.parse(block.text) as Omit<Said, 'isError'>), isError: result.isError === true } as Said;
};

export const namesOf = async (client: Client): Promise<string[]> => (await client.listTools()).tools.map(({ name }) => name);
