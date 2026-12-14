import { describe, expect, it, vi } from 'vitest';
import { createRumTelemetry, type RumClientLike } from '../src/index.ts';
import { installUncaughtErrorTelemetry, rumClientConfig, type ErrorEventSource } from '../src/rum/index.ts';

describe('RUM errors without personal data (TRV-014)', () => {
  it('keeps the errors plugin only for the port: its window listeners are ignored and no stack is kept', () => {
    const config = rumClientConfig({ applicationId: 'a', version: '1', region: 'us-east-1', sessionSampleRate: 1 });
    const errors = config.telemetries.find((t) => Array.isArray(t) && t[0] === 'errors') as [string, { ignore: (e: unknown) => boolean; stackTraceLength: number }];
    expect(config.telemetries).not.toContain('errors');
    expect(errors[1].ignore(new Event('error'))).toBe(true);
    expect(errors[1].stackTraceLength).toBe(0);
  });

  it('sends uncaught errors and rejections through the port, without their message', () => {
    const listeners: Record<string, (event: Event) => void> = {};
    const target: ErrorEventSource = { addEventListener: (type, listener) => (listeners[type] = listener) };
    const client: RumClientLike = { recordEvent: vi.fn(), recordError: vi.fn(), recordPageView: vi.fn() };
    installUncaughtErrorTelemetry(createRumTelemetry(client), target);

    listeners.error!(Object.assign(new Event('error'), { error: new TypeError('e-mail ana@example.com is invalid') }));
    listeners.unhandledrejection!(Object.assign(new Event('unhandledrejection'), { reason: Object.assign(new Error('CPF 123'), { status: 409 }) }));

    const sent = JSON.stringify([vi.mocked(client.recordError).mock.calls, vi.mocked(client.recordEvent).mock.calls]);
    expect(sent).not.toContain('ana@example.com');
    expect(sent).not.toContain('CPF');
    expect(client.recordEvent).toHaveBeenCalledWith('mfp.error', { source: 'uncaught', name: 'TypeError' });
    expect(client.recordEvent).toHaveBeenCalledWith('mfp.error', { source: 'unhandled_rejection', name: 'Error', status: 409 });
  });
});
