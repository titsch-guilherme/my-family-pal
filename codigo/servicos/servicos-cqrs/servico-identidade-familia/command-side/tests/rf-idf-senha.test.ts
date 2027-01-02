// RF-IDF-SENHA-001 (criar conta), -004 (esqueci a senha), -005 (regras de senha), -007 (trocar a senha) e -009
// (toggle no servidor): CMD-SignUpWithPassword, CMD-ResendSignUpCode, CMD-RequestPasswordCode, CMD-ConfirmPasswordReset
// e CMD-ChangePassword (ADR-0071).
import { createHmac } from 'node:crypto';
import { SIGN_UP_ISSUED_AT, SIGN_UP_SIGNATURE, codeRequestSignaturePayload, signUpSignaturePayload } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { CognitoPasswordAccounts, SIGN_OUT_SETTLE_MS, mapCognitoError } from '../src/adapters/outbound/cognito/cognito-password-accounts.ts';
import { SesAccountNotices } from '../src/adapters/outbound/ses/ses-account-notices.ts';
import { accountExistsEmail } from '../src/domain/account-exists-email.ts';
import { MemoryAccountNotices, MemoryCodeRequestCounter, MemoryPasswordAccounts } from '../src/adapters/outbound/memory/memory-password-accounts.ts';
import { MAX_CODE_REQUESTS_PER_HOUR, UNCONFIRMED_TTL_MS } from '../src/application/password-sign-in.ts';
import { passwordProblem } from '../src/domain/password-policy.ts';
import { buildApp } from '../src/main/app.ts';
import { loadConfig } from '../src/main/config.ts';
import { createLocalContainer } from '../src/main/local.ts';
import { withSigningKey } from '../src/main/secrets.ts';
import { START, commandUrl, testConfig } from './helpers.ts';

const KEY = testConfig.passwordSignIn.signingKey;
const GOOD = 'cavalo bateria grampo';

const harness = async (options: { enabled?: boolean } = {}) => {
  const accounts = new MemoryPasswordAccounts();
  const counter = new MemoryCodeRequestCounter();
  const notices = new MemoryAccountNotices();
  let flag = options.enabled ?? true;
  const clock = { current: new Date(START), now: () => new Date(clock.current) };
  const container = await createLocalContainer(testConfig, { passwordAccounts: accounts, codeRequestCounter: counter, accountNotices: notices, passwordSignInFlag: async () => flag, clock });
  const app = buildApp(container);
  const post = async (name: string, body: object, headers: Record<string, string> = {}) => {
    const res = await app.inject({ method: 'POST', url: commandUrl(name), headers, payload: body });
    return { status: res.statusCode, body: res.json() as { result?: Record<string, unknown>; code?: string; type?: string } , cache: res.headers['cache-control'] };
  };
  const signedIn = (email: string, token: string) => {
    accounts.sessions.set(token, email);
    return {
      authorization: `Bearer ${token}`,
      'x-dev-actor': JSON.stringify({ userId: 'u-ana', memberships: {}, type: 'user', email, name: 'Ana' }),
    };
  };
  return { app, container, accounts, counter, notices, clock, post, signedIn, setFlag: (value: boolean) => (flag = value) };
};

const codeOf = (body: { code?: string; type?: string }) => body.code ?? body.type ?? '';

