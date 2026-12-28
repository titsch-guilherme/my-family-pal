// RF-IDF-TESTE-001 (criar conta de teste por API), RF-IDF-TESTE-003 (recusa no servidor) e RF-IDF-TESTE-004
// (apagar e expurgar contas de teste). ADR-0066; regras RN-IDF-TESTE-001 a 004, 008, 010 e 011.
import { TEST_ACCOUNT_KEY_HEADER, isTestAccountEmail } from '@mfp/contracts';
import { InMemoryIdempotencyStore } from '@mfp/service-kit/local';
import { describe, expect, it } from 'vitest';
import { MemoryIdentityRepository } from '../src/adapters/outbound/memory/memory-identity-repository.ts';
import { MemoryAccountNotices, MemoryCodeRequestCounter, MemoryPasswordAccounts } from '../src/adapters/outbound/memory/memory-password-accounts.ts';
import { MemoryTestAccountDirectory } from '../src/adapters/outbound/memory/memory-test-account-directory.ts';
import { MAX_TEST_ACCOUNTS } from '../src/application/test-accounts.ts';
import { buildApp } from '../src/main/app.ts';
import { loadConfig } from '../src/main/config.ts';
import { createContainer } from '../src/main/container.ts';
import { createLocalContainer } from '../src/main/local.ts';
import { withTestAccountKey } from '../src/main/secrets.ts';
import { START, TERMS, commandUrl, days, testConfig } from './helpers.ts';

const KEY = 'k'.repeat(40);
const PASSWORD = 'Sorteada-a-cada-execucao-1';

const harness = async (options: { enabled?: boolean; configured?: boolean } = {}) => {
  const repo = new MemoryIdentityRepository();
  const clock = { current: new Date(START), now: () => new Date(clock.current) };
  const directory = new MemoryTestAccountDirectory(clock);
  let flag = options.enabled ?? true;
  let seq = 0;
  let keySeq = 0;
  const container = await createLocalContainer(
    { ...testConfig, testAccounts: options.configured === false ? undefined : { key: KEY, directory: 'memory', userPoolId: undefined } },
    { repo, clock, testAccountDirectory: directory, testAccountFlag: async () => flag, ids: { next: () => `01ID${String(++seq).padStart(22, '0')}` } },
  );
  const app = buildApp(container);
  const post = async (name: string, body: object, key: string | null = KEY) => {
    const res = await app.inject({ method: 'POST', url: commandUrl(name), headers: key === null ? {} : { [TEST_ACCOUNT_KEY_HEADER]: key }, payload: body });
    return { status: res.statusCode, body: res.json() as { result: Record<string, unknown>; type?: string } };
  };
  /** A signed-in call of the account, as the app would make after the password sign-in. */
  const as = async (userId: string, email: string, name: string, body: object) => {
    const actor = { userId, memberships: {}, type: 'user', email, name: 'Conta de Teste' };
    const res = await app.inject({
      method: 'POST',
      url: commandUrl(name),
      headers: { 'x-dev-actor': JSON.stringify(actor), 'idempotency-key': `key-${String(++keySeq).padStart(6, '0')}` },
      payload: body,
    });
    expect(res.statusCode, res.body).toBe(200);
    return (res.json() as { result: Record<string, string> }).result;
  };
  const create = async () => {
    const reply = await post('CreateTestAccount', { password: PASSWORD, displayName: 'Conta de Teste' });
    expect(reply.status, JSON.stringify(reply.body)).toBe(200);
    return reply.body.result as { email: string; userId: string };
  };
  return { app, repo, clock, directory, container, post, as, create, setFlag: (value: boolean) => (flag = value) };
};

