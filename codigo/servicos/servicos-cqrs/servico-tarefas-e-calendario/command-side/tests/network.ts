import type { LookupAddress } from 'node:dns';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import type { FetchOptions, Resolver } from '../src/adapters/outbound/calendars/public-fetch.ts';

type Page = { readonly status?: number; readonly headers?: Record<string, string>; readonly body?: string | Buffer[] };

/** A network with one page per address. It resolves each name through the `lookup` of the request, as Node does. */
export const network = (pages: Record<string, Page | ((headers: Record<string, string>) => Page)>, dns: Record<string, string[]> = {}) => {
  const opened: string[] = [];
  const resolve: Resolver = (host) => Promise.resolve((dns[host] ?? ['93.184.216.34']).map((address): LookupAddress => ({ address, family: address.includes(':') ? 6 : 4 })));
  const request = ((url: URL, options: { headers: Record<string, string>; lookup: (h: string, o: object, cb: (e: Error | null, a: string) => void) => void }, onResponse: (r: PassThrough) => void) => {
    const req = Object.assign(new EventEmitter(), { end: () => undefined, destroy: () => undefined });
    const answer = (error?: Error | null) => {
      if (error) return void req.emit('error', error);
      opened.push(url.href);
      const page = pages[url.href];
      if (!page) return void req.emit('error', new Error(`refused ${url.href}`));
      const { status = 200, headers = {}, body = '' } = typeof page === 'function' ? page(options.headers) : page;
      const response = Object.assign(new PassThrough(), { statusCode: status, headers });
      onResponse(response);
      for (const chunk of [body].flat()) response.write(chunk);
      response.end();
    };
    if (/^[\d.]+$|^\[/.test(url.hostname)) answer();
    else options.lookup(url.hostname, {}, answer);
    return req;
  }) as unknown as NonNullable<FetchOptions['request']>;
  return { opened, options: { resolve, request } satisfies FetchOptions };
};