describe('RF-IDF-SENHA-001: criar conta com e-mail e senha', () => {
  it('(RF-IDF-SENHA-001) C02 cria a conta no pool com o e-mail normalizado, nome, idioma e a assinatura do serviço', async () => {
    const h = await harness();
    const reply = await h.post('SignUpWithPassword', { email: 'Ana@Example.com', password: GOOD, displayName: 'Ana Lima', locale: 'pt-BR' });
    expect(reply.status, JSON.stringify(reply.body)).toBe(200);
    expect(reply.body.result).toEqual({ codeSent: true });
    expect(reply.cache).toBe('no-store');
    const [signUp] = h.accounts.signUps;
    expect(signUp).toMatchObject({ email: 'ana@example.com', password: GOOD, displayName: 'Ana Lima', locale: 'pt-BR' });
    // The pre sign-up trigger verifies exactly this HMAC (query-side/src/main/sign-up-signature.ts).
    const issuedAt = signUp?.clientMetadata[SIGN_UP_ISSUED_AT] as string;
    expect(issuedAt).toBe(String(START.getTime()));
    expect(signUp?.clientMetadata[SIGN_UP_SIGNATURE]).toBe(createHmac('sha256', KEY).update(signUpSignaturePayload('ana@example.com', issuedAt)).digest('base64url'));
  });

  it('(RF-IDF-SENHA-001) C04 e-mail que já tem conta recebe a mesma resposta, e o dono recebe o aviso', async () => {
    const h = await harness();
    const body = { email: 'ana@example.com', password: GOOD, displayName: 'Ana', locale: 'en-US' };
    expect((await h.post('SignUpWithPassword', body)).body.result).toEqual({ codeSent: true });
    expect(h.notices.sent).toHaveLength(0);
    const again = await h.post('SignUpWithPassword', { ...body, locale: 'pt-BR' });
    expect(again.status).toBe(200);
    expect(again.body.result).toEqual({ codeSent: true });
    // In the language of whoever asked (RN-IDF-SENHA-003, -006).
    expect(h.notices.sent).toEqual([{ email: 'ana@example.com', locale: 'pt-BR' }]);
  });

  it('(RF-IDF-SENHA-001) C04 o aviso que falha não muda a resposta, e não sai para cadastro pendente', async () => {
    const h = await harness();
    const body = { email: 'ana@example.com', password: GOOD, displayName: 'Ana', locale: 'en-US' };
    await h.post('SignUpWithPassword', body);
    h.notices.accountExists = async () => {
      throw Object.assign(new Error('x'), { name: 'MessageRejected' });
    };
    expect((await h.post('SignUpWithPassword', body)).body.result).toEqual({ codeSent: true });
    const pending = await harness();
    pending.accounts.signUp = async () => 'pending';
    expect((await pending.post('SignUpWithPassword', body)).body.result).toEqual({ codeSent: true });
    expect(pending.notices.sent).toHaveLength(0);
  });

  it('(RF-IDF-SENHA-001) C04 o texto do aviso é o aprovado (DEC-352) e sai pelo SES do ambiente', async () => {
    const pt = accountExistsEmail('pt-BR');
    expect(pt.subject).toBe('Você já tem uma conta no My Family Pal');
    expect(pt.text).toContain('Se não foi você, ignore este e-mail: nada mudou na sua conta.');
    expect(pt.html).toContain('&quot;Esqueci minha senha&quot;');
    expect(accountExistsEmail('en-US').subject).toBe('You already have a My Family Pal account');
    expect(accountExistsEmail('fr-FR').subject).toBe('You already have a My Family Pal account');
    const sent: { input: Record<string, unknown> }[] = [];
    await new SesAccountNotices('My Family Pal <no-reply@my-family-pal.com>', { send: async (c) => void sent.push(c as never) }).accountExists('ana@example.com', 'pt-BR');
    expect(sent[0]?.input).toMatchObject({
      FromEmailAddress: 'My Family Pal <no-reply@my-family-pal.com>',
      Destination: { ToAddresses: ['ana@example.com'] },
      Content: { Simple: { Subject: { Data: 'Você já tem uma conta no My Family Pal' } } },
    });
  });

  it('(RF-IDF-SENHA-001) C10 recusa o domínio reservado das contas de teste', async () => {
    const h = await harness();
    const reply = await h.post('SignUpWithPassword', { email: 'e2e-0123456789abcdef@e2e.my-family-pal.test', password: GOOD, displayName: 'X', locale: 'en-US' });
    expect(reply.status).toBe(400);
    expect(h.accounts.signUps).toHaveLength(0);
  });

  it('(RF-IDF-SENHA-006) C05 limita a 5 pedidos de código por e-mail por hora, contando por hash do e-mail', async () => {
    const h = await harness();
    const body = { email: 'ana@example.com', password: GOOD, displayName: 'Ana', locale: 'en-US' };
    for (let i = 0; i < MAX_CODE_REQUESTS_PER_HOUR; i += 1) expect((await h.post('SignUpWithPassword', body)).status).toBe(200);
    const refused = await h.post('SignUpWithPassword', body);
    expect(refused.status).toBe(429);
    expect(codeOf(refused.body)).toContain('too-many-attempts');
    expect([...h.counter.hits.keys()].join(' ')).not.toContain('ana@example.com');
    // Another e-mail is counted apart, and an hour after the last request the e-mail can ask again.
    expect((await h.post('SignUpWithPassword', { ...body, email: 'rui@example.com' })).status).toBe(200);
    h.clock.current = new Date(START.getTime() + 2 * 60 * 60 * 1000);
    expect((await h.post('SignUpWithPassword', body)).status).toBe(200);
  });

  it('(RF-IDF-SENHA-006) C05 a hora é deslizante: 5 pedidos no fim de uma hora não liberam mais 5 no começo da seguinte', async () => {
    const h = await harness();
    const hour = 60 * 60 * 1000;
    const top = Math.ceil(START.getTime() / hour) * hour;
    h.clock.current = new Date(top - 60_000);
    const body = { email: 'ana@example.com' };
    for (let i = 0; i < MAX_CODE_REQUESTS_PER_HOUR; i += 1) expect((await h.post('RequestPasswordCode', body)).status).toBe(200);
    h.clock.current = new Date(top + 60_000);
    expect((await h.post('RequestPasswordCode', body)).status).toBe(429);
    // Late in the next hour the previous one barely counts.
    h.clock.current = new Date(top + 55 * 60_000);
    expect((await h.post('RequestPasswordCode', body)).status).toBe(200);
  });
});