describe('RF-IDF-TESTE-001: criar conta de teste por API', () => {
  it('cria a conta com e-mail gerado pelo servidor no domínio reservado e devolve e-mail e userId', async () => {
    const h = await harness();
    const account = await h.create();
    expect(isTestAccountEmail(account.email)).toBe(true);
    expect(h.directory.accounts.get(account.email)?.userId).toBe(account.userId);
    // Conta vazia: nada foi registrado no serviço; o cadastro acontece no app, pelo fluxo real.
    expect(await h.repo.getUser(account.userId)).toBeUndefined();
    const other = await h.create();
    expect(other.email).not.toBe(account.email);
  });

  it('recusa sem a chave de teste ou com a chave errada, com 401 e sem dizer o motivo (RN-IDF-TESTE-003)', async () => {
    const h = await harness();
    for (const key of [null, '', 'x'.repeat(40), KEY.slice(1)]) {
      const reply = await h.post('CreateTestAccount', { password: PASSWORD, displayName: 'Conta' }, key);
      expect(reply.status).toBe(401);
      expect(reply.body.type).toMatch(/unauthenticated$/);
    }
    // Sem a chave, nem o formato do corpo é revelado.
    expect((await h.post('CreateTestAccount', { nada: true }, null)).status).toBe(401);
    expect(h.directory.accounts.size).toBe(0);
  });

  it('valida senha (12 a 64) e nome (1 a 60) e recusa e-mail escolhido por quem chama (RN-IDF-TESTE-002)', async () => {
    const h = await harness();
    expect((await h.post('CreateTestAccount', { password: 'curta', displayName: 'Conta' })).status).toBe(400);
    expect((await h.post('CreateTestAccount', { password: PASSWORD, displayName: '' })).status).toBe(400);
    expect((await h.post('CreateTestAccount', { password: PASSWORD, displayName: 'Conta', email: 'eu@example.com' })).status).toBe(400);
  });

  it(`responde 429 acima de ${MAX_TEST_ACCOUNTS} contas vivas (RN-IDF-TESTE-008)`, async () => {
    const h = await harness();
    for (let i = 0; i < MAX_TEST_ACCOUNTS; i += 1) await h.create();
    const reply = await h.post('CreateTestAccount', { password: PASSWORD, displayName: 'Conta' });
    expect(reply.status).toBe(429);
    expect(reply.body.type).toMatch(/test-account-limit$/);
  });
});

describe('RF-IDF-TESTE-002: a conta de teste é uma conta como as outras', () => {
  it('[RF-IDF-TESTE-002] C03 Sessão igual à de qualquer conta: a conta de teste usa os mesmos comandos, com a família e o papel de qualquer conta', async () => {
    const h = await harness();
    const account = await h.create();
    await h.as(account.userId, account.email, 'RegisterUserAccount', { termsVersion: TERMS });
    const created = await h.as(account.userId, account.email, 'CreateFamily', { name: 'Família de Teste' });
    const family = h.repo.families.get(created.familyId as string);
    expect(family?.name).toBe('Família de Teste');
    // Who creates the family is its administrator, test account or not.
    expect(family?.members.map((member) => ({ id: member.memberId, role: member.role, userId: member.userId }))).toEqual([{ id: created.memberId, role: 'admin', userId: account.userId }]);
    expect((await h.repo.getUser(account.userId))?.email).toBe(account.email);
  });
});

