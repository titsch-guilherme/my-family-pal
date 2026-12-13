import { Headers } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness, queryUrl } from './helpers.ts';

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
});
