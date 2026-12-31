// Unit tests of the E2E test-account use cases (ADR-0066): the handlers of `application/test-accounts.ts` alone, with
// the directory, the toggle, the clock and the account deletion replaced by doubles. The same rules through HTTP are
// in rf-idf-teste-001.test.ts.
import CreateTestAccount from '@mfp/contracts/family/commands/CreateTestAccount.v1.json' with { type: 'json' };
import { TEST_ACCOUNT_EMAIL_DOMAIN, isTestAccountEmail } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { CognitoTestAccountDirectory } from '../src/adapters/outbound/cognito/cognito-test-account-directory.ts';
import { MAX_TEST_ACCOUNTS, TEST_ACCOUNT_MAX_AGE_MS, createTestAccountHandlers } from '../src/application/test-accounts.ts';
import type { NewTestAccount, TestAccountDirectory, TestAccountEntry } from '../src/ports/test-accounts.ts';

const NOW = new Date('2026-12-08T12:00:00.000Z');
const PASSWORD = 'Sorteada-a-cada-execucao-1';

const setup = (options: { enabled?: boolean; failFirstDeleteOf?: string } = {}) => {
  const entries = new Map<string, TestAccountEntry>();
  const created: NewTestAccount[] = [];
  const dataDeleted: string[] = [];
  const accesses: Array<[string, boolean]> = [];
  const clock = { current: new Date(NOW), now: () => new Date(clock.current) };
  let seq = 0;
  let failures = options.failFirstDeleteOf ? 1 : 0;
  const directory: TestAccountDirectory = {
    create: async (account) => {
      created.push(account);
      const entry = { userId: `sub-${created.length}`, email: account.email, createdAt: clock.now() };
      entries.set(entry.email, entry);
      return entry;
    },
    find: async (email) => entries.get(email),
    list: async () => [...entries.values()],
    delete: async (email) => void entries.delete(email),
  };
  const handlers = createTestAccountHandlers({
    directory,
    enabled: async () => options.enabled ?? true,
    clock,
    ids: { next: () => `01ID${String(++seq).padStart(22, '0')}` },
    deleteAccountData: async (userId) => {
      if (failures > 0 && userId === options.failFirstDeleteOf) {
        failures -= 1;
        throw new Error('the adult of the family goes first');
      }
      dataDeleted.push(userId);
      return true;
    },
    setMcpAccess: async (...change) => void accesses.push(change),
  });
  return { handlers, entries, created, dataDeleted, accesses, clock };
};

describe('RF-IDF-TESTE-001: criar conta de teste (casos de uso)', () => {
  it('[RF-IDF-TESTE-001] C01 Conta criada pelo pré-voo: o servidor gera o e-mail no domínio reservado e entrega senha e nome ao diretório', async () => {
    const s = setup();
    const first = await s.handlers.create({ password: PASSWORD, displayName: 'Conta de Teste' });
    const second = await s.handlers.create({ password: PASSWORD, displayName: 'Outra Conta' });
    expect(first.email.endsWith(`@${TEST_ACCOUNT_EMAIL_DOMAIN}`)).toBe(true);
    expect(isTestAccountEmail(first.email)).toBe(true);
    expect(first.email).toBe(first.email.toLowerCase());
    expect(second.email).not.toBe(first.email);
    expect(first.userId).toBe('sub-1');
    expect(s.created).toEqual([
      { email: first.email, password: PASSWORD, displayName: 'Conta de Teste' },
      { email: second.email, password: PASSWORD, displayName: 'Outra Conta' },
    ]);
  });

  it('[RF-IDF-TESTE-001] C02 Conta nasce vazia: a criação só toca o diretório, sem registrar nem apagar nada no serviço', async () => {
    const s = setup();
    const account = await s.handlers.create({ password: PASSWORD, displayName: 'Conta de Teste' });
    // The handlers have no way to write account data: their only door to the service is the deletion, never called here.
    expect(s.dataDeleted).toEqual([]);
    expect([...s.entries.keys()]).toEqual([account.email]);
  });

  it('[RF-IDF-TESTE-001] C05 Senha fraca: o contrato do comando exige senha de 12 a 64 caracteres e não aceita outros campos', () => {
    expect(CreateTestAccount.properties.password).toMatchObject({ type: 'string', minLength: 12, maxLength: 64 });
    expect(CreateTestAccount.required).toContain('password');
    expect(CreateTestAccount.additionalProperties).toBe(false);
  });

  it(`[RF-IDF-TESTE-001] C06 Teto de contas de teste: com ${MAX_TEST_ACCOUNTS} contas vivas a criação é recusada com 429 e nada é criado`, async () => {
    const s = setup();
    for (let i = 0; i < MAX_TEST_ACCOUNTS; i += 1) await s.handlers.create({ password: PASSWORD, displayName: 'Conta' });
    await expect(s.handlers.create({ password: PASSWORD, displayName: 'Conta' })).rejects.toMatchObject({ code: 'test-account-limit', status: 429 });
    expect(s.created).toHaveLength(MAX_TEST_ACCOUNTS);
    // One account gone, one more fits.
    await s.handlers.delete({ email: s.created[0]!.email });
    await expect(s.handlers.create({ password: PASSWORD, displayName: 'Conta' })).resolves.toBeDefined();
  });
});