describe('RF-IDF-SENHA-002 e -004: reenviar o código e esqueci a senha passam pelo serviço (DEC-353)', () => {
  it('(RF-IDF-SENHA-004) C01 C02 pede o código assinado, com a mesma resposta exista ou não a conta', async () => {
    const h = await harness();
    for (const [name, kind] of [['RequestPasswordCode', 'reset'], ['ResendSignUpCode', 'resend']] as const) {
      const reply = await h.post(name, { email: 'Ana@Example.com' });
      expect(reply.status, JSON.stringify(reply.body)).toBe(200);
      expect(reply.body.result).toEqual({ codeSent: true });
      expect(reply.cache).toBe('no-store');
      const request = h.accounts.codeRequests.at(-1);
      expect(request).toMatchObject({ kind, email: 'ana@example.com' });
      // The custom message trigger verifies exactly this HMAC (query-side/src/main/password-sign-in.ts).
      const issuedAt = request?.clientMetadata[SIGN_UP_ISSUED_AT] as string;
      expect(request?.clientMetadata[SIGN_UP_SIGNATURE]).toBe(
        createHmac('sha256', KEY).update(codeRequestSignaturePayload(kind, 'ana@example.com', issuedAt)).digest('base64url'),
      );
    }
  });

  it('(RF-IDF-SENHA-006) C05 criar conta, reenviar e esqueci a senha somam no mesmo limite por e-mail', async () => {
    const h = await harness();
    expect((await h.post('SignUpWithPassword', { email: 'ana@example.com', password: GOOD, displayName: 'Ana', locale: 'en-US' })).status).toBe(200);
    for (let i = 1; i < MAX_CODE_REQUESTS_PER_HOUR; i += 1) {
      expect((await h.post(i % 2 ? 'ResendSignUpCode' : 'RequestPasswordCode', { email: 'ana@example.com' })).status).toBe(200);
    }
    for (const name of ['ResendSignUpCode', 'RequestPasswordCode']) {
      const refused = await h.post(name, { email: 'ana@example.com' });
      expect(refused.status).toBe(429);
      expect(codeOf(refused.body)).toContain('too-many-attempts');
    }
    expect(h.accounts.codeRequests).toHaveLength(MAX_CODE_REQUESTS_PER_HOUR - 1);
  });

  it('(RF-IDF-SENHA-001) C10 o domínio reservado das contas de teste é recusado como no cadastro, sem pedir código', async () => {
    const h = await harness();
    for (const name of ['RequestPasswordCode', 'ResendSignUpCode']) {
      const reply = await h.post(name, { email: 'e2e-0123456789abcdef@e2e.my-family-pal.test' });
      expect(reply.status).toBe(400);
      expect(JSON.stringify(reply.body)).toContain('reserved-domain');
    }
    expect(h.accounts.codeRequests).toHaveLength(0);
  });

  it('o adaptador do pool chama ResendConfirmationCode e ForgotPassword com a assinatura e responde igual com ou sem conta', async () => {
    const named = (name: string) => Object.assign(new Error(''), { name });
    const sent: [string, Record<string, unknown>][] = [];
    let failWith: Error | undefined;
    const client = {
      send: async (command: { constructor: { name: string }; input: Record<string, unknown> }) => {
        sent.push([command.constructor.name, command.input]);
        if (failWith) throw failWith;
        return {};
      },
    };
    const pool = new CognitoPasswordAccounts('pool', 'client', client as never);
    await pool.resendSignUpCode('ana@example.com', { a: 'b' });
    await pool.requestPasswordCode('ana@example.com', { a: 'b' });
    expect(sent).toEqual([
      ['ResendConfirmationCodeCommand', { ClientId: 'client', Username: 'ana@example.com', ClientMetadata: { a: 'b' } }],
      ['ForgotPasswordCommand', { ClientId: 'client', Username: 'ana@example.com', ClientMetadata: { a: 'b' } }],
    ]);
    for (const name of ['UserNotFoundException', 'InvalidParameterException', 'NotAuthorizedException']) {
      failWith = named(name);
      await expect(pool.requestPasswordCode('rui@example.com', {})).resolves.toBeUndefined();
      await expect(pool.resendSignUpCode('rui@example.com', {})).resolves.toBeUndefined();
    }
    // Only an existing account gets these from Cognito: same answer, logged without the e-mail.
    const logged: Readonly<Record<string, string>>[] = [];
    const quiet = new CognitoPasswordAccounts('pool', 'client', client as never, () => new Date(), (entry) => logged.push(entry));
    for (const name of ['LimitExceededException', 'CodeDeliveryFailureException']) {
      failWith = named(name);
      await expect(quiet.requestPasswordCode('ana@example.com', {})).resolves.toBeUndefined();
      await expect(quiet.resendSignUpCode('ana@example.com', {})).resolves.toBeUndefined();
    }
    expect(logged.map((entry) => entry.reason)).toEqual(['LimitExceededException', 'LimitExceededException', 'CodeDeliveryFailureException', 'CodeDeliveryFailureException']);
    expect(JSON.stringify(logged)).not.toContain('ana@example.com');
    failWith = named('TooManyRequestsException');
    await expect(pool.requestPasswordCode('ana@example.com', {})).rejects.toBeTruthy();
  });
});

