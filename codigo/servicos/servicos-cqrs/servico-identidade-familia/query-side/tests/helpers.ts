import type { CloudEvent } from '@mfp/contracts';
import { expect } from 'vitest';
// End-to-end within the service: the real command side (memory adapter) produces state and outbox; the projector
// reads that state and the queries answer from the read model, as in AWS (Streams -> bus -> SQS -> projector).
import { PEOPLE, TERMS, makeHarness as makeCommandHarness, type Persona } from '../../command-side/tests/helpers.ts';
import { MemoryReadModel, MemoryWriteModelSource } from '../src/adapters/outbound/memory/memory-read-model.ts';
import type { FamilyView, UserView } from '../src/domain/views.ts';
import { buildApp } from '../src/main/app.ts';
import type { Config } from '../src/main/config.ts';
import { createLocalContainer as createContainer } from '../src/main/local.ts';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';

export { PEOPLE };

export const testConfig: Config = {
  env: 'test',
  store: 'memory',
  tableName: undefined,
  port: 0,
  version: 'test',
  logLevel: 'silent',
  pseudonymSecret: 'test-secret',
  writeTableName: undefined,
  termsVersion: TERMS,
  inviteBaseUrl: 'https://dev.my-family-pal.com',
  tokenCipher: 'local',
  inviteTokenKmsKeyId: undefined,
  inviteTokenLocalKey: undefined,
  mcp: { serverUrl: 'https://dev.my-family-pal.com/mcp', noticeVersion: 1 },
};

export const queryUrl = (name: string, params: Record<string, string | number> = {}) => {
  const search = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
  return `/api/${SERVICE_SLUG}/v${API_MAJOR}/queries/${name}${search ? `?${search}` : ''}`;
};

export const makeHarness = async () => {
  const commands = await makeCommandHarness();
  const views = new MemoryReadModel();
  const source = new MemoryWriteModelSource();
  const container = await createContainer(testConfig, { views, source, clock: { now: () => commands.clock.now() } });
  const app = buildApp(container);
  let delivered = 0;

  /** Copies the write state into the source and delivers the new outbox events to the projector. */
  const sync = async (events?: CloudEvent[]) => {
    source.families.clear();
    source.users.clear();
    for (const [id, family] of commands.repo.families) source.families.set(id, family as unknown as FamilyView);
    for (const [id, user] of commands.repo.users) source.users.set(id, user as unknown as UserView);
    const batch = events ?? commands.repo.outbox.slice(delivered);
    if (!events) delivered = commands.repo.outbox.length;
    for (const event of batch) await container.project(event);
  };

  const get = async <T = Record<string, unknown>>(who: Persona | null, name: string, params: Record<string, string | number> = {}) => {
    const res = await app.inject({
      method: 'GET',
      url: queryUrl(name, params),
      headers: who ? { 'x-dev-actor': JSON.stringify({ userId: who.userId, memberships: {} }) } : {},
    });
    return { status: res.statusCode, body: res.json<T & { code?: string }>(), headers: res.headers };
  };

  const read = async <T = Record<string, unknown>>(who: Persona | null, name: string, params: Record<string, string | number> = {}) => {
    const reply = await get<T>(who, name, params);
    expect(reply.status, `${name}: ${JSON.stringify(reply.body)}`).toBe(200);
    return reply.body;
  };

  return { commands, views, source, container, app, sync, get, read };
};
