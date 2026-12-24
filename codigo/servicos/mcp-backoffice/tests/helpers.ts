import { readFileSync } from 'node:fs';
import { Client, StreamableHTTPClientTransport, type CallToolResult } from '@modelcontextprotocol/client';
import type { ServiceApp } from '@mfp/service-kit';
import { onTestFinished } from 'vitest';
import { ManagementApiClient } from '../src/adapters/outbound/http/management-api-client.ts';
import type { AdminContract, OperatorRole } from '../src/domain/contract.ts';
import { toolsFrom, type Tool } from '../src/domain/tool.ts';
import { CONTRACTS } from '../src/generated/contracts.ts';
import { buildApp, type AppParts } from '../src/main/app.ts';
import { loadConfig } from '../src/main/config.ts';
import { createLocalParts } from '../src/main/local.ts';

export const contracts = CONTRACTS as readonly AdminContract[];
export const tools = toolsFrom(contracts);
export const toolNamed = (name: string): Tool => {
  const tool = tools.find((candidate) => candidate.name === name);
  if (!tool) throw new Error(`No tool ${name}.`);
  return tool;
};

export const REASON = { category: 'support', text: 'caso 4821' };

/** What the management API received. */
export interface Received {
  readonly operation: string;
  readonly method: string;
  readonly url: URL;
  readonly headers: Headers;
  readonly body: Record<string, unknown> | undefined;
  /** Decoded `X-Mfp-Admin-Params`. */
  readonly headerParams: Record<string, unknown> | undefined;
}

export type ApiHandler = (request: Received) => { readonly status?: number; readonly body?: unknown; readonly headers?: Record<string, string> } | Promise<never>;

/** Operators of the local management API. */
const ROLES: Readonly<Record<string, readonly OperatorRole[]>> = { rafa: ['platform-admin'], bia: ['support'], caio: ['catalog-curator'] };

export const operatorWith = (roles: readonly OperatorRole[]) => ({ body: { operator: { roles } } });

const DEFAULTS: Readonly<Record<string, ApiHandler>> = {
  AdminGetMyOperator: ({ headers }) => operatorWith(ROLES[headers.get('authorization')?.replace('Bearer ', '') ?? ''] ?? ['support']),
};

/** Management API of the tests. Every command answers `done` and every query an empty object, unless a handler says otherwise. */
export const fakeApi = (handlers: Readonly<Record<string, ApiHandler>> = {}) => {
  const received: Received[] = [];
  const fetcher: typeof fetch = async (input, init) => {
    const url = new URL(String(input));
    const headers = new Headers(init?.headers);
    const params = headers.get('x-mfp-admin-params');
    const request: Received = {
      operation: url.pathname.split('/').at(-1) as string,
      method: init?.method ?? 'GET',
      url,
      headers,
      body: init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : undefined,
      headerParams: params ? (JSON.parse(Buffer.from(params, 'base64url').toString()) as Record<string, unknown>) : undefined,
    };
    received.push(request);
    const answer = (await (handlers[request.operation] ?? DEFAULTS[request.operation])?.(request)) ?? { body: {} };
    return new Response(JSON.stringify(answer.body ?? {}), { status: answer.status ?? 200, headers: { 'content-type': 'application/json', ...answer.headers } });
  };
  return { received, fetcher, client: new ManagementApiClient('http://api.test', fetcher) };
};

export const problem = (status: number, code: string, detail = 'x', headers: Record<string, string> = {}) => ({
  status,
  headers,
  body: { type: `https://my-family-pal.com/errors/${code}`, title: 'x', status, code, detail, correlationId: 'cor-1' },
});

export const accepted = (result: unknown) => ({ body: { commandId: 'c-1', status: 'completed', result } });

export const preview = (effect: string, confirmationId = 'conf-1') =>
  accepted({ effect, target: { type: 'user', id: 'marina', label: 'Marina' }, confirmationId, expiresAt: '2026-12-24T12:05:00.000Z', recentPasskeyRequired: false });

export const config = loadConfig({ SERVICE_ENV: 'test' });

export const testApp = (parts: AppParts = {}): ServiceApp => {
  const app = buildApp({ ...config, logLevel: 'info' }, { ...createLocalParts(config), api: fakeApi().client, passkeys: { has: async () => true }, logStream: { write: () => undefined }, ...parts });
  onTestFinished(() => app.close());
  return app;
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

export type Mode = 'legacy' | 'modern';

/** The official client, connected as an operator, in the 2025 or in the 2026 revision of the protocol. */
export const connect = async (app: ServiceApp, { operator = 'bia', mode = 'legacy' }: { operator?: string; mode?: Mode } = {}): Promise<Client> => {
  const client = new Client({ name: 'test', version: '1' }, { versionNegotiation: { mode: mode === 'modern' ? { pin: '2026-07-28' } : 'legacy' } });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(config.resourceUrl), {
      fetch: fetchInto(app),
      requestInit: { headers: { authorization: `Bearer ${operator}` } },
    }),
  );
  onTestFinished(() => client.close());
  return client;
};

export const call = async (client: Client, name: string, args: Record<string, unknown> = {}): Promise<CallToolResult> =>
  (await client.callTool({ name, arguments: args })) as CallToolResult;

/** Text of the answer, which is JSON. */
export const textOf = (result: CallToolResult): Record<string, unknown> => {
  const [block] = result.content;
  if (block?.type !== 'text') throw new Error('The first block is not text.');
  return JSON.parse(block.text) as Record<string, unknown>;
};

interface SampleAnswer {
  readonly caso: string;
  readonly params: Record<string, unknown>;
  readonly result: unknown;
}

/** Approved sample answers of the module (dados-de-exemplo). */
export const samples = (
  JSON.parse(readFileSync(new URL('../../../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/05-backoffice.json', import.meta.url), 'utf8')) as { readonly respostas: Record<string, SampleAnswer[]> }
).respostas;