describe('RF-IDF-TESTE-003: a recusa vale no servidor', () => {
  it('com o toggle desligado, criar e apagar respondem 403 mesmo com a chave certa (RN-IDF-TESTE-004)', async () => {
    const h = await harness({ enabled: false });
    const created = await h.post('CreateTestAccount', { password: PASSWORD, displayName: 'Conta' });
    expect(created.status).toBe(403);
    expect(created.body.type).toMatch(/test-accounts-disabled$/);
    expect((await h.post('DeleteTestAccount', { email: 'e2e-0123456789abcdef@e2e.my-family-pal.test' })).status).toBe(403);
    expect(h.directory.accounts.size).toBe(0);
  });

  it('onde a capacidade não foi configurada, as rotas não existem', async () => {
    const h = await harness({ configured: false });
    expect(h.container.testAccounts).toBeUndefined();
    // Sem a rota de teste, o caminho cai na regra comum dos commands: desconhecido.
    expect((await h.post('CreateTestAccount', { password: PASSWORD, displayName: 'Conta' })).status).toBe(404);
    expect((await h.post('DeleteTestAccount', { email: 'e2e-0123456789abcdef@e2e.my-family-pal.test' })).status).toBe(404);
  });

  it('prod recusa subir com a capacidade ligada, e a configuração exige chave longa e o pool', () => {
    const base = { STORE: 'dynamodb', TABLE_NAME: 't', TOKEN_CIPHER: 'kms', INVITE_TOKEN_KMS_KEY_ID: 'k', TEST_ACCOUNT_KEY_SECRET_ID: 'arn:secret', USER_POOL_ID: 'pool', PASSWORD_APP_CLIENT_ID: 'client', SIGN_UP_KEY_SECRET_ID: 'arn:signing', MAIL_FROM: 'My Family Pal <no-reply@example.com>' };
    expect(() => loadConfig({ ...base, SERVICE_ENV: 'prod', TEST_ACCOUNTS: 'enabled' })).toThrow(/refused in prod/);
    expect(loadConfig({ ...base, SERVICE_ENV: 'prod' }).testAccounts).toBeUndefined();
    expect(loadConfig({ ...base, SERVICE_ENV: 'dev' }).testAccounts).toBeUndefined();
    expect(loadConfig({ ...base, SERVICE_ENV: 'dev', TEST_ACCOUNTS: 'enabled' }).testAccounts).toEqual({ key: '', keySecretId: 'arn:secret', directory: 'cognito', userPoolId: 'pool' });
    // Na AWS a chave nunca vem em variável da função: só o id do segredo.
    expect(() => loadConfig({ ...base, SERVICE_ENV: 'dev', TEST_ACCOUNTS: 'enabled', TEST_ACCOUNT_KEY: KEY })).toThrow(/only allowed in local/);
    expect(() => loadConfig({ ...base, SERVICE_ENV: 'dev', TEST_ACCOUNTS: 'enabled', TEST_ACCOUNT_KEY_SECRET_ID: undefined })).toThrow(/TEST_ACCOUNT_KEY_SECRET_ID/);
    expect(() => loadConfig({ SERVICE_ENV: 'test', TEST_ACCOUNTS: 'enabled', TEST_ACCOUNT_KEY: 'curta' })).toThrow(/TEST_ACCOUNT_KEY/);
    expect(() => loadConfig({ ...base, SERVICE_ENV: 'dev', TEST_ACCOUNTS: 'enabled', USER_POOL_ID: undefined })).toThrow(/USER_POOL_ID/);
    expect(() => loadConfig({ ...base, SERVICE_ENV: 'dev', TEST_ACCOUNTS: 'sim' })).toThrow(/Invalid TEST_ACCOUNTS/);
  });

  it('na partida da Lambda a chave é lida do Secrets Manager, e sem a chave lida a rota não sobe', async () => {
    const config = loadConfig({ STORE: 'dynamodb', TABLE_NAME: 't', TOKEN_CIPHER: 'kms', INVITE_TOKEN_KMS_KEY_ID: 'k', SERVICE_ENV: 'dev', TEST_ACCOUNTS: 'enabled', TEST_ACCOUNT_KEY_SECRET_ID: 'arn:secret', USER_POOL_ID: 'pool', PASSWORD_APP_CLIENT_ID: 'client', SIGN_UP_KEY_SECRET_ID: 'arn:signing', MAIL_FROM: 'My Family Pal <no-reply@example.com>' });
    const asked: string[] = [];
    const loaded = await withTestAccountKey(config, async (id) => (asked.push(id), KEY));
    expect(asked).toEqual(['arn:secret']);
    expect(loaded.testAccounts?.key).toBe(KEY);
    await expect(withTestAccountKey(config, async () => 'curta')).rejects.toThrow(/at least 32/);
    // Local e teste não leem segredo nenhum.
    expect(await withTestAccountKey(testConfig, async () => { throw new Error('não deve ler'); })).toBe(testConfig);
    const container = await createLocalContainer({ ...testConfig, testAccounts: { key: '', keySecretId: 'arn:secret', directory: 'memory', userPoolId: undefined } }, { repo: new MemoryIdentityRepository(), sealer: { seal: async (token) => token, open: async (sealed) => sealed } });
    expect(() => buildApp(container)).toThrow(/not loaded/);
  });

  it('mesmo com a configuração forçada, o container de prod não monta a capacidade', async () => {
    // A composição da AWS (a da Lambda), com as peças de fora injetadas só para ela montar sem DynamoDB nem KMS.
    const aws = {
      repo: new MemoryIdentityRepository(),
      idempotencyStore: new InMemoryIdempotencyStore(),
      sealer: { seal: async (token: string) => token, open: async (sealed: string) => sealed },
      passwordAccounts: new MemoryPasswordAccounts(),
      codeRequestCounter: new MemoryCodeRequestCounter(),
      accountNotices: new MemoryAccountNotices(),
    };
    const container = await createContainer({ ...testConfig, env: 'prod', testAccounts: { key: KEY, directory: 'memory', userPoolId: undefined } }, aws);
    expect(container.testAccounts).toBeUndefined();
    // Fora de prod, a mesma composição recusa o diretório em memória: ele só existe em main/local.ts (ADR-0067).
    await expect(createContainer({ ...testConfig, env: 'dev', testAccounts: { key: KEY, directory: 'memory', userPoolId: undefined } }, aws)).rejects.toThrow(/main\/local\.ts/);
  });
});

