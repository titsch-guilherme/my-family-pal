// Opens an address written by a person without ever reaching the inside of the network (RNF-SEG-022): HTTPS on port 443,
// public addresses only, checked on the address the connection uses, also on each redirect; 10 s, 5 MB, 3 redirects.
import { lookup as dnsLookup, type LookupAddress } from 'node:dns';
import { request as httpsRequest, type RequestOptions } from 'node:https';
import type { IncomingMessage } from 'node:http';
import { BlockList, isIP, type LookupFunction } from 'node:net';
import { SourceError } from '../../../ports/calendar-source.ts';

export const MAX_BYTES = 5 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 10_000;

const inside = new BlockList();
for (const [net, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24],
  ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) inside.addSubnet(net, prefix, 'ipv4');
/** The internet is in 2000::/3; these parts of it are not, or carry an IPv4 address inside. */
for (const [net, prefix] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]] as const) inside.addSubnet(net, prefix, 'ipv6');
const internet = new BlockList();
internet.addSubnet('2000::', 3, 'ipv6');

export const isPublicAddress = (address: string): boolean => {
  const family = isIP(address);
  if (family === 4) return !inside.check(address, 'ipv4');
  return family === 6 && internet.check(address, 'ipv6') && !inside.check(address, 'ipv6');
};

export type Resolver = (hostname: string) => Promise<ReadonlyArray<LookupAddress>>;

export interface FetchOptions {
  readonly resolve?: Resolver;
  /** Tests: another way to open the connection. */
  readonly request?: typeof httpsRequest;
}

export interface Fetched {
  readonly status: number;
  readonly headers: IncomingMessage['headers'];
  readonly body: string;
}

/** The address, when it may be opened. `webcal` is HTTPS (RN-TAR-AGENDA-004). */
export const allowedUrl = (link: string, base?: URL): URL => {
  const url = URL.parse(link.replace(/^webcal:/i, 'https:'), base);
  if (!url || url.protocol !== 'https:' || (url.port !== '' && url.port !== '443') || url.username || url.password) throw new SourceError('not-allowed');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (isIP(host) ? !isPublicAddress(host) : !host.includes('.')) throw new SourceError('not-allowed');
  return url;
};

const systemResolver: Resolver = (hostname) =>
  new Promise((done, fail) => {
    dnsLookup(hostname, { all: true }, (error, addresses) => (error ? fail(error) : done(addresses)));
  });

/** The connection goes to an address that was checked: resolving the name again could give another one. */
const checkedLookup =
  (resolve: Resolver): LookupFunction =>
  (hostname, options, callback) => {
    resolve(hostname).then(
      (addresses) => {
        const [first] = addresses;
        if (!first || addresses.some(({ address }) => !isPublicAddress(address))) callback(new SourceError(first ? 'not-allowed' : 'unreachable'), '');
        else if (options.all) callback(null, [...addresses]);
        else callback(null, first.address, first.family);
      },
      () => callback(new SourceError('unreachable'), ''),
    );
  };

const open = (url: URL, headers: Readonly<Record<string, string>>, signal: AbortSignal, { resolve = systemResolver, request = httpsRequest }: FetchOptions): Promise<Fetched> =>
  new Promise((done, fail) => {
    const options: RequestOptions = { method: 'GET', headers: { ...headers, 'accept-encoding': 'identity', 'user-agent': 'my-family-pal-calendar/1' }, lookup: checkedLookup(resolve), signal, agent: false };
    const req = request(url, options, (response) => {
      const chunks: Buffer[] = [];
      let size = 0;
      const stop = (problem: SourceError) => {
        fail(problem);
        req.destroy();
      };
      if (Number(response.headers['content-length'] ?? 0) > MAX_BYTES) return stop(new SourceError('too-large'));
      response.on('data', (chunk: Buffer) => {
        size += chunk.length;
        if (size > MAX_BYTES) stop(new SourceError('too-large'));
        else chunks.push(chunk);
      });
      response.on('error', fail);
      response.on('end', () => done({ status: response.statusCode ?? 0, headers: response.headers, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('error', fail);
    req.end();
  });

/** @throws SourceError, never with the address in the message. */
export const fetchPublic = async (link: string, headers: Readonly<Record<string, string>> = {}, options: FetchOptions = {}): Promise<Fetched> => {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let url = allowedUrl(link);
  try {
    for (let redirects = 0; ; redirects += 1) {
      const answer = await open(url, headers, signal, options);
      const { location } = answer.headers;
      if (![301, 302, 303, 307, 308].includes(answer.status) || !location) return answer;
      if (redirects >= MAX_REDIRECTS) throw new SourceError('unreachable');
      url = allowedUrl(location, url);
    }
  } catch (error) {
    throw error instanceof SourceError ? error : new SourceError('unreachable');
  }
};
