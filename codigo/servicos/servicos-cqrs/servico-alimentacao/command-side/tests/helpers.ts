import { Headers, type ProblemDetails } from '@mfp/contracts';
import { MemoryDirectory } from '../src/adapters/outbound/memory/memory-directory.ts';
import { MemoryBaseCatalog, MemoryWriteStore } from '../src/adapters/outbound/memory/memory-write-store.ts';
import type { DirectoryMember, FamilyDirectory } from '../src/ports/directory.ts';
import type { BaseFood } from '../src/domain/food.ts';
import { buildApp } from '../src/main/app.ts';
import type { Config } from '../src/main/config.ts';
import { createLocalContainer as createContainer, seedBaseFoods } from '../src/main/local.ts';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';

export const FAMILY = '01JF8Y0000000000000000FAM1';
export const OTHER_FAMILY = '01JF8Y0000000000000000FAM2';
export const KEY = '0e5a3f5e-6c1a-4f7e-9a0e-3b1f0f1d2c3b';
export const NOW = new Date('2026-12-08T12:00:00.000Z');

export const testConfig: Config = {
  env: 'test',
  store: 'memory',
  tableName: undefined,
  port: 0,
  version: 'test',
  logLevel: 'silent',
  pseudonymSecret: 'test-secret',
  readTableName: undefined,
};

/** Synthetic people of the example family (ART-DADOS-EXEMPLO): two adults and a dependent with an account. */
export const PEOPLE = {
  guilherme: { userId: 'U-GUILHERME', role: 'admin' },
  marina: { userId: 'U-MARINA', role: 'member' },
  lia: { userId: 'U-LIA', role: 'dependent' },
  outsider: { userId: 'U-OUTSIDER', role: null },
} as const;
export type Person = (typeof PEOPLE)[keyof typeof PEOPLE];

/** Members of the example family in the service's directory (projection of the identity events). */
export const MEMBERS = { guilherme: 'M-GUILHERME', marina: 'M-MARINA', lia: 'M-LIA', theo: 'M-THEO' } as const;

const member = (memberId: string, kind: 'adult' | 'dependent', role: 'admin' | 'member' | null, userId: string | null): DirectoryMember => ({
  memberId,
  kind,
  role,
  userId,
  status: 'active',
  updatedAt: '2026-12-01T00:00:00.000Z',
});

/** Guilherme (admin) and Marina (adult), Lia (dependent with an account) and Theo (dependent without one). */
export const exampleDirectory = (): FamilyDirectory => ({
  familyId: FAMILY,
  members: [
    member(MEMBERS.guilherme, 'adult', 'admin', PEOPLE.guilherme.userId),
    member(MEMBERS.marina, 'adult', 'member', PEOPLE.marina.userId),
    member(MEMBERS.lia, 'dependent', null, PEOPLE.lia.userId),
    member(MEMBERS.theo, 'dependent', null, null),
  ],
});

export const devActor = (userId = 'user-1', memberships: Record<string, string> = { [FAMILY]: 'admin' }): string =>
  JSON.stringify({ userId, memberships });

export const commandUrl = (name: string) => `/api/${SERVICE_SLUG}/v${API_MAJOR}/commands/${name}`;

export interface Reply<T = Record<string, unknown>> {
  readonly status: number;
  readonly body: { result: T; aggregateId?: string } & ProblemDetails;
}

/** Command-side app over the memory store, the synthetic base catalog and deterministic ids. */
export const makeHarness = async (baseFoods: BaseFood[] = seedBaseFoods(), now: Date = NOW) => {
  const store = new MemoryWriteStore();
  const directory = new MemoryDirectory([exampleDirectory()]);
  let seq = 0;
  let keySeq = 0;
  const container = await createContainer(testConfig, {
    store,
    baseCatalog: new MemoryBaseCatalog(baseFoods),
    directory,
    clock: { now: () => new Date(now) },
    ids: { next: () => `ID${String(++seq).padStart(24, '0')}` },
  });
  const app = buildApp(container);
  const send = async <T = Record<string, unknown>>(who: Person, name: string, payload: object, headers: Record<string, string> = {}): Promise<Reply<T>> => {
    const res = await app.inject({
      method: 'POST',
      url: commandUrl(name),
      headers: { 'x-dev-actor': devActor(who.userId, who.role ? { [FAMILY]: who.role } : {}), [Headers.idempotencyKey]: `key-${String(++keySeq).padStart(8, '0')}`, ...headers },
      payload,
    });
    return { status: res.statusCode, body: res.json() };
  };
  const ok = async <T = Record<string, unknown>>(who: Person, name: string, payload: object): Promise<T> => {
    const reply = await send<T>(who, name, payload);
    if (reply.status !== 200) throw new Error(`${name} -> ${reply.status} ${JSON.stringify(reply.body)}`);
    return reply.body.result;
  };
  const food = (foodId: string) => store.records.get(`${FAMILY}#food#${foodId}`)?.data as Record<string, unknown> | undefined;
  const eventTypes = () => store.outbox.map((e) => e.type.replace(/^mfp\.nutrition\.|\.v1$/g, ''));
  return { app, store, directory, send, ok, food, eventTypes };
};

export const BOLO = {
  familyId: FAMILY,
  name: 'Pão da padaria da esquina',
  state: 'solid',
  basis: { kind: 'per100' },
  values: { kcal: 259, proteinG: 8, carbsG: 50, fatG: 3 },
  measures: [{ kind: 'serving', baseAmount: 50 }],
} as const;