describe('RF-IDF-TESTE-004: apagar e expurgar contas de teste', () => {
  it('apaga a conta, sai da família pela regra da exclusão de conta sem reautenticação, e é idempotente', async () => {
    const h = await harness();
    const account = await h.create();
    await h.as(account.userId, account.email, 'RegisterUserAccount', { termsVersion: TERMS });
    const familyId = (await h.as(account.userId, account.email, "CreateFamily", { name: "Família de Teste" })).familyId as string;
    expect(h.repo.families.has(familyId)).toBe(true);

    const reply = await h.post('DeleteTestAccount', { email: account.email });
    expect(reply.status, JSON.stringify(reply.body)).toBe(200);
    expect(reply.body.result).toEqual({ deleted: true });
    expect(await h.repo.getUser(account.userId)).toBeUndefined();
    expect(h.repo.families.has(familyId)).toBe(false);
    expect(h.directory.accounts.has(account.email)).toBe(false);
    const types = h.repo.outbox.map((event) => event.type);
    expect(types).toContain('mfp.family.UserAccountDeleted.v1');
    expect(types).toContain('mfp.family.FamilyDeleted.v1');

    expect((await h.post('DeleteTestAccount', { email: account.email })).body.result).toEqual({ deleted: false });
  });

  it('apaga a conta que nunca se registrou no serviço', async () => {
    const h = await harness();
    const account = await h.create();
    expect((await h.post('DeleteTestAccount', { email: account.email })).body.result).toEqual({ deleted: true });
    expect(h.directory.accounts.size).toBe(0);
  });

  it('só aceita e-mail do domínio de teste e exige a chave (RN-IDF-TESTE-010)', async () => {
    const h = await harness();
    expect((await h.post('DeleteTestAccount', { email: 'guilherme@example.test' })).status).toBe(400);
    expect((await h.post('DeleteTestAccount', { email: 'e2e-0123456789abcdef@e2e.my-family-pal.test' }, null)).status).toBe(401);
  });

  it('o expurgo apaga só as contas com mais de 24 h, com os dados delas (RN-IDF-TESTE-011)', async () => {
    const h = await harness();
    const old = await h.create();
    await h.as(old.userId, old.email, 'RegisterUserAccount', { termsVersion: TERMS });
    h.clock.current = new Date(START.getTime() + days(1) + 60_000);
    const recent = await h.create();
    // O expurgo roda mesmo com o toggle desligado: só limpa.
    h.setFlag(false);
    expect(await h.container.testAccounts?.purge()).toEqual({ listed: 1, deleted: 1, failed: 0 });
    expect(h.directory.accounts.has(old.email)).toBe(false);
    expect(await h.repo.getUser(old.userId)).toBeUndefined();
    expect(h.directory.accounts.has(recent.email)).toBe(true);
  });
});

describe('RF-IA-MCP-009: liberar o MCP para uma conta de teste por API', () => {
  const withFamily = async () => {
    const h = await harness();
    const account = await h.create();
    await h.as(account.userId, account.email, 'RegisterUserAccount', { termsVersion: TERMS });
    const { familyId } = await h.as(account.userId, account.email, 'CreateFamily', { name: 'Família de Teste' });
    const set = (granted: boolean) => h.post('SetTestAccountMcpAccess', { email: account.email, granted });
    return { ...h, account, familyId, set, user: () => h.repo.getUser(account.userId) };
  };

  it('[RF-IA-MCP-009] C01 Liberar uma conta de teste: the record says it was the test, and the notice is still to accept', async () => {
    const h = await withFamily();
    expect(await h.set(true)).toMatchObject({ status: 200, body: { result: { granted: true } } });
    const granted = await h.user();
    expect(granted).toMatchObject({ mcpAccess: { grantedBy: 'Teste E2E', clients: [] }, mcpAccessHistory: [{ change: 'granted', by: 'Teste E2E', reason: { category: 'other', text: 'Teste E2E' }, channel: 'api' }] });
    expect(granted?.mcpNotice).toBeUndefined();
    // Asking again is the same access.
    expect((await h.set(true)).status).toBe(200);
    expect((await h.user())?.mcpAccess?.grantId).toBe(granted?.mcpAccess?.grantId);
    expect((await h.set(false)).status).toBe(200);
    expect((await h.set(false)).status).toBe(200);
    expect(await h.user()).toMatchObject({ mcpAccessHistory: [{ change: 'granted' }, { change: 'revoked', by: 'Teste E2E' }] });
    expect((await h.user())?.mcpAccess).toBeUndefined();
  });

  it('[RF-IA-MCP-009] C01 Liberar uma conta de teste: without a family there is no access, as for a member', async () => {
    const h = await harness();
    const account = await h.create();
    await h.as(account.userId, account.email, 'RegisterUserAccount', { termsVersion: TERMS });
    expect((await h.post('SetTestAccountMcpAccess', { email: account.email, granted: true })).status).toBe(404);
  });

  it('[RF-IA-MCP-009] C02 Só conta de teste: needs the key and the reserved domain', async () => {
    const h = await withFamily();
    expect((await h.post('SetTestAccountMcpAccess', { email: h.account.email, granted: true }, null)).status).toBe(401);
    expect((await h.post('SetTestAccountMcpAccess', { email: 'gui@example.com', granted: true })).status).toBeGreaterThanOrEqual(400);
    expect((await h.user())?.mcpAccess).toBeUndefined();
  });

  it('[RF-IA-MCP-009] C04 Prod não tem a entrada de teste: without the test accounts, there is no such route', async () => {
    const h = await harness({ configured: false });
    expect((await h.post('SetTestAccountMcpAccess', { email: 'e2e-0123456789ab@e2e.my-family-pal.test', granted: true })).status).toBe(404);
  });
});
