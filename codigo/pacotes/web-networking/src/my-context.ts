// The signed-in person's context (QRY-GetMyContext), read by every module that needs the family. Right after "Criar família"
// or an accepted invite the projection may still answer without the family: the read waits for the version of the account
// that command wrote on the same client (ADR-0078), so no module takes that answer for "no family".

import type { HttpClient } from './http-client.ts';
import { query } from './cqrs.ts';
import { readYourWritesOf } from './read-your-writes.ts';

/** The account of the last context read through each client: once known, its first read already carries the version. */
const accounts = new WeakMap<HttpClient, string>();

/** Said on the window, which every module of the page shares, even one that brings its own copy of this file. */
const MY_FAMILY = 'mfp:my-family';

export interface MyFamily {
  /** `null`: in no family. */
  readonly familyId: string | null;
  /** When the read that says it was asked (`performance.now()`). Without it, a command of this page put the person there. */
  readonly askedAt?: number;
}

/** Tells the page which family the person is in: the shell drops what is kept of another one (ADR-0038, DIV-2772). */
export const tellMyFamily = (family: MyFamily): void => void globalThis.dispatchEvent?.(new CustomEvent(MY_FAMILY, { detail: family }));

export function onMyFamily(listener: (family: MyFamily) => void): () => void {
  const heard = (event: Event) => listener((event as CustomEvent<MyFamily>).detail);
  globalThis.addEventListener(MY_FAMILY, heard);
  return () => globalThis.removeEventListener(MY_FAMILY, heard);
}

/** `T`: the fields the module reads. Whichever module reads it, the page learns of the family (`tellMyFamily`). */
export async function readMyContext<T extends object>(http: HttpClient, signal?: AbortSignal): Promise<T> {
  const askedAt = performance.now();
  const context: T & { readonly family?: { readonly familyId?: string } | null } = await readContext<T>(http, signal);
  if (!signal?.aborted && context.family !== undefined) tellMyFamily({ familyId: context.family?.familyId ?? null, askedAt });
  return context;
}

async function readContext<T extends object>(http: HttpClient, signal?: AbortSignal): Promise<T> {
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
