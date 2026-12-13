import { describe, expect, it, vi } from 'vitest';
import {
  combineTelemetry,
  createConsoleTelemetry,
  createRumTelemetry,
  describeError,
  noopTelemetry,
  sanitizeAttributes,
  sanitizeUrl,
  type RumClientLike,
} from '../src/index.ts';

describe('saneamento (sem dados pessoais)', () => {
  it('removes sensitive keys and values that look like an e-mail/JWT', () => {
    expect(
      sanitizeAttributes({
        moduleId: 'family',
        status: 403,
        displayName: 'Ana',
        email: 'ana@example.com',
        note: 'ana@example.com',
        inviteToken: 'abc',
        header: 'eyJhbGciOi.eyJzdWIiOi.sig',
        long: 'x'.repeat(300),
      }),
    ).toEqual({ moduleId: 'family', status: 403, long: 'x'.repeat(120) });
  });

  it('remove query/hash e mascara ids em URLs', () => {
    expect(sanitizeUrl('https://my-family-pal.com/app/remotes/family/mf-manifest.json?v=1#x')).toBe(
      'https://my-family-pal.com/app/remotes/family/mf-manifest.json',
    );
    expect(sanitizeUrl('/app/invite/AbCdEf0123456789xyz')).toBe('/app/invite/:id');
    expect(sanitizeUrl('/app/recipes/42')).toBe('/app/recipes/:id');
  });

  it('descreve erros sem a mensagem', () => {
    const err = Object.assign(new Error('Ana is not a member'), { kind: 'http', status: 403, problem: { code: 'NOT_A_MEMBER' } });
    expect(describeError(err)).toEqual({ name: 'Error', kind: 'http', status: 403, code: 'NOT_A_MEMBER' });
    expect(describeError('x')).toEqual({ name: 'string' });
  });
});

describe('adaptadores', () => {
  it('console escreve atributos saneados com contexto', () => {
    const fake = { info: vi.fn(), warn: vi.fn() };
    const telemetry = createConsoleTelemetry({ console: fake, context: { app: 'web-app' } });
    telemetry.event('remote.loaded', { moduleId: 'family', email: 'x@y.z' });
    expect(fake.info).toHaveBeenCalledWith('[telemetry] event', 'remote.loaded', { app: 'web-app', moduleId: 'family' });
  });

  it('RUM receives prefixed events and a synthetic error without the original message', () => {
    const client: RumClientLike = { recordEvent: vi.fn(), recordError: vi.fn(), recordPageView: vi.fn() };
    const telemetry = createRumTelemetry(client);
    telemetry.pageView('/invite/:token');
    telemetry.error(Object.assign(new Error('dado pessoal'), { status: 500 }));
    expect(client.recordPageView).toHaveBeenCalledWith('/invite/:token');
    const recorded = vi.mocked(client.recordError).mock.calls[0]![0] as Error;
    expect(recorded.message).not.toContain('dado pessoal');
    expect(client.recordEvent).toHaveBeenCalledWith('mfp.error', { name: 'Error', status: 500 });
  });

  it('combine isolates failures of one destination', () => {
    const broken = { ...noopTelemetry, event: () => { throw new Error('boom'); } };
    const ok = { ...noopTelemetry, event: vi.fn() };
    combineTelemetry(broken, ok).event('x');
    expect(ok.event).toHaveBeenCalledOnce();
  });
});
