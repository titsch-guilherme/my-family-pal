import { EventEmitter } from 'node:events';
import { describe, expect, it, vi } from 'vitest';
import { allowedUrl, fetchPublic, isPublicAddress, MAX_BYTES, type FetchOptions } from '../src/adapters/outbound/calendars/public-fetch.ts';
import { LinkCalendarSource } from '../src/adapters/outbound/calendars/link-source.ts';
import { network } from './network.ts';

const ICS = 'BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:1\r\nDTSTART:20261228T130000Z\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n';
const problemOf = async (promise: Promise<unknown>) => promise.then(() => 'ok', (error: { problem?: string }) => error.problem ?? String(error));

describe('[RNF-SEG-022] fetching a link never reaches the internal network', () => {
  it.each(['127.0.0.1', '10.1.2.3', '172.20.0.1', '192.168.0.10', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1', '255.255.255.255', '::1', '::', 'fe80::1', 'fd00::1', '::ffff:10.0.0.1', '64:ff9b::a00:1', '2002:a00:1::1', '2001:db8::1', 'not-an-address'])('%s is not public', (address) => {
    expect(isPublicAddress(address)).toBe(false);
  });
  it.each(['93.184.216.34', '172.32.0.1', '2606:4700::1111'])('%s is public', (address) => expect(isPublicAddress(address)).toBe(true));

  it.each(['http://escola.example/a.ics', 'https://escola.example:8443/a.ics', 'https://user:key@escola.example/a.ics', 'https://localhost/a.ics', 'https://192.168.0.10/a.ics', 'https://3232235530/a.ics', 'https://0x7f.1/a.ics', 'https://[::1]/a.ics', 'https://[::ffff:127.0.0.1]/a.ics', 'file:///etc/passwd', 'nothing'])(
    '%s is refused without opening',
    async (link) => {
      const { opened, options } = network({});
      expect(await problemOf(fetchPublic(link, {}, options))).toBe('not-allowed');
      expect(opened).toEqual([]);
    },
  );

  it('webcal is HTTPS', () => expect(allowedUrl('webcal://escola.example/a.ics').href).toBe('https://escola.example/a.ics'));

  it('a public name that points inside is refused, even when only one of its addresses does', async () => {
    const { opened, options } = network({ 'https://trap.example/a.ics': {} }, { 'trap.example': ['93.184.216.34', '169.254.169.254'] });
    expect(await problemOf(fetchPublic('https://trap.example/a.ics', {}, options))).toBe('not-allowed');
    expect(opened).toEqual([]);
  });

  it('every redirect is checked, and there are at most 3', async () => {
    const to = (location: string) => ({ status: 302, headers: { location } });
    const { opened, options } = network(
      {
        'https://a.example/1': to('/2'),
        'https://a.example/2': to('https://b.example/3'),
        'https://b.example/3': to('https://b.example/4'),
        'https://b.example/4': { body: ICS },
        'https://c.example/1': to('https://inside.example/a'),
        'https://c.example/2': to('http://a.example/2'),
        'https://loop.example/': to('/'),
      },
      { 'inside.example': ['10.0.0.8'] },
    );
    expect((await fetchPublic('https://a.example/1', {}, options)).body).toBe(ICS);
    expect(await problemOf(fetchPublic('https://c.example/1', {}, options))).toBe('not-allowed');
    expect(await problemOf(fetchPublic('https://c.example/2', {}, options))).toBe('not-allowed');
    opened.length = 0;
    expect(await problemOf(fetchPublic('https://loop.example/', {}, options))).toBe('unreachable');
    expect(opened).toHaveLength(4);
  });

  it('a file over 5 MB stops, with or without a declared size', async () => {
    const megabyte = Buffer.alloc(1024 * 1024, 'a');
    const { options } = network({
      'https://a.example/declared': { headers: { 'content-length': String(MAX_BYTES + 1) } },
      'https://a.example/silent': { body: Array.from({ length: 6 }, () => megabyte) },
    });
    expect(await problemOf(fetchPublic('https://a.example/declared', {}, options))).toBe('too-large');
    expect(await problemOf(fetchPublic('https://a.example/silent', {}, options))).toBe('too-large');
  });

  it('stops after 10 seconds', async () => {
    const abort = new AbortController();
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(abort.signal);
    const request = ((_url: URL, { signal }: { signal: AbortSignal }) => {
      const req = Object.assign(new EventEmitter(), { end: () => undefined, destroy: () => undefined });
      signal.addEventListener('abort', () => req.emit('error', new Error('aborted')));
      return req;
    }) as unknown as NonNullable<FetchOptions['request']>;
    const answer = problemOf(fetchPublic('https://slow.example/a.ics', {}, { request }));
    abort.abort();
    expect(await answer).toBe('unreachable');
    expect(timeout).toHaveBeenCalledWith(10_000);
    timeout.mockRestore();
  });

  it('an error never carries the address', async () => {
    const { options } = network({});
    await expect(fetchPublic('https://escola.example/secret-token.ics', {}, options)).rejects.toThrow(/^The calendar could not be read: unreachable\.$/);
  });
});

describe('link of a published calendar', () => {
  it('reads again only when it changed', async () => {
    const page = (headers: Record<string, string>) => (headers['if-none-match'] === '"1"' ? { status: 304 } : { headers: { etag: '"1"' }, body: ICS });
    const source = new LinkCalendarSource(network({ 'https://escola.example/a.ics': page }).options);
    const request = { secret: 'https://escola.example/a.ics', providerId: null, from: '2026-12-01', to: '2027-01-31' };
    const first = await source.read({ ...request, cursor: {} });
    expect(first).toMatchObject({ kind: 'all', events: [{ when: { start: '2026-12-28T13:00:00Z' } }], cursor: { etag: '"1"' } });
    expect(await source.read({ ...request, cursor: first.cursor })).toEqual({ kind: 'same', cursor: { etag: '"1"' } });
  });

  it('a page and a missing file are not calendars', async () => {
    const source = new LinkCalendarSource(network({ 'https://a.example/': { body: '<html>' }, 'https://a.example/gone': { status: 404 } }).options);
    expect(await problemOf(source.check('https://a.example/'))).toBe('not-a-calendar');
    expect(await problemOf(source.check('https://a.example/gone'))).toBe('unreachable');
  });
});
