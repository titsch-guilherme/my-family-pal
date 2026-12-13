import { describe, expect, it } from 'vitest';
import { appConfigFlagId, clientFlags, createAppConfigFlags, flagsFromEnvironment, staticFlags, type AppConfigDataLike } from '../src/flags.ts';

const encode = (value: unknown) => new TextEncoder().encode(JSON.stringify(value));
const KEY = 'auth.password-sign-in.enabled';

const fakeAppConfig = (answers: Array<Uint8Array | Error | undefined>) => {
  const calls = { sessions: 0, reads: 0 };
  const client: AppConfigDataLike = {
    startSession: async () => `token-${++calls.sessions}`,
    getLatest: async () => {
      const answer = answers[Math.min(calls.reads++, answers.length - 1)];
      if (answer instanceof Error) throw answer;
      return { nextToken: `next-${calls.reads}`, content: answer };
    },
  };
  return { client, calls };
};

describe('feature flags (ADR-0013)', () => {
  it('maps catalog keys to AppConfig flag ids', () => {
    expect(appConfigFlagId(KEY)).toBe('auth_password_sign_in_enabled');
  });

  it('reads the AppConfig document, caches it and keeps the values when nothing changed', async () => {
    let time = 0;
    const { client, calls } = fakeAppConfig([encode({ auth_password_sign_in_enabled: { enabled: true } }), new Uint8Array()]);
    const flags = createAppConfigFlags({ application: 'a', environment: 'e', profile: 'p', client, now: () => time });
    expect(await flags.isEnabled(KEY)).toBe(true);
    expect(await flags.isEnabled(KEY)).toBe(true);
    expect(calls.reads).toBe(1);
    time = 61_000;
    expect(await flags.isEnabled(KEY)).toBe(true);
    expect(calls).toEqual({ sessions: 1, reads: 2 });
  });

  it('answers the fallback when the flag is off, unknown or cannot be read (fail safe)', async () => {
    const off = createAppConfigFlags({ application: 'a', environment: 'e', profile: 'p', client: fakeAppConfig([encode({ auth_password_sign_in_enabled: { enabled: false } })]).client });
    expect(await off.isEnabled(KEY, true)).toBe(false);
    expect(await off.isEnabled('other.flag')).toBe(false);
    const errors: unknown[] = [];
    const broken = createAppConfigFlags({ application: 'a', environment: 'e', profile: 'p', client: fakeAppConfig([new Error('denied')]).client, onError: (e) => errors.push(e) });
    expect(await broken.isEnabled(KEY)).toBe(false);
    expect(errors).toHaveLength(1);
  });

  it('starts a new session after a failed read', async () => {
    let time = 0;
    const { client, calls } = fakeAppConfig([new Error('expired'), encode({ auth_password_sign_in_enabled: { enabled: true } })]);
    const flags = createAppConfigFlags({ application: 'a', environment: 'e', profile: 'p', client, now: () => time });
    expect(await flags.isEnabled(KEY)).toBe(false);
    time = 61_000;
    expect(await flags.isEnabled(KEY)).toBe(true);
    expect(calls.sessions).toBe(2);
  });

  it('without the AppConfig identifiers every flag answers its fallback', async () => {
    expect(await flagsFromEnvironment({}).isEnabled(KEY)).toBe(false);
  });

  it('exposes to clients only AppConfig flags marked for them', async () => {
    const catalog = [
      { key: KEY, source: 'appconfig', default: false, exposeToClients: true },
      { key: 'internal.only', source: 'appconfig', default: true },
      { key: 'mobile_ui', source: 'remote-config', default: false, exposeToClients: true },
    ];
    expect(await clientFlags(catalog, staticFlags({ [KEY]: true }))).toEqual({ [KEY]: true });
    expect(await clientFlags(catalog, staticFlags())).toEqual({ [KEY]: false });
  });
});
