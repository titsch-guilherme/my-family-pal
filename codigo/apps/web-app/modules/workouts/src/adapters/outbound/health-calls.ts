// Calls to the health service shared by the library and the session gateways: X-Time-Zone (DEC-120) and the app's language on every call, and
// read-your-writes by document version (ADR-0078, DEC-900). A command answers `versions` as `<kind>/<id>`; each query
// sends back, in `versions`, the pairs of the kinds it reads (`HEALTH_READ_SCOPES` of the contracts, the same table the
// service waits by), and the service answers 409 `projection-behind` until its projection has them (`readMany` waits
// 1, 2, 4 and 8 s, then reads without). Both gateways get the same API client, so a write of one is waited for by the
// reads of the other.

import type { CommandAccepted } from '@mfp/contracts';
import { healthReadScope } from '@mfp/contracts/health/read-scopes.ts';
import { command, query, readYourWritesOf, versionsParam, type AggregateVersion, type HttpClient } from '@mfp/web-networking';
import type { Call } from '../../domain/household-gateway.ts';
import { withDevice } from './health-http-client.ts';
import type { HttpHousehold } from './http-household.ts';

export interface HealthCalls {
  get<T>(name: string, params: Record<string, string>, call?: Call): Promise<T>;
  send<T>(name: string, body: object, idempotencyKey?: string): Promise<CommandAccepted<T>>;
  /** Commands sent through this API client whose answer carried `versions` (the screens skip the waits by time after them). */
  versionedCommands(): number;
}

/** Per API client, like the versions themselves: both gateways of a page count into the same number. */
const versionedPerClient = new WeakMap<HttpClient, { count: number }>();
const versionedOf = (client: HttpClient) => {
  let counter = versionedPerClient.get(client);
  if (!counter) {
    counter = { count: 0 };
    versionedPerClient.set(client, counter);
  }
  return counter;
};

export function createHealthCalls(client: HttpClient, household: HttpHousehold): HealthCalls {
  const http = withDevice(client);
  const versions = readYourWritesOf(client);
  const versioned = versionedOf(client);
  return {
    async get<T>(name: string, params: Record<string, string>, call?: Call) {
      const familyId = await household.familyId(call);
      const { kinds } = healthReadScope(name);
      return versions.readMany(
        (aggregateId) => kinds.some((kind) => aggregateId.startsWith(`${kind}/`)),
        (pending: ReadonlyArray<AggregateVersion>) =>
          query<T>(http, {
            service: 'health',
            name,
            params: { familyId, ...params, ...(pending.length > 0 ? { versions: versionsParam(pending) } : {}) },
            ...(call?.signal ? { signal: call.signal } : {}),
          }),
        call?.signal,
      );
    },
    async send<T>(name: string, body: object, idempotencyKey?: string) {
      const accepted = await command<T>(http, { service: 'health', name, body: { familyId: await household.familyId(), ...body }, ...(idempotencyKey ? { idempotencyKey } : {}) });
      if (versions.record(accepted.versions)) versioned.count += 1;
      return accepted;
    },
    versionedCommands: () => versioned.count,
  };
}
