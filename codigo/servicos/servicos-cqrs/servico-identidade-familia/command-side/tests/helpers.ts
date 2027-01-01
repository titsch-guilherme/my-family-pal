import { Headers, type ProblemDetails } from '@mfp/contracts';
import { expect } from 'vitest';
import { hashInviteToken } from '../src/adapters/outbound/crypto/invite-tokens.ts';
import { MemoryIdentityRepository } from '../src/adapters/outbound/memory/memory-identity-repository.ts';
import { buildApp } from '../src/main/app.ts';
import { DEFAULT_TERMS_VERSION, type Config } from '../src/main/config.ts';
import { createLocalContainer as createContainer } from '../src/main/local.ts';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';

export const TERMS = DEFAULT_TERMS_VERSION;
export const START = new Date('2026-12-08T12:00:00.000Z');

export const testConfig: Config = {
  env: 'test',
  store: 'memory',
  tableName: undefined,
  port: 0,
  version: 'test',
  logLevel: 'silent',
  pseudonymSecret: 'test-secret',
  termsVersion: TERMS,
  inviteBaseUrl: 'https://dev.my-family-pal.com',
  tokenCipher: 'local',
  inviteTokenKmsKeyId: undefined,
  inviteTokenLocalKey: undefined,
  testAccounts: undefined,
  passwordSignIn: { accounts: 'memory', userPoolId: undefined, clientId: undefined, signingKey: 'test-sign-up-signing-key-0000000000000000' },
  missingDestinations: { 'android-client': ['tasks', 'calendar'], 'ios-client': ['assistant', 'tasks', 'calendar'] },
};

export interface Persona {
  readonly userId: string;
  readonly email: string;
  readonly name: string;
  readonly type?: 'user' | 'assistant' | 'admin' | 'system';
}

/** Synthetic people (never real data). */
export const PEOPLE = {
  guilherme: { userId: 'U-GUILHERME', email: 'guilherme@example.test', name: 'Guilherme Silva' },
  marina: { userId: 'U-MARINA', email: 'marina@example.test', name: 'Marina Souza' },
  pedro: { userId: 'U-PEDRO', email: 'pedro@example.test', name: 'Pedro Lima' },
  lia: { userId: 'U-LIA', email: 'lia@example.test', name: 'Lia Silva' },
  outsider: { userId: 'U-OUTSIDER', email: 'outsider@example.test', name: 'Casey Outra' },
  scheduler: { userId: 'system-scheduler', email: '', name: '', type: 'system' },
} as const satisfies Record<string, Persona>;

export const commandUrl = (name: string) => `/api/${SERVICE_SLUG}/v${API_MAJOR}/commands/${name}`;

export interface Reply<T = Record<string, unknown>> {
  readonly status: number;
  readonly body: { result: T; aggregateId?: string; versions?: ReadonlyArray<{ aggregateId: string; version: number }> } & ProblemDetails;
}

/** Command-side app over the memory adapter, a controllable clock and deterministic tokens. */
export const makeHarness = async () => {
  const repo = new MemoryIdentityRepository();
  const clock = { current: new Date(START), now: () => new Date(clock.current) };
  let seq = 0;
  let tokenSeq = 0;
  let keySeq = 0;
  const issued: string[] = [];
  const container = await createContainer(testConfig, {
    repo,
    clock,
    ids: { next: () => `01ID${String(++seq).padStart(22, '0')}` },
    tokens: {
      generate: () => {
        const token = `token-${String(++tokenSeq).padStart(4, '0')}-${'x'.repeat(32)}`;
        issued.push(token);
        return { token, tokenHash: hashInviteToken(token) };
      },
      hash: hashInviteToken,
    },
  });
  const app = buildApp(container);

  const send = async <T = Record<string, unknown>>(
    who: Persona,
    name: string,
    body: object,
    extra: { authTime?: number; key?: string; clientId?: string; headers?: Record<string, string> } = {},
  ): Promise<Reply<T>> => {
    const actor = {
      userId: who.userId,
      memberships: {},
      type: who.type ?? 'user',
      email: who.email,
      name: who.name,
      ...(extra.authTime !== undefined ? { authTime: extra.authTime } : {}),
      client_id: extra.clientId ?? 'web-app-client',
    };
    const res = await app.inject({
      method: 'POST',
      url: commandUrl(name),
      headers: { ...extra.headers, 'x-dev-actor': JSON.stringify(actor), [Headers.idempotencyKey]: extra.key ?? `key-${String(++keySeq).padStart(6, '0')}` },
      payload: body,
    });
    return { status: res.statusCode, body: res.json() };
  };

  const ok = async <T = Record<string, unknown>>(who: Persona, name: string, body: object, extra = {}) => {
    const reply = await send<T>(who, name, body, extra);
    expect(reply.status, `${name}: ${JSON.stringify(reply.body)}`).toBe(200);
    return reply.body.result;
  };

  const register = (who: Persona) => ok(who, 'RegisterUserAccount', { termsVersion: TERMS });

  const tokenOf = (url: string) => url.split('/invite/')[1] ?? '';

  /** Family of Guilherme (admin) with Marina (adult member) and Lia (dependent). */
  const familyWithMembers = async () => {
    for (const person of [PEOPLE.guilherme, PEOPLE.marina, PEOPLE.pedro, PEOPLE.lia, PEOPLE.outsider]) await register(person);
    const { familyId, memberId: guilhermeId } = await ok<{ familyId: string; memberId: string }>(
      PEOPLE.guilherme,
      'CreateFamily',
      { name: 'Família de Guilherme' },
    );
    const invite = await ok<{ url: string; memberId: string; inviteId: string }>(PEOPLE.guilherme, 'CreateInvite', {
      familyId,
      invitedName: 'Marina',
    });
    await ok(PEOPLE.marina, 'AcceptInvite', { inviteToken: tokenOf(invite.url) });
    const { memberId: liaId } = await ok<{ memberId: string }>(PEOPLE.guilherme, 'AddDependent', {
      familyId,
      displayName: 'Lia',
    });
    return { familyId, guilhermeId, marinaId: invite.memberId, liaId };
  };

  const family = (familyId: string) => repo.families.get(familyId);
  const member = (familyId: string, memberId: string) => family(familyId)?.members.find((m) => m.memberId === memberId);
  const eventTypes = () => repo.outbox.map((event) => event.type.replace(/^mfp\.family\.|\.v1$/g, ''));

  return { app, container, repo, clock, issued, send, ok, register, tokenOf, familyWithMembers, family, member, eventTypes };
};

export type Harness = Awaited<ReturnType<typeof makeHarness>>;

export const days = (n: number) => n * 24 * 60 * 60 * 1000;
