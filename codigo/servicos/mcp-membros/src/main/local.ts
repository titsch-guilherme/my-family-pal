import { UnauthorizedError } from '@mfp/service-kit/errors';
import { assertLocalEnv } from '@mfp/service-kit/local';
import { MemoryMemberStore } from '../adapters/outbound/memory/memory-member-store.ts';
import type { MemberAuthenticator } from '../ports/member-authenticator.ts';
import type { AppParts } from './app.ts';
import type { Config } from './config.ts';

/** Token of a local run: the id of a person of the local services, such as `Bearer guilherme`, and the connection after a dot. */
const localAuthenticator = (clientId: string, clientName: string): MemberAuthenticator => ({
  authenticate: (authorization) => {
    const [, personId, connectionId = 'local'] = /^Bearer (\w+)(?:\.(\w+))?$/.exec(authorization ?? '') ?? [];
    return personId ? Promise.resolve({ personId, clientId, clientName, connectionId, signedInAt: new Date() }) : Promise.reject(new UnauthorizedError());
  },
});

/** The local services read who it is from a header, because there is no authorizer in front of them. */
const localFetch: NonNullable<AppParts['fetcher']> = (url, init) => {
  const headers = new Headers(init.headers);
  const userId = headers.get('authorization')?.replace('Bearer ', '') ?? '';
  headers.set('x-dev-actor', JSON.stringify({ userId }));
  return fetch(url, { ...init, headers });
};

/** Everyone has the access, in the family they are in. */
const localAccess = (apiBaseUrl: string): AppParts['access'] => ({
  check: async ({ personId }) => {
    const response = await localFetch(`${apiBaseUrl}/api/family/v1/queries/GetMyContext`, { headers: { authorization: `Bearer ${personId}` } });
    const { family } = (await response.json()) as { readonly family?: { readonly familyId: string } | null };
    return family ? { state: 'granted', familyId: family.familyId } : { state: 'not_granted' };
  },
});

/** Local composition (ADR-0067): `server.ts` and the tests. Everyone has the access, and nothing is paused. */
export const createLocalParts = (config: Config): AppParts => {
  assertLocalEnv(config.env);
  return {
    authenticator: localAuthenticator(Object.keys(config.clients)[0] as string, Object.values(config.clients)[0]?.name as string),
    access: localAccess(config.apiBaseUrl),
    controls: { read: () => Promise.resolve({ paused: false, levels: {} }) },
    tokens: { issue: ({ personId }) => Promise.resolve(personId) },
    store: new MemoryMemberStore(),
    records: { write: () => Promise.resolve() },
    fetcher: localFetch,
  };
};
