import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/main/config.ts';
import { createLocalContainer } from '../src/main/local.ts';
import { makeChat } from './chat.ts';
import { KEY, as, conversation, makeApp } from './helpers.ts';
import { ScriptedModel, call } from './scripted-model.ts';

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

describe('model configuration', () => {
  const model = { MODEL_ID: 'us.anthropic.claude-haiku-5-5', MODEL_PRICES: '1,5,0.1,1.25', GUARDRAIL_ID: 'g', GUARDRAIL_VERSION: '1', AWS_REGION: 'us-east-1' };
  const aws = { SERVICE_ENV: 'dev', TABLE_NAME: 't', SHARED_TABLE_NAME: 's', API_BASE_URL: 'https://api.example.com', COGNITO_USER_POOL_ID: 'p', COGNITO_CLIENT_IDS: 'web', ...model };

  it('without a model, the assistant answers nobody', async () => {
    const { app } = await makeApp();
    expect((await app.inject({ url: '/v1/queries/GetAssistantStart', headers: as('user-1') })).json()).toMatchObject({ availability: 'unavailable' });
    const sent = await app.inject({ method: 'POST', url: '/v1/commands/SendMessage', headers: { ...as('user-1'), 'idempotency-key': KEY }, payload: { clientMessageId: 'c', locale: 'pt-BR', text: 'oi' } });
    expect(sent.body).toContain('assistant.unavailable.title');
  });

  it('reads the model, its prices and the size of an answer', () => {
    expect(loadConfig({ ...aws, MODEL_FIELDS: '{"thinking":{"type":"disabled"}}', TURN_OUTPUT_TOKENS: '2000' })).toMatchObject({
      model: { modelId: model.MODEL_ID, prices: { input: 1, output: 5, cacheRead: 0.1, cacheWrite: 1.25 }, guardrail: { id: 'g', version: '1' }, fields: { thinking: { type: 'disabled' } } },
      outputTokensPerCall: 2_000,
      quota: { perMinute: 10, perDay: 200 },
    });
  });

  const claude = {
    MODEL_PROVIDER: 'anthropic',
    MODEL_ID: 'claude-haiku-5-5',
    MODEL_ORGANIZATION_ID: '00000000-0000-4000-8000-000000000000',
    MODEL_FEDERATION_RULE_ID: 'fdrl_01Ab',
    MODEL_SERVICE_ACCOUNT_ID: 'svac_01Ab',
    MODEL_WORKSPACE_ID: 'wrkspc_01Ab',
  };
  it('reads a model of the API of Anthropic (ADR-0095)', () => {
    expect(loadConfig({ ...aws, ...claude }).model).toMatchObject({ provider: 'anthropic',
      modelId: 'claude-haiku-5-5',
      access: { organizationId: '00000000-0000-4000-8000-000000000000', federationRuleId: 'fdrl_01Ab', serviceAccountId: 'svac_01Ab', workspaceId: 'wrkspc_01Ab' },
      guardrail: { id: 'g', version: '1' } });
  });

  it.each([
    ['a provider it does not know', { MODEL_PROVIDER: 'other' }],
    ['a profile of Bedrock in the other provider', { ...claude, MODEL_ID: model.MODEL_ID }],
    ['no workspace', { ...claude, MODEL_WORKSPACE_ID: undefined }],
    ['a key in the place of an id', { ...claude, MODEL_SERVICE_ACCOUNT_ID: 'sk-ant-example' }],
    ['no content filter in the other provider', { ...claude, GUARDRAIL_ID: undefined }],
    ['a model called from anywhere in the world (DEC-1001)', { MODEL_ID: 'global.anthropic.claude-haiku-5-5' }],
    ['a model of another geography', { MODEL_ID: 'eu.anthropic.claude-haiku-5-5' }],
    ['a profile that does not say where it runs', { MODEL_ID: 'arn:aws:bedrock:us-east-1:111122223333:application-inference-profile/abc' }],
    ['a region outside the United States', { AWS_REGION: 'sa-east-1' }],
    ['no prices', { MODEL_PRICES: undefined }],
    ['incomplete prices', { MODEL_PRICES: '1,5,,1' }],
    ['no content filter', { GUARDRAIL_ID: undefined }],
    ['a limit out of range', { TURN_OUTPUT_TOKENS: '100' }],
  ])('refuses %s', (_name, change) => {
    expect(() => loadConfig({ ...aws, ...change })).toThrow();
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

  it('the record of a request has versions, counts and times, and none of its text', async () => {
    const lines: string[] = [];
    const model = new ScriptedModel(call('search_recipes', { text: 'argumento secreto' }), { deltas: ['resposta secreta'], usage: { cacheRead: 7 } });
    const chat = await makeChat(model, { service: () => Response.json({ name: 'resultado secreto' }) }, { write: (line) => void lines.push(line) });
    await chat.send('pedido secreto');
    // The script ran out: an unexpected error, that must not carry its message either.
    await chat.send('outro pedido secreto');
    const log = lines.join('');
    expect(log).toMatch(/"event":"tool.finished","tool":"search_recipes","outcome":"ok"/);
    expect(log).toMatch(/"event":"turn.completed".*"outcome":"complete","model_id":"us.scripted","prompt_version":"[^"]+","catalog_version":"[^"]+","model_calls":2,"tool_calls":1,"input_tokens":200,"output_tokens":40,"reasoning_tokens":0,"cache_read_tokens":7/);
    expect(log).toMatch(/"event":"turn.error","error_type":"Error"/);
    expect(log).not.toMatch(/secret|script of the model|token-of/);
  });
});

describe('record of a request cut by a limit', () => {
  it('names the tool that caused it (ADR-0063 §8)', async () => {
    const lines: string[] = [];
    const again = call('get_family');
    const chat = await makeChat(new ScriptedModel(again, again, again), {}, { write: (line) => void lines.push(line) });
    await chat.send('qual o nome da família?');
    expect(lines.join('')).toMatch(/"event":"turn.limited","limit":"repeatedCall","tool":"get_family"/);
  });
});

describe('configuration', () => {
  const aws = {
    SERVICE_ENV: 'dev',
    TABLE_NAME: 'mfp-dev-agente',
    SHARED_TABLE_NAME: 'mfp-dev-agente-shared',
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
    ['no table for what is sent to the team', { SHARED_TABLE_NAME: undefined }],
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
