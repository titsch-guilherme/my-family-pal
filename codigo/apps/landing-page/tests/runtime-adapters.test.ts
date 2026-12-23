// @vitest-environment jsdom
// Which gateways are fake in each environment. Manual test of 2026-12-13 (B2): in dev every adapter was fake, so the
// invite fallback (`/invite/{token}`, ADR-0023, RF-IDF-CONVITE-002) showed each real invite as unavailable.
import { parseRuntimeConfig } from '@mfp/web-config';
import { describe, expect, it } from 'vitest';
import { createLandingRuntime } from '../src/app/runtime.ts';
import { settingsFromConfig } from '../src/app/settings.ts';
import { parseInviteToken } from '../src/modules/invite-fallback/domain/invite-token.ts';

const TOKEN = parseInviteToken('abcDEF1234567890_-xyz01')!;
// The dev.* switches only exist in the local build (ADR-0067); in dev and prod config.json cannot carry them.
const config = (flags: Record<string, unknown>) => ({ environment: 'local', auth: { mode: 'dev' }, flags });

describe('landing adapters by environment', () => {
  it('dev.fakeWaitlist keeps only the waitlist fake; dev.fakeAdapters keeps every gateway fake (local)', () => {
    expect(settingsFromConfig(parseRuntimeConfig(config({ 'dev.fakeWaitlist': true })))).toMatchObject({ fakeAdapters: false, fakeWaitlist: true });
    expect(settingsFromConfig(parseRuntimeConfig(config({ 'dev.fakeAdapters': true })))).toMatchObject({ fakeAdapters: true, fakeWaitlist: true });
    expect(settingsFromConfig(parseRuntimeConfig(config({})))).toMatchObject({ fakeAdapters: false, fakeWaitlist: false });
  });

  it('dev and prod refuse dev.* switches, so a published landing never picks a fake (ADR-0067)', () => {
    for (const environment of ['dev', 'prod']) {
      expect(() => parseRuntimeConfig({ ...config({ 'dev.fakeWaitlist': true }), environment })).toThrow(/local-only/);
    }
  });

  it('[RF-IDF-CONVITE-002] with dev.fakeWaitlist the invite preview reads QRY-GetInvitePreview from the API', async () => {
    const calls: string[] = [];
    const fetchImpl = (async (input: RequestInfo | URL) => {
      const url = String(input);
      calls.push(url);
      if (url.endsWith('/config.json')) return Response.json(config({ 'dev.fakeWaitlist': true }));
      return Response.json({ state: 'valid', familyName: 'Família Real', inviterFirstName: 'Ana', invitedName: 'Bia' });
    }) as typeof fetch;
    const runtime = createLandingRuntime(fetchImpl);
    const preview = await runtime.invitePreview!.getPreview(TOKEN);
    expect(calls.some((url) => url.includes('GetInvitePreview'))).toBe(true);
    expect(preview).toMatchObject({ state: 'valid', familyName: 'Família Real' });
  });
});
