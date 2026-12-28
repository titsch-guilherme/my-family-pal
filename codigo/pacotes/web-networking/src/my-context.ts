// The signed-in person's context (QRY-GetMyContext), read by every module that needs the family. Right after "Criar família"
// or an accepted invite the projection may still answer without the family: the read waits for the version of the account
// that command wrote on the same client (ADR-0078), so no module takes that answer for "no family".

import type { HttpClient } from './http-client.ts';
import { query } from './cqrs.ts';
import { readYourWritesOf } from './read-your-writes.ts';

/** `T`: the fields the module reads. */
export const readMyContext = <T extends object>(http: HttpClient, signal?: AbortSignal): Promise<T> =>
  readYourWritesOf(http).readOwn<T & { readonly userId?: string }>(
    (context) => context.userId,
    (minVersion) => query(http, { service: 'family', name: 'GetMyContext', params: minVersion === undefined ? {} : { minVersion }, ...(signal ? { signal } : {}) }),
    signal,
  );
