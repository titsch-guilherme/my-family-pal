// RF-IDF-SENHA-005 (rules checked before sending) and the answers of the service, as the screens read them.
import { HttpError, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { createHttpPasswordGateway, passwordProblem } from '../src/auth/password-gateway.ts';
import { checkPassword, isEmail } from '../src/auth/password-rules.ts';

const EMAIL = 'Ana.Lima@exemplo.com';

describe('[RF-IDF-SENHA-005] regras de senha', () => {
  it('[RF-IDF-SENHA-005] C01 Tamanho: de 10 a 64 caracteres', () => {
    expect(checkPassword('a'.repeat(9), EMAIL)).toBe('length');
    expect(checkPassword('a'.repeat(10), EMAIL)).toBeNull();
    expect(checkPassword('a'.repeat(64), EMAIL)).toBeNull();
    expect(checkPassword('a'.repeat(65), EMAIL)).toBe('length');
  });

  it('[RF-IDF-SENHA-005] C02 Sem regra de composição: minúsculas, espaços ou emoji, e cada emoji conta como um', () => {
    expect(checkPassword('minhafrasedesenha', EMAIL)).toBeNull();
    expect(checkPassword('uma frase com espaços', EMAIL)).toBeNull();
    expect(checkPassword('😀'.repeat(10), EMAIL)).toBeNull();
    expect(checkPassword('😀'.repeat(9), EMAIL)).toBe('length');
  });

  it('[RF-IDF-SENHA-005] C03 Senha igual ao e-mail, ou à parte antes do "@"', () => {
    expect(checkPassword('ana.lima@EXEMPLO.com', EMAIL)).toBe('equals-email');
    expect(checkPassword('guilherme.silva', 'Guilherme.Silva@exemplo.com')).toBe('equals-email');
    expect(checkPassword('guilherme.silva2', 'guilherme.silva@exemplo.com')).toBeNull();
  });
});

it('[RF-IDF-SENHA-001] C08 E-mail em formato inválido', () => {
  expect(['ana.lima@exemplo', 'ana', 'a b@c.d', '@c.d', ''].map(isEmail)).toEqual([false, false, false, false, false]);
  expect(isEmail(' ana.lima@exemplo.com ')).toBe(true);
});

describe('commands of the service', () => {
  const problem = (status: number, code?: string, errors?: ReadonlyArray<{ pointer: string; detail: string }>) =>
    new HttpError({ kind: 'http', status, correlationId: 'c', problem: { type: 'about:blank', title: 't', status, ...(code ? { code } : {}), ...(errors ? { errors } : {}) } });

  it.each([
    [problem(403, 'dev-not-invited'), 'not-invited'],
    [problem(429, 'too-many-attempts'), 'too-many-attempts'],
    [problem(429), 'too-many-attempts'],
    [problem(400, 'password-common'), 'password-common'],
    [problem(400, 'code-expired'), 'code-expired'],
    // Reserved domain of the test accounts: refused as an invalid e-mail (RF-IDF-SENHA-001 C10).
    [problem(400, 'validation', [{ pointer: '/email', detail: 'reserved-domain' }]), 'email-invalid'],
    [problem(403, 'password-sign-in-disabled'), 'failed'],
    [new HttpError({ kind: 'network', correlationId: 'c' }), 'failed'],
    [new Error('x'), 'failed'],
  ])('%s is %s', (error, expected) => {
    expect(passwordProblem(error)).toBe(expected);
  });

  it('go without a session, with only what the contracts ask for', async () => {
    const sent: HttpRequest[] = [];
    const api: HttpClient = {
      request: async <T>(request: HttpRequest) => {
        sent.push(request);
        return { status: 202, headers: new Headers(), data: undefined as T, correlationId: 'c' };
      },
    };
    const gateway = createHttpPasswordGateway(api);
    await gateway.signUp({ displayName: ' Ana Lima ', email: ' ana@exemplo.com ', password: ' com espaço  ', locale: 'pt-BR' });
    await gateway.resendSignUpCode('ana@exemplo.com');
    await gateway.requestPasswordCode('ana@exemplo.com');
    await gateway.confirmPasswordReset({ email: 'ana@exemplo.com', code: '482913', password: 'uma frase boa' });
    expect(sent.map(({ path, body, authenticated }) => [path.split('/').at(-1), body, authenticated])).toEqual([
      ['SignUpWithPassword', { displayName: 'Ana Lima', email: 'ana@exemplo.com', password: ' com espaço  ', locale: 'pt-BR' }, false],
      ['ResendSignUpCode', { email: 'ana@exemplo.com' }, false],
      ['RequestPasswordCode', { email: 'ana@exemplo.com' }, false],
      ['ConfirmPasswordReset', { email: 'ana@exemplo.com', code: '482913', password: 'uma frase boa' }, false],
    ]);
  });
});
