import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/main/config.ts';
import { createLocalContainer } from '../src/main/local.ts';
import { KEY, as, conversation, makeApp } from './helpers.ts';

describe('AgentCore contract (ADR-0007)', () => {
  it('GET /ping answers without a session', async () => {
    const { app } = await makeApp();
    expect((await app.inject({ url: '/ping' })).json()).toEqual({ status: 'Healthy' });
  });

  it('POST /invocations routes by action, with the same rules as the /v1 routes', async () => {
    const { app, conversations } = await makeApp();
    conversations.put('user-1', conversation('conv-a', '2026-12-08T12:00:00.000Z'));
    const invoke = (payload: object, headers: Record<string, string> = as('user-1')) =>
      app.inject({ method: 'POST', url: '/invocations', headers, payload });

    expect((await invoke({ action: 'ListConversations' }, {})).statusCode).toBe(401);
    expect((await invoke({ action: 'ListConversations', input: { limit: 5 } })).json().items).toHaveLength(1);
    expect((await invoke({ action: 'ListConversations', input: { limit: 500 } })).statusCode).toBe(400);
    expect((await invoke({ action: 'DropTable' })).json()).toMatchObject({ status: 404, code: 'unknown-action' });

    const remove = { action: 'DeleteConversation', input: { conversationId: 'conv-a' } };
    expect((await invoke(remove)).statusCode).toBe(400);
    expect((await invoke({ ...remove, idempotencyKey: KEY })).json()).toMatchObject({ commandId: KEY, result: { ok: true } });
    expect((await invoke({ action: 'ListConversations' })).json().items).toEqual([]);
  });
});

describe('logs (RNF-AGENTE-PRIV-002)', () => {
  it('carry the operation and a pseudonym, never the token, the user or the text of a conversation', async () => {
    const lines: string[] = [];
    const { app, conversations } = await makeApp({}, { write: (line) => void lines.push(line) });
    conversations.put('user-1', { ...conversation('conv-a', '2026-12-08T12:00:00.000Z'), title: 'texto secreto' });
    await app.inject({ url: '/v1/queries/ListConversations', headers: as('user-1') });
    const log = lines.join('');
    expect(log).toContain('"operation":"ListConversations"');
    expect(log).toContain('actor_hash');
    expect(log).not.toMatch(/token-of|user-1|texto secreto/);
  });
});

describe('configuration', () => {
  const aws = {
    SERVICE_ENV: 'dev',
    TABLE_NAME: 'mfp-dev-agente',
    API_BASE_URL: 'https://api.example.com',
    COGNITO_USER_POOL_ID: 'us-east-1_abc',
    COGNITO_CLIENT_IDS: 'web, android',
  };

  it('reads the AWS configuration; the port is the one of AgentCore', () => {
    expect(loadConfig(aws)).toMatchObject({
      store: 'dynamodb',
      port: 8080,
      cognito: { userPoolId: 'us-east-1_abc', clientIds: ['web', 'android'], requiredScope: undefined },
    });
  });

  it.each([
    ['memory store', { STORE: 'memory' }],
    ['no table', { TABLE_NAME: undefined }],
    ['no API origin', { API_BASE_URL: undefined }],
    ['API without TLS', { API_BASE_URL: 'http://api.example.com' }],
    ['no user pool', { COGNITO_USER_POOL_ID: undefined }],
    ['no client', { COGNITO_CLIENT_IDS: ' ' }],
  ])('refuses in AWS: %s', (_name, change) => {
    expect(() => loadConfig({ ...aws, ...change })).toThrow();
  });

  it('the local composition refuses an AWS environment', async () => {
    await expect(createLocalContainer(loadConfig(aws))).rejects.toThrow(/local/);
  });
});