describe('RF-IDF-SENHA-005: regras de senha', () => {
  it('(RF-IDF-SENHA-005) C01 C02 C03 C04 tamanho, sem composição, igual ao e-mail e senha comum', () => {
    expect(passwordProblem('curta1234', 'ana@example.com')).toBe('password-length');
    expect(passwordProblem('x'.repeat(65), 'ana@example.com')).toBe('password-length');
    // Emoji counts as one character.
    expect(passwordProblem('🙂🙂🙂🙂🙂abcd', 'ana@example.com')).toBe('password-length');
    expect(passwordProblem('todas minusculas e espacos', 'ana@example.com')).toBeUndefined();
    expect(passwordProblem('Ana@Example.com', 'ana@example.com')).toBe('password-equals-email');
    expect(passwordProblem('anapaulalima', 'anapaulalima@example.com')).toBe('password-equals-email');
    expect(passwordProblem('1234567890', 'ana@example.com')).toBe('password-common');
    expect(passwordProblem('Senha12345', 'ana@example.com')).toBe('password-common');
    expect(passwordProblem('aaaaaaaaaa', 'ana@example.com')).toBe('password-common');
    expect(passwordProblem('asdfghjkl', 'ana@example.com')).toBe('password-length');
    expect(passwordProblem('3456789012', 'ana@example.com')).toBe('password-common');
  });

  it('(RF-IDF-SENHA-005) C06 o servidor confere as mesmas regras nos três comandos', async () => {
    const h = await harness();
    const signUp = await h.post('SignUpWithPassword', { email: 'ana@example.com', password: 'qwertyuiop', displayName: 'Ana', locale: 'en-US' });
    expect(signUp.status).toBe(400);
    expect(JSON.stringify(signUp.body)).toContain('password-common');
    const reset = await h.post('ConfirmPasswordReset', { email: 'ana@example.com', code: '123456', password: 'ana@example.com' });
    expect(reset.status).toBe(400);
    expect(JSON.stringify(reset.body)).toContain('password-equals-email');
    const change = await h.post('ChangePassword', { currentPassword: GOOD, newPassword: '1234567890' }, h.signedIn('ana@example.com', 'token-ana'));
    expect(change.status).toBe(400);
    expect(JSON.stringify(change.body)).toContain('password-common');
    expect(h.accounts.signUps).toHaveLength(0);
  });
});

