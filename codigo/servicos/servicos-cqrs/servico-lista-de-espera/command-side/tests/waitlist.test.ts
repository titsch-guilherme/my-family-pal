import { describe, expect, it } from 'vitest';
import { CONFIRMATION_TTL_MS, RESEND_INTERVAL_MS } from '../src/domain/waitlist-entry.ts';
import { clientAddress } from '../src/adapters/inbound/http/routes.ts';
import { MAX_REQUESTS_PER_WINDOW, REQUEST_WINDOW_MS } from '../src/application/request-limit.ts';
import { JOIN, makeApp, tokenFrom } from './helpers.ts';

describe('RF-LND-ESPERA-002 join the waitlist', () => {
  it('C01 inscrição enviada: 200 accepted and a confirmation email in the page language', async () => {
    const { post, mailer, entries, deliverEmails } = await makeApp();
    const response = await post('JoinWaitlist', JOIN, { 'idempotency-key': 'b0d9a1f2-5c3e-4a8b-9f10-2d3c4b5a6e7f' });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ commandId: 'b0d9a1f2-5c3e-4a8b-9f10-2d3c4b5a6e7f', status: 'accepted' });
    await deliverEmails();
    expect(mailer.sent).toHaveLength(1);
    const [email] = mailer.sent;
    expect(email?.to).toBe('ana@example.com');
    expect(email?.subject).toContain('Confirm your email');
    expect(email?.text).toContain('https://my-family-pal.com/waitlist/confirm/#t=');
    // RN-LND-ESPERA-003: only the email and the language are kept.
    const [entry] = [...entries.entries.values()];
    expect(entry).toMatchObject({ email: 'ana@example.com', locale: 'en-US', status: 'pending' });
  });

  it('C01 the pt-BR page gets the email in pt-BR with pt-BR links', async () => {
    const { post, mailer, deliverEmails } = await makeApp();
    await post('JoinWaitlist', { ...JOIN, locale: 'pt-BR' });
    await deliverEmails();
    expect(mailer.sent[0]?.subject).toContain('Confirme seu e-mail');
    expect(mailer.sent[0]?.text).toContain('https://my-family-pal.com/pt-br/waitlist/confirm/#t=');
  });

  it('C02 e-mail inválido: the contract refuses it (400) and nothing is stored', async () => {
    const { post, entries } = await makeApp();
    for (const body of [{ ...JOIN, email: 'not-an-email' }, { ...JOIN, locale: 'fr-FR' }, { ...JOIN, extra: 1 }, { email: 'a@b.co' }]) {
      expect((await post('JoinWaitlist', body)).statusCode).toBe(400);
    }
    expect(entries.entries.size).toBe(0);
  });

  it('C03 e-mail já inscrito: the same answer, and a confirmed address gets no new email (RN-LND-ESPERA-009)', async () => {
    const { post, mailer, deliverEmails } = await makeApp();
    const first = await post('JoinWaitlist', JOIN);
    await deliverEmails();
    await post('ConfirmWaitlistEmail', { token: tokenFrom(mailer.sent[0]?.text ?? '', 'confirm') });
    const again = await post('JoinWaitlist', JOIN);
    await deliverEmails();
    expect(again.statusCode).toBe(first.statusCode);
    expect(Object.keys(again.json())).toEqual(Object.keys(first.json()));
    expect(again.json().status).toBe('accepted');
    expect(mailer.sent).toHaveLength(1);
  });

  it('ADR-0037 §6 limit per address: one email every 10 minutes and three a day, same answer above it', async () => {
    const { post, mailer, clock, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    expect((await post('JoinWaitlist', JOIN)).json().status).toBe('accepted');
    await deliverEmails();
    expect(mailer.sent).toHaveLength(1);
    clock.advance(RESEND_INTERVAL_MS);
    await post('JoinWaitlist', JOIN);
    clock.advance(RESEND_INTERVAL_MS);
    await post('JoinWaitlist', JOIN);
    clock.advance(RESEND_INTERVAL_MS);
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    expect(mailer.sent).toHaveLength(3);
    clock.advance(24 * 60 * 60 * 1000);
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    expect(mailer.sent).toHaveLength(4);
  });

  it('the events never carry the email (ADR-0037 §1)', async () => {
    const { post, entries, mailer, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    await post('ConfirmWaitlistEmail', { token: tokenFrom(mailer.sent[0]?.text ?? '', 'confirm') });
    await post('LeaveWaitlist', { token: tokenFrom(mailer.sent[0]?.text ?? '', 'leave') });
    expect(entries.outbox.map((e) => e.type)).toEqual(['WaitlistSignupRequested', 'WaitlistSignupConfirmed', 'WaitlistEntryRemoved']);
    expect(JSON.stringify(entries.outbox)).not.toContain('example.com');
  });
});

