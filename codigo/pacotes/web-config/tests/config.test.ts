import { describe, expect, it, vi } from 'vitest';
import { ConfigError, getFlag, isFlagEnabled, loadRuntimeConfig, parseRuntimeConfig } from '../src/index.ts';

const prod = {
  environment: 'prod',
  apiBaseUrl: '',
  agentBaseUrl: '',
  auth: {
    mode: 'cognito',
    domain: 'https://auth.my-family-pal.com',
    clientId: 'abc123',
    redirectPath: '/app/auth/callback',
    logoutPath: '/app/',
    scopes: ['openid', 'mfp-api/family.read'],
    identityProvider: 'Google',
  },
  remotes: { family: '/app/remotes/family/mf-manifest.json' },
  flags: { 'family.invites': true, 'menu.maxDays': 7 },
  telemetry: { sink: 'rum', sampleRate: 0.2, rum: { applicationId: 'app-1', region: 'us-east-1' } },
};

describe('parseRuntimeConfig', () => {
  it('aceita a config de prod', () => {
    const config = parseRuntimeConfig(prod);
    expect(config.auth.mode).toBe('cognito');
    expect(config.remotes['family']).toBe('/app/remotes/family/mf-manifest.json');
    expect(config.telemetry.sampleRate).toBe(0.2);
  });

  it('applies defaults and accepts localhost outside prod', () => {
    const config = parseRuntimeConfig({
      environment: 'local',
      auth: { mode: 'dev' },
      remotes: { family: 'http://localhost:3102/app/remotes/family/mf-manifest.json' },
    });
    expect(config.apiBaseUrl).toBe('');
    expect(config.flags).toEqual({});
    expect(config.telemetry).toEqual({ sink: 'none', sampleRate: 0 });
  });

  it('rejects a fake session and http in prod, listing all the problems', () => {
    const error = (() => {
      try {
        parseRuntimeConfig({ ...prod, auth: { mode: 'dev' }, remotes: { family: 'http://cdn.example/mf-manifest.json', x: '/a.txt' } });
      } catch (e) {
        return e;
      }
      return null;
    })();
    expect(error).toBeInstanceOf(ConfigError);
    const issues = (error as ConfigError).issues;
    expect(issues).toContain('auth.mode "dev" is forbidden in prod');
    expect(issues.some((i) => i.startsWith('remotes.family'))).toBe(true);
    expect(issues.some((i) => i.startsWith('remotes.x'))).toBe(true);
  });

  it('refuses the simulated session and dev.* flags in every AWS environment (ADR-0067)', () => {
    for (const environment of ['dev', 'prod']) {
      expect(() => parseRuntimeConfig({ ...prod, environment, auth: { mode: 'dev' } })).toThrow(`auth.mode "dev" is forbidden in ${environment}`);
      expect(() => parseRuntimeConfig({ ...prod, environment, flags: { 'dev.fakeAdapters': true } })).toThrow(/dev\.\* flags are local-only/);
      expect(parseRuntimeConfig({ ...prod, environment, flags: { 'feature.x': true } }).flags).toEqual({ 'feature.x': true });
    }
    expect(parseRuntimeConfig({ ...prod, environment: 'local', auth: { mode: 'dev' }, flags: { 'dev.fakeAdapters': true } }).flags).toEqual({ 'dev.fakeAdapters': true });
  });

  it('accepts the local OIDC issuer over http on localhost only outside prod', () => {
    const localAuth = { ...prod.auth, domain: 'http://localhost:4000' };
    expect(parseRuntimeConfig({ ...prod, environment: 'local', auth: localAuth }).auth.mode).toBe('cognito');
    expect(() => parseRuntimeConfig({ ...prod, auth: localAuth })).toThrow(/auth.domain must use https/);
    expect(() => parseRuntimeConfig({ ...prod, environment: 'local', auth: { ...localAuth, domain: 'http://auth.example' } })).toThrow(
      /auth.domain must use https/,
    );
  });

  it('exige campos do Cognito', () => {
    expect(() => parseRuntimeConfig({ ...prod, auth: { mode: 'cognito' } })).toThrow(/auth.clientId is required/);
  });
});

describe('loadRuntimeConfig', () => {
  it('busca sem cache e valida', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json(prod));
    const config = await loadRuntimeConfig({ url: '/app/config.json', fetch: fetchMock });
    expect(config.environment).toBe('prod');
    expect(fetchMock.mock.calls[0]![0]).toBe('/app/config.json');
    expect(fetchMock.mock.calls[0]![1]?.cache).toBe('no-store');
  });

  it('fails with ConfigError if the file does not exist', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response('', { status: 404 }));
    await expect(loadRuntimeConfig({ url: '/app/config.json', fetch: fetchMock })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('flags', () => {
  it('reads flags with type and default value', () => {
    const config = parseRuntimeConfig(prod);
    expect(isFlagEnabled(config, 'family.invites')).toBe(true);
    expect(isFlagEnabled(config, 'inexistente')).toBe(false);
    expect(getFlag(config, 'menu.maxDays', 5)).toBe(7);
    expect(getFlag(config, 'family.invites', 'x')).toBe('x');
  });
});