describe('RF-IDF-SENHA-004: esqueci minha senha', () => {
  it('(RF-IDF-SENHA-004) C03 define a nova senha com o código e encerra as sessões abertas', async () => {
    const h = await harness();
    await h.post('SignUpWithPassword', { email: 'ana@example.com', password: GOOD, displayName: 'Ana', locale: 'en-US' });
    const entry = h.accounts.accounts.get('ana@example.com');
    if (!entry) throw new Error('no account');
    entry.resetCode = '482913';
    const reply = await h.post('ConfirmPasswordReset', { email: 'Ana@example.com', code: '482913', password: 'outra frase bem longa' });
    expect(reply.status, JSON.stringify(reply.body)).toBe(200);
    expect(reply.body.result).toEqual({ passwordReset: true });
    expect(entry.password).toBe('outra frase bem longa');
    expect(entry.signedOut).toBe(1);
  });

  it('(RF-IDF-SENHA-004) C04 código errado, e e-mail sem conta responde igual', async () => {
    const h = await harness();
    const wrong = await h.post('ConfirmPasswordReset', { email: 'ninguem@example.com', code: '000000', password: GOOD });
    expect(wrong.status).toBe(400);
    expect(JSON.stringify(wrong.body)).toContain('code-mismatch');
    // The contract only takes 6 digits.
    expect((await h.post('ConfirmPasswordReset', { email: 'ana@example.com', code: '12ab56', password: GOOD })).status).toBe(400);
  });
});

describe('RF-IDF-SENHA-007: trocar a senha no perfil', () => {
  it('(RF-IDF-SENHA-007) C03 troca com a senha atual e encerra as outras sessões', async () => {
    const h = await harness();
    await h.post('SignUpWithPassword', { email: 'ana@example.com', password: GOOD, displayName: 'Ana', locale: 'en-US' });
    const reply = await h.post('ChangePassword', { currentPassword: GOOD, newPassword: 'nova frase bem comprida' }, h.signedIn('ana@example.com', 'token-ana'));
    expect(reply.status, JSON.stringify(reply.body)).toBe(200);
    expect(reply.body.result).toEqual({ passwordChanged: true });
    const entry = h.accounts.accounts.get('ana@example.com');
    expect(entry?.password).toBe('nova frase bem comprida');
    expect(entry?.signedOut).toBe(1);
  });

  it('(RF-IDF-SENHA-007) C04 senha atual errada', async () => {
    const h = await harness();
    await h.post('SignUpWithPassword', { email: 'ana@example.com', password: GOOD, displayName: 'Ana', locale: 'en-US' });
    const reply = await h.post('ChangePassword', { currentPassword: 'não é essa senha', newPassword: 'nova frase bem comprida' }, h.signedIn('ana@example.com', 'token-ana'));
    expect(reply.status).toBe(400);
    expect(JSON.stringify(reply.body)).toContain('current-password-incorrect');
  });

  it('exige login e o access token da sessão', async () => {
    const h = await harness();
    const { authorization: _authorization, ...actorOnly } = h.signedIn('ana@example.com', 'token-ana');
    expect((await h.post('ChangePassword', { currentPassword: GOOD, newPassword: 'nova frase bem comprida' }, actorOnly)).status).toBe(401);
    expect((await h.post('ChangePassword', { currentPassword: GOOD, newPassword: 'nova frase bem comprida' }, { authorization: 'Bearer x' })).status).toBe(401);
  });
});

describe('RF-IDF-SENHA-009: toggle no servidor', () => {
  it('(RF-IDF-SENHA-009) C02 com o toggle desligado os comandos recusam, sem chamar o pool', async () => {
    const h = await harness({ enabled: false });
    const replies = [
      await h.post('ResendSignUpCode', { email: 'ana@example.com' }),
      await h.post('RequestPasswordCode', { email: 'ana@example.com' }),
      await h.post('SignUpWithPassword', { email: 'ana@example.com', password: GOOD, displayName: 'Ana', locale: 'en-US' }),
      await h.post('ConfirmPasswordReset', { email: 'ana@example.com', code: '123456', password: GOOD }),
      await h.post('ChangePassword', { currentPassword: GOOD, newPassword: 'nova frase bem comprida' }, h.signedIn('ana@example.com', 't')),
    ];
    for (const reply of replies) {
      expect(reply.status).toBe(403);
      expect(JSON.stringify(reply.body)).toContain('password-sign-in-disabled');
    }
    expect(h.accounts.signUps).toHaveLength(0);
    expect(h.accounts.codeRequests).toHaveLength(0);
  });
});

