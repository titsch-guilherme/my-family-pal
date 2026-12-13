import { Headers } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { staticFlags } from '@mfp/service-kit/flags';
import { buildApp } from '../src/main/app.ts';
import { createLocalContainer as createContainer } from '../src/main/local.ts';
import { PEOPLE, makeHarness, queryUrl, testConfig } from './helpers.ts';

describe('HTTP do lado query', () => {
  it('requires authentication, except for the invite preview, and returns correlation headers', async () => {
    const h = await makeHarness();
    const anonymous = await h.get(null, 'GetMyContext');
    expect(anonymous.status).toBe(401);
    const res = await h.app.inject({
      method: 'GET',
      url: queryUrl('GetInvitePreview', { inviteToken: 'whatever-token-0000000000' }),
      headers: { [Headers.correlationId]: 'corr-q' },
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers[Headers.correlationId]).toBe('corr-q');
  });

  it('valida a query string pelo contrato', async () => {
    const h = await makeHarness();
    await h.commands.familyWithMembers();
    await h.sync();
    expect((await h.get(PEOPLE.guilherme, 'GetFamily')).status).toBe(400);
    expect((await h.get(PEOPLE.guilherme, 'GetFamily', { familyId: 'x', extra: 1 })).status).toBe(400);
  });

  // RF-IDF-TESTE-002: o web decide mostrar o formulário de e-mail e senha por esta consulta (ADR-0013, ADR-0066).
  it('GetFeatureFlags é pública e devolve só as flags do catálogo marcadas para clientes', async () => {
    const h = await makeHarness();
    const res = await h.app.inject({ method: 'GET', url: queryUrl('GetFeatureFlags') });
    expect(res.statusCode).toBe(200);
    expect(res.headers['cache-control']).toBe('public, max-age=60');
    // Sem AppConfig configurado, cada flag responde com o valor padrão do catálogo (desligado).
    expect(res.json()).toEqual({ flags: { 'auth.password-sign-in.enabled': false } });
  });

  it('GetFeatureFlags devolve o valor avaliado no servidor', async () => {
    const container = await createContainer(testConfig, { flags: staticFlags({ 'auth.password-sign-in.enabled': true, 'auth_password_sign_in_ui_enabled': true }) });
    const res = await buildApp(container).inject({ method: 'GET', url: queryUrl('GetFeatureFlags') });
    expect(res.json()).toEqual({ flags: { 'auth.password-sign-in.enabled': true } });
  });
});