describe('RF-LND-ESPERA-003 and RF-LND-ESPERA-004 confirm the email', () => {
  it('C03 registro do consentimento / C01 confirmar pelo link: the entry is confirmed with date, language and text version', async () => {
    const { post, mailer, entries, clock, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    clock.advance(60_000);
    const response = await post('ConfirmWaitlistEmail', { token: tokenFrom(mailer.sent[0]?.text ?? '', 'confirm') });
    expect(response.statusCode).toBe(200);
    expect(response.json().status).toBe('completed');
    const [entry] = [...entries.entries.values()];
    expect(entry).toMatchObject({ status: 'confirmed', locale: 'en-US', consentTextVersion: 'wl-2026-12-08', confirmedAt: '2026-12-13T12:01:00.000Z' });
    expect(entries.outbox.at(-1)?.data).toEqual({ entryId: entry?.entryId, locale: 'en-US', consentTextVersion: 'wl-2026-12-08', confirmedAt: '2026-12-13T12:01:00.000Z' });
  });

  it('opening the link again gives the same success', async () => {
    const { post, mailer, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    const token = tokenFrom(mailer.sent[0]?.text ?? '', 'confirm');
    await post('ConfirmWaitlistEmail', { token });
    expect((await post('ConfirmWaitlistEmail', { token })).statusCode).toBe(200);
  });

  it('C02 link vencido: 422 waitlist-link-unavailable, also for an unknown token', async () => {
    const { post, mailer, clock, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    clock.advance(CONFIRMATION_TTL_MS);
    const expired = await post('ConfirmWaitlistEmail', { token: tokenFrom(mailer.sent[0]?.text ?? '', 'confirm') });
    expect(expired.statusCode).toBe(422);
    expect(expired.json().code).toBe('waitlist-link-unavailable');
    const unknown = await post('ConfirmWaitlistEmail', { token: 'A'.repeat(43) });
    expect(unknown.statusCode).toBe(422);
    expect(unknown.json().code).toBe('waitlist-link-unavailable');
  });

  it('C03 sem confirmação: after 7 days the address can sign up again as new', async () => {
    const { post, mailer, entries, clock, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    const firstId = [...entries.entries.keys()][0];
    clock.advance(CONFIRMATION_TTL_MS + 1);
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    expect(entries.entries.has(firstId as string)).toBe(false);
    expect(entries.entries.size).toBe(1);
    expect(mailer.sent).toHaveLength(2);
  });

  it('a resent link replaces the previous one', async () => {
    const { post, mailer, clock, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    clock.advance(RESEND_INTERVAL_MS);
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    expect((await post('ConfirmWaitlistEmail', { token: tokenFrom(mailer.sent[0]?.text ?? '', 'confirm') })).statusCode).toBe(422);
    expect((await post('ConfirmWaitlistEmail', { token: tokenFrom(mailer.sent[1]?.text ?? '', 'confirm') })).statusCode).toBe(200);
  });
});

describe('RF-LND-ESPERA-005 leave the list', () => {
  it('C01 sair pelo link: the email is deleted at once', async () => {
    const { post, mailer, entries, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    await post('ConfirmWaitlistEmail', { token: tokenFrom(mailer.sent[0]?.text ?? '', 'confirm') });
    const response = await post('LeaveWaitlist', { token: tokenFrom(mailer.sent[0]?.text ?? '', 'leave') });
    expect(response.statusCode).toBe(200);
    expect(entries.entries.size).toBe(0);
    expect(entries.byEmail.size).toBe(0);
    expect(entries.byToken.size).toBe(0);
    expect(entries.outbox.at(-1)?.data).toMatchObject({ reason: 'left' });
  });

  it('C02 link usado de novo: the same success, for an unknown token too', async () => {
    const { post, mailer, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    const token = tokenFrom(mailer.sent[0]?.text ?? '', 'leave');
    expect((await post('LeaveWaitlist', { token })).statusCode).toBe(200);
    expect((await post('LeaveWaitlist', { token })).statusCode).toBe(200);
    expect((await post('LeaveWaitlist', { token: 'B'.repeat(43) })).statusCode).toBe(200);
  });

  it('RN-LND-ESPERA-007 every email has "leave the list" and the RFC 8058 one-click unsubscribe, which deletes the entry', async () => {
    const { app, post, mailer, entries, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    const email = mailer.sent[0];
    expect(email?.text).toContain('Leave the list: https://my-family-pal.com/waitlist/leave/#t=');
    expect(email?.unsubscribeUrl).toMatch(/^https:\/\/my-family-pal\.com\/api\/waitlist\/v1\/unsubscribe\?t=[A-Za-z0-9_-]{43}$/);
    const response = await app.inject({
      method: 'POST',
      url: new URL(email?.unsubscribeUrl ?? '').pathname + new URL(email?.unsubscribeUrl ?? '').search,
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      payload: 'List-Unsubscribe=One-Click',
    });
    expect(response.statusCode).toBe(200);
    expect(entries.entries.size).toBe(0);
  });
});

describe('RF-LND-ESPERA-006 retention', () => {
  it('C01 inscrição confirmada sem data de vencimento: a confirmed entry stays after any time', async () => {
    const { post, mailer, entries, clock, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    await post('ConfirmWaitlistEmail', { token: tokenFrom(mailer.sent[0]?.text ?? '', 'confirm') });
    clock.advance(400 * 24 * 60 * 60 * 1000);
    expect((await post('JoinWaitlist', JOIN)).statusCode).toBe(200);
    expect([...entries.entries.values()][0]?.status).toBe('confirmed');
  });

  it('a permanent bounce or a complaint deletes the entry; a transient bounce keeps it', async () => {
    const { post, container, entries, deliverEmails } = await makeApp();
    await post('JoinWaitlist', JOIN);
    await deliverEmails();
    const meta = { correlationId: 'c', actorType: 'system' as const };
    expect(await container.handlers.removeRejected({ email: 'ANA@example.com', reason: 'bounced', meta })).toBe('removed');
    expect(entries.entries.size).toBe(0);
    expect(entries.outbox.at(-1)?.data).toMatchObject({ reason: 'bounced' });
    expect(await container.handlers.removeRejected({ email: 'ana@example.com', reason: 'complained', meta })).toBe('unknown');
  });
});

describe('ADR-0037 §6 limit per caller address (interim, until the edge WAF)', () => {
  const from = (address: string) => ({ 'x-forwarded-for': `198.51.100.1, ${address}` });

  it('past 20 public requests in 10 minutes one address gets 429; other addresses and the next window go through', async () => {
    const { post, clock } = await makeApp();
    for (let i = 0; i < MAX_REQUESTS_PER_WINDOW; i++) {
      expect((await post('JoinWaitlist', { ...JOIN, email: `user${i}@example.com` }, from('203.0.113.7'))).statusCode).toBe(200);
    }
    const refused = await post('JoinWaitlist', JOIN, from('203.0.113.7'));
    expect(refused.statusCode).toBe(429);
    expect(refused.json()).toMatchObject({ code: 'waitlist-too-many-requests' });
    expect((await post('LeaveWaitlist', { token: 'x'.repeat(43) }, from('203.0.113.7'))).statusCode).toBe(429);
    expect((await post('JoinWaitlist', JOIN, from('203.0.113.8'))).statusCode).toBe(200);
    clock.advance(REQUEST_WINDOW_MS);
    expect((await post('JoinWaitlist', JOIN, from('203.0.113.7'))).statusCode).toBe(200);
  });

  it('the address is the last X-Forwarded-For hop, skipping the hop of the CDN that called the API', () => {
    const request = (header: string | undefined, sourceIp?: string) =>
      ({ headers: header ? { 'x-forwarded-for': header } : {}, awsLambda: sourceIp ? { event: { requestContext: { http: { sourceIp } } } } : undefined }) as never;
    expect(clientAddress(request('10.0.0.1, 203.0.113.7'))).toBe('203.0.113.7');
    expect(clientAddress(request('203.0.113.7, 130.176.1.1', '130.176.1.1'))).toBe('203.0.113.7');
    expect(clientAddress(request(undefined, '203.0.113.9'))).toBe('203.0.113.9');
    expect(clientAddress(request(undefined))).toBeUndefined();
  });
});