describe('configuração e adaptador do pool (ADR-0071)', () => {
  it('fora de local/test exige o pool, o client e o id do segredo de assinatura, e lê a chave na partida', async () => {
    const base = { STORE: 'dynamodb', TABLE_NAME: 't', TOKEN_CIPHER: 'kms', INVITE_TOKEN_KMS_KEY_ID: 'k', SERVICE_ENV: 'prod' };
    expect(() => loadConfig(base)).toThrow(/SIGN_UP_KEY_SECRET_ID/);
    const pool = { USER_POOL_ID: 'pool', PASSWORD_APP_CLIENT_ID: 'client', SIGN_UP_KEY_SECRET_ID: 'arn:signing' };
    expect(() => loadConfig({ ...base, ...pool })).toThrow(/MAIL_FROM/);
    const from = 'My Family Pal <no-reply@my-family-pal.com>';
    const config = loadConfig({ ...base, ...pool, MAIL_FROM: from });
    expect(config.passwordSignIn).toEqual({ accounts: 'cognito', userPoolId: 'pool', clientId: 'client', signingKey: '', signingKeySecretId: 'arn:signing', mailFrom: from });
    const loaded = await withSigningKey(config, async (id) => (id === 'arn:signing' ? 's'.repeat(64) : ''));
    expect(loaded.passwordSignIn.signingKey).toBe('s'.repeat(64));
    await expect(withSigningKey(config, async () => 'curta')).rejects.toThrow(/at least 32/);
  });

  it('traduz os erros do Cognito em códigos estáveis, sem revelar se o e-mail existe', async () => {
    const named = (name: string, message = '') => Object.assign(new Error(message), { name });
    expect(mapCognitoError(named('CodeMismatchException'))).toMatchObject({ code: 'code-mismatch', status: 400 });
    expect(mapCognitoError(named('ExpiredCodeException'))).toMatchObject({ code: 'code-expired' });
    expect(mapCognitoError(named('LimitExceededException'))).toMatchObject({ code: 'too-many-attempts', status: 429 });
    expect(mapCognitoError(named('UserLambdaValidationException', 'PreSignUp failed with error Not invited.'))).toMatchObject({ code: 'dev-not-invited', status: 403 });
    expect(mapCognitoError(named('UserLambdaValidationException', 'PreSignUp failed with error E-mail and password sign-in is disabled in this environment.'))).toMatchObject({ code: 'password-sign-in-disabled' });
    const sent: { constructor: { name: string }; input: Record<string, unknown> }[] = [];
    const fail = new Map<string, Error>([['SignUpCommand', named('UsernameExistsException')], ['ConfirmForgotPasswordCommand', named('UserNotFoundException')], ['ChangePasswordCommand', named('NotAuthorizedException')]]);
    const client = {
      send: async (command: { constructor: { name: string }; input: Record<string, unknown> }) => {
        sent.push(command);
        const error = fail.get(command.constructor.name);
        if (error) throw error;
        return {};
      },
    };
    const pool = new CognitoPasswordAccounts('pool', 'client', client as never);
    expect(await pool.signUp({ email: 'ana@example.com', password: GOOD, displayName: 'Ana', locale: 'pt-BR', clientMetadata: { a: 'b' } })).toBe('exists');
    expect(sent[0]?.input).toMatchObject({ ClientId: 'client', Username: 'ana@example.com', ClientMetadata: { a: 'b' } });
    await expect(pool.confirmReset('ana@example.com', '123456', GOOD)).rejects.toMatchObject({ code: 'code-mismatch' });
    await expect(pool.changePassword('t', 'x', GOOD)).rejects.toMatchObject({ code: 'current-password-incorrect' });
    await pool.signOutWithToken('token-ana');
    expect(sent.at(-1)?.input).toEqual({ AccessToken: 'token-ana' });
  });

  it('(RF-IDF-SENHA-004) C03 sai de todos os aparelhos só do usuário de senha do e-mail, nunca do usuário Google', async () => {
    const sent: { constructor: { name: string }; input: Record<string, unknown> }[] = [];
    const client = {
      send: async (command: { constructor: { name: string }; input: Record<string, unknown> }) => {
        sent.push(command);
        if (command.constructor.name === 'ListUsersCommand') {
          return { Users: [{ Username: 'Google_123', UserStatus: 'EXTERNAL_PROVIDER' }, { Username: 'native-ana', UserStatus: 'CONFIRMED' }] };
        }
        return {};
      },
    };
    await new CognitoPasswordAccounts('pool', 'client', client as never).signOutEverywhere('ana@example.com');
    expect(sent[0]?.input).toMatchObject({ UserPoolId: 'pool', Filter: 'email = "ana@example.com"' });
    expect(sent.slice(1).map((c) => [c.constructor.name, c.input])).toEqual([['AdminUserGlobalSignOutCommand', { UserPoolId: 'pool', Username: 'native-ana' }]]);
  });

  it('(RF-IDF-SENHA-007) C03 (RF-IDF-SENHA-004) C03 só responde depois do segundo da saída: o Cognito derruba a entrada feita no mesmo segundo (DIV-2885)', async () => {
    const order: string[] = [];
    const client = {
      send: async (command: { constructor: { name: string } }) => {
        order.push(command.constructor.name);
        return command.constructor.name === 'ListUsersCommand' ? { Users: [{ Username: 'native-ana', UserStatus: 'CONFIRMED' }] } : {};
      },
    };
    const pause = async (ms: number) => void order.push(`pause ${ms}`);
    const pool = new CognitoPasswordAccounts('pool', 'client', client as never, undefined, undefined, pause);
    await pool.signOutWithToken('token-ana');
    await pool.signOutEverywhere('ana@example.com');
    expect(order).toEqual(['GlobalSignOutCommand', `pause ${SIGN_OUT_SETTLE_MS}`, 'ListUsersCommand', 'AdminUserGlobalSignOutCommand', `pause ${SIGN_OUT_SETTLE_MS}`]);
    expect(SIGN_OUT_SETTLE_MS).toBeGreaterThan(1000);
  });

  it('(RF-IDF-SENHA-001) C04 o pool recusa um segundo usuário para o e-mail e o comando responde igual', async () => {
    const refused = Object.assign(new Error('PreSignUp failed with error Account exists for this e-mail.'), { name: 'UserLambdaValidationException' });
    const sent: string[] = [];
    const client = {
      send: async (command: { constructor: { name: string } }) => {
        sent.push(command.constructor.name);
        if (command.constructor.name === 'SignUpCommand') throw refused;
        return { Users: [{ Username: 'Google_123', UserStatus: 'EXTERNAL_PROVIDER' }] };
      },
    };
    const pool = new CognitoPasswordAccounts('pool', 'client', client as never);
    expect(await pool.signUp({ email: 'ana@example.com', password: GOOD, displayName: 'Ana', locale: 'pt-BR', clientMetadata: {} })).toBe('exists');
    // The Google user is a different account: never deleted, and no second try.
    expect(sent).toEqual(['SignUpCommand', 'ListUsersCommand']);
  });

  it('(RF-IDF-SENHA-001) C04 um cadastro não confirmado do mesmo e-mail é trocado pelo novo, e a conta confirmada nunca', async () => {
    // Pre-account takeover: someone signs up with the owner's e-mail and their own password and never confirms.
    const now = new Date('2026-12-14T04:00:00Z');
    const run = async (status: string, minutesAgo = 20) => {
      const sent: [string, Record<string, unknown>][] = [];
      let users = [{ Username: 'native-other', UserStatus: status, UserCreateDate: new Date(now.getTime() - minutesAgo * 60_000) }];
      const client = {
        send: async (command: { constructor: { name: string }; input: Record<string, unknown> }) => {
          sent.push([command.constructor.name, command.input]);
          switch (command.constructor.name) {
            case 'SignUpCommand':
              if (users.length > 0) throw Object.assign(new Error('User already exists'), { name: 'UsernameExistsException' });
              return {};
            case 'ListUsersCommand':
              return { Users: users };
            case 'AdminDeleteUserCommand':
              users = [];
              return {};
            default:
              return {};
          }
        },
      };
      const result = await new CognitoPasswordAccounts('pool', 'client', client as never, () => now).signUp({ email: 'ana@example.com', password: GOOD, displayName: 'Ana', locale: 'pt-BR', clientMetadata: {} });
      return { result, sent };
    };
    const unconfirmed = await run('UNCONFIRMED');
    expect(unconfirmed.result).toBe('created');
    expect(unconfirmed.sent.map(([name]) => name)).toEqual(['SignUpCommand', 'ListUsersCommand', 'AdminDeleteUserCommand', 'SignUpCommand']);
    expect(unconfirmed.sent[2]?.[1]).toEqual({ UserPoolId: 'pool', Username: 'native-other' });
    expect(unconfirmed.sent[3]?.[1]).toMatchObject({ Username: 'ana@example.com', Password: GOOD });
    // Younger than 15 minutes: kept, so a sign-up right after the owner's never replaces it.
    const recent = await run('UNCONFIRMED', 5);
    expect(recent.result).toBe('pending');
    expect(recent.sent.map(([name]) => name)).toEqual(['SignUpCommand', 'ListUsersCommand']);
    const confirmed = await run('CONFIRMED');
    expect(confirmed.result).toBe('exists');
    expect(confirmed.sent.map(([name]) => name)).toEqual(['SignUpCommand', 'ListUsersCommand']);
  });
});