describe('RF-IDF-TESTE-004: apagar e expurgar contas de teste (casos de uso)', () => {
  it('[RF-IDF-TESTE-004] C01 Teste apaga a conta que criou: apaga os dados da conta no serviço e depois o usuário do diretório', async () => {
    const s = setup();
    const account = await s.handlers.create({ password: PASSWORD, displayName: 'Conta de Teste' });
    const other = await s.handlers.create({ password: PASSWORD, displayName: 'Outra Conta' });
    expect(await s.handlers.delete({ email: account.email })).toEqual({ deleted: true });
    expect(s.dataDeleted).toEqual([account.userId]);
    expect([...s.entries.keys()]).toEqual([other.email]);
  });

  it('[RF-IDF-TESTE-004] C02 Apagar duas vezes: a conta que o Cognito ainda lista, mas já não existe, conta como apagada; outro erro aparece', async () => {
    const email = `e2e-abc1234567@${TEST_ACCOUNT_EMAIL_DOMAIN}`;
    let failure = 'UserNotFoundException';
    const deleted: unknown[] = [];
    const send = async (command: { constructor: { name: string }; input: { Username?: string } }) => {
      if (command.constructor.name === 'ListUsersCommand')
        return { Users: [{ Username: 'u-1', Attributes: [{ Name: 'sub', Value: 'u-1' }, { Name: 'email', Value: email }] }] };
      deleted.push(command.input.Username);
      throw Object.assign(new Error(failure), { name: failure });
    };
    const directory = new CognitoTestAccountDirectory('pool', { send } as never);
    await expect(directory.delete(email)).resolves.toBeUndefined();
    expect(deleted).toEqual(['u-1']);
    failure = 'TooManyRequestsException';
    await expect(directory.delete(email)).rejects.toThrow('TooManyRequestsException');
  });

  it('[RF-IDF-TESTE-004] C04 Expurgo diário: apaga só as contas com mais de 24 h, mesmo com o toggle desligado', async () => {
    const s = setup({ enabled: false });
    const old = { userId: 'sub-old', email: `e2e-old@${TEST_ACCOUNT_EMAIL_DOMAIN}`, createdAt: new Date(NOW.getTime() - TEST_ACCOUNT_MAX_AGE_MS - 1) };
    const recent = { userId: 'sub-new', email: `e2e-new@${TEST_ACCOUNT_EMAIL_DOMAIN}`, createdAt: new Date(NOW.getTime() - TEST_ACCOUNT_MAX_AGE_MS) };
    s.entries.set(old.email, old).set(recent.email, recent);
    expect(await s.handlers.purge()).toEqual({ listed: 1, deleted: 1, failed: 0 });
    expect(s.dataDeleted).toEqual(['sub-old']);
    expect([...s.entries.keys()]).toEqual([recent.email]);
  });

  it('[RF-IDF-TESTE-004] C04 Expurgo diário: a conta que falha na primeira passada é tentada de novo, e a que continua falhando é contada', async () => {
    const s = setup({ failFirstDeleteOf: 'sub-linked' });
    const age = new Date(NOW.getTime() - TEST_ACCOUNT_MAX_AGE_MS - 60_000);
    s.entries.set('a', { userId: 'sub-linked', email: `e2e-a@${TEST_ACCOUNT_EMAIL_DOMAIN}`, createdAt: age });
    s.entries.set('b', { userId: 'sub-adult', email: `e2e-b@${TEST_ACCOUNT_EMAIL_DOMAIN}`, createdAt: age });
    expect(await s.handlers.purge()).toEqual({ listed: 2, deleted: 2, failed: 0 });
    expect(s.dataDeleted).toEqual(['sub-adult', 'sub-linked']);
  });
});

describe('RF-IA-MCP-009: liberar o MCP para uma conta de teste (casos de uso)', () => {
  it('[RF-IA-MCP-009] C01 Liberar uma conta de teste: only the account that was asked, and only while test accounts are on', async () => {
    const s = setup();
    const { email, userId } = await s.handlers.create({ password: PASSWORD, displayName: 'Conta de Teste' });
    expect(await s.handlers.setMcpAccess({ email, granted: true })).toEqual({ granted: true });
    expect(s.accesses).toEqual([[userId, true]]);
    await expect(setup({ enabled: false }).handlers.setMcpAccess({ email, granted: true })).rejects.toMatchObject({ code: 'test-accounts-disabled' });
  });

  it('[RF-IA-MCP-009] C02 Só conta de teste: another e-mail, or an account that is not there, changes nothing', async () => {
    const s = setup();
    for (const email of ['gui@example.com', `gui@${TEST_ACCOUNT_EMAIL_DOMAIN}`]) await expect(s.handlers.setMcpAccess({ email, granted: true })).rejects.toMatchObject({ status: 400 });
    await expect(s.handlers.setMcpAccess({ email: `e2e-0123456789ab@${TEST_ACCOUNT_EMAIL_DOMAIN}`, granted: true })).rejects.toMatchObject({ status: 404 });
    expect(s.accesses).toEqual([]);
  });
});
