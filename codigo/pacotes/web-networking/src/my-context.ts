// The signed-in person's context (QRY-GetMyContext), read by every module that needs the family. Right after "Criar família"
// or an accepted invite the projection may still answer without the family: the read waits for the version of the account
// that command wrote on the same client (ADR-0078), so no module takes that answer for "no family".

import type { HttpClient } from './http-client.ts';
import { query } from './cqrs.ts';
import { readYourWritesOf } from './read-your-writes.ts';

/** The account of the last context read through each client: once known, its first read already carries the version. */
const accounts = new WeakMap<HttpClient, string>();

/** `T`: the fields the module reads. */
export async function readMyContext<T extends object>(http: HttpClient, signal?: AbortSignal): Promise<T> {
  type Context = T & { readonly userId?: string };
  const written = readYourWritesOf(http);
  const read = (minVersion: number | undefined): Promise<Context> =>
    query(http, { service: 'family', name: 'GetMyContext', params: minVersion === undefined ? {} : { minVersion }, ...(signal ? { signal } : {}) });
  const known = accounts.get(http);
  if (known !== undefined && written.minVersion(known) !== undefined) {
    const context = await written.read(known, read, signal);
    if (context.userId === known) return context;
  }
  const context = await written.readOwn<Context>((answer) => answer.userId, read, signal);
  if (context.userId !== undefined) accounts.set(http, context.userId);
  return context;
}