describe('RN-IDF-SENHA-005: limpeza diária das contas não confirmadas (cr01 IDF-014)', () => {
  it('(RF-IDF-SENHA-002) apaga só as não confirmadas há mais de 7 dias, com o toggle ligado ou não', async () => {
    const h = await harness({ enabled: false });
    const now = new Date(START);
    h.accounts.unconfirmed.set('velha@example.com', new Date(now.getTime() - UNCONFIRMED_TTL_MS - 60_000));
    h.accounts.unconfirmed.set('nova@example.com', new Date(now.getTime() - UNCONFIRMED_TTL_MS + 60_000));
    const result = await h.container.passwordSignIn.purgeUnconfirmed();
    expect(result).toEqual({ listed: 2, deleted: 1, failed: 0 });
    expect([...h.accounts.unconfirmed.keys()]).toEqual(['nova@example.com']);
  });

  it('o adaptador do pool lista só UNCONFIRMED, pagina, apaga as velhas e segue depois de uma falha', async () => {
    const cutoff = new Date('2026-12-07T00:00:00Z');
    const old = (name: string) => ({ Username: name, UserStatus: 'UNCONFIRMED', UserCreateDate: new Date(cutoff.getTime() - 1) });
    const pages = [
      { Users: [old('a'), { Username: 'b', UserStatus: 'UNCONFIRMED', UserCreateDate: new Date(cutoff.getTime() + 1) }, old('c')], PaginationToken: 'next' },
      { Users: [old('d'), { Username: 'Google_1', UserStatus: 'EXTERNAL_PROVIDER', UserCreateDate: new Date(0) }, old('gone')] },
    ];
    const sent: [string, Record<string, unknown>][] = [];
    const client = {
      send: async (command: { constructor: { name: string }; input: Record<string, unknown> }) => {
        sent.push([command.constructor.name, command.input]);
        if (command.constructor.name === 'ListUsersCommand') return pages.shift();
        if (command.input.Username === 'c') throw Object.assign(new Error('boom'), { name: 'InternalErrorException' });
        if (command.input.Username === 'gone') throw Object.assign(new Error('gone'), { name: 'UserNotFoundException' });
        return {};
      },
    };
    const result = await new CognitoPasswordAccounts('pool', 'client', client as never).purgeUnconfirmed(cutoff);
    expect(result).toEqual({ listed: 6, deleted: 2, failed: 1 });
    const lists = sent.filter(([name]) => name === 'ListUsersCommand').map(([, input]) => input);
    expect(lists[0]).toMatchObject({ UserPoolId: 'pool', Filter: 'cognito:user_status = "UNCONFIRMED"' });
    expect(lists[1]).toMatchObject({ PaginationToken: 'next' });
    const deletes = sent.filter(([name]) => name === 'AdminDeleteUserCommand').map(([, input]) => input.Username);
    expect(deletes).toEqual(['a', 'c', 'd', 'gone']);
  });
});
