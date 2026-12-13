import { Headers, type ProblemDetails } from '@mfp/contracts';
import { expect } from 'vitest';
import type { FamilyDirectory } from '../src/domain/model.ts';
import { MemoryHealthRepository, MemoryMemberDirectory } from '../src/adapters/outbound/memory/memory-health-repository.ts';
import { buildApp } from '../src/main/app.ts';
import type { Config } from '../src/main/config.ts';
import { createContainer } from '../src/main/container.ts';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';
import { expectAnswerFollowsContract } from './answer-contract.ts';

/** "Today" of the prototypes (ART-DADOS-EXEMPLO): Tuesday, 8 December 2026. */
export const START = new Date('2026-12-08T12:00:00.000Z');
export const FAMILY = 'familia-guilherme';
export const OTHER_FAMILY = 'familia-outra';

export const testConfig: Config = {
  env: 'test',
  store: 'memory',
  tableName: undefined,
  port: 0,
  version: 'test',
  logLevel: 'silent',
  pseudonymSecret: 'test-secret',
  readTableName: undefined,
  seedSampleFamily: false,
};

export interface Persona {
  readonly userId: string;
  readonly memberId: string;
  readonly type?: 'user' | 'assistant' | 'admin' | 'system';
}

/** Sample family of the prototypes (synthetic): Guilherme admin, Marina adult, Lia dependent with a linked account, Theo dependent without one. */
export const PEOPLE = {
  guilherme: { userId: 'U-GUILHERME', memberId: 'guilherme' },
  marina: { userId: 'U-MARINA', memberId: 'marina' },
  lia: { userId: 'U-LIA', memberId: 'lia' },
  outsider: { userId: 'U-OUTSIDER', memberId: 'outsider' },
  system: { userId: 'system-scheduler', memberId: 'none', type: 'system' },
} as const satisfies Record<string, Persona>;
export const THEO = 'theo';

const at = '2026-12-01T00:00:00.000Z';
export const DIRECTORY: FamilyDirectory = {
  familyId: FAMILY,
  members: [
    { memberId: 'guilherme', kind: 'adult', role: 'admin', userId: 'U-GUILHERME', status: 'active', updatedAt: at },
    { memberId: 'marina', kind: 'adult', role: 'member', userId: 'U-MARINA', status: 'active', updatedAt: at },
    { memberId: 'lia', kind: 'dependent', role: null, userId: 'U-LIA', status: 'active', updatedAt: at },
    { memberId: THEO, kind: 'dependent', role: null, userId: null, status: 'active', updatedAt: at },
  ],
};
const OTHER: FamilyDirectory = {
  familyId: OTHER_FAMILY,
  members: [{ memberId: 'outsider', kind: 'adult', role: 'admin', userId: 'U-OUTSIDER', status: 'active', updatedAt: at }],
};

export const commandUrl = (name: string) => `/api/${SERVICE_SLUG}/v${API_MAJOR}/commands/${name}`;

export interface Reply<T = Record<string, unknown>> {
  readonly status: number;
  readonly body: { result: T; aggregateId?: string } & ProblemDetails & { code?: string };
}

/** A set of a base exercise (ids of ART-EXERCICIOS). */
export const EX = {
  bench: 'barbell-bench-press',
  row: 'barbell-bent-over-row',
  pullover: 'dumbbell-pullover',
  plank: 'plank',
  pullUp: 'pull-up',
  squat: 'back-squat',
  curl: 'barbell-curl',
  pushdown: 'triceps-rope-pushdown',
  oneArmRow: 'one-arm-dumbbell-row',
  inclinePress: 'incline-dumbbell-press',
  running: 'running',
} as const;

/** Command-side app over the memory adapters and a controllable clock. */
export const makeHarness = async () => {
  const repo = new MemoryHealthRepository();
  const directory = new MemoryMemberDirectory([DIRECTORY, OTHER]);
  const clock = { current: new Date(START), now: () => new Date(clock.current) };
  let seq = 0;
  let keySeq = 0;
  /** Extra headers of every request (e.g. `x-time-zone`). */
  const headers: Record<string, string> = {};
  const container = await createContainer(testConfig, {
    repo,
    directory,
    clock,
    ids: { next: () => `01ID${String(++seq).padStart(22, '0')}` },
  });
  const app = buildApp(container);

  const send = async <T = Record<string, unknown>>(who: Persona, name: string, body: object, key?: string): Promise<Reply<T>> => {
    const res = await app.inject({
      method: 'POST',
      url: commandUrl(name),
      headers: {
        'x-dev-actor': JSON.stringify({ userId: who.userId, memberships: { [FAMILY]: 'member' }, type: who.type ?? 'user' }),
        [Headers.idempotencyKey]: key ?? `key-${String(++keySeq).padStart(6, '0')}`,
        ...headers,
      },
      payload: { familyId: FAMILY, ...body },
    });
    const reply = { status: res.statusCode, body: res.json() };
    if (reply.status === 200) expectAnswerFollowsContract(name, reply.body);
    return reply;
  };

  const ok = async <T = Record<string, unknown>>(who: Persona, name: string, body: object, key?: string): Promise<T> => {
    const reply = await send<T>(who, name, body, key);
    expect(reply.status, `${name}: ${JSON.stringify(reply.body)}`).toBe(200);
    return reply.body.result;
  };

  /** Id of the aggregate a command created (`CommandAccepted.aggregateId`, DEC-050). */
  const created = async (who: Persona, name: string, body: object, key?: string): Promise<string> => {
    const reply = await send(who, name, body, key);
    expect(reply.status, `${name}: ${JSON.stringify(reply.body)}`).toBe(200);
    expect(reply.body.aggregateId, `${name}: aggregateId`).toEqual(expect.any(String));
    return reply.body.aggregateId as string;
  };

  /** Problem code of a refused command (and its status). */
  const refused = async (who: Persona, name: string, body: object, status = 422): Promise<string | undefined> => {
    const reply = await send(who, name, body);
    expect(reply.status, `${name}: ${JSON.stringify(reply.body)}`).toBe(status);
    return reply.body.code;
  };

  const doc = <T = Record<string, unknown>>(kind: string, id: string): T | undefined =>
    repo.docs.get(`${FAMILY}|${kind}|${id}`) as T | undefined;
  const events = () => repo.outbox.map((e) => e.type.replace(/^mfp\.health\.|\.v1$/g, ''));
  const lastEvent = () => repo.outbox.at(-1);

  /** "Treino A — Peito e tríceps" of a member: bench 4 × 10 @ 60 kg and triceps pushdown 3 × 12. */
  const workoutA = (memberId: string, who: Persona = PEOPLE.guilherme) =>
    created(who, 'CreateWorkout', {
      memberId,
      name: 'Treino A — Peito e tríceps',
      exercises: [
        { exerciseId: EX.bench, sets: Array.from({ length: 4 }, () => ({ reps: 10, loadKg: 60 })) },
        { exerciseId: EX.pushdown, sets: Array.from({ length: 3 }, () => ({ reps: 12, loadKg: 20 })) },
      ],
    });

  const simpleWorkout = (memberId: string, name: string, exerciseId: string = EX.bench, who: Persona = PEOPLE.guilherme) =>
    created(who, 'CreateWorkout', {
      memberId,
      name,
      exercises: [{ exerciseId, sets: [{ reps: 10, loadKg: 40 }, { reps: 10, loadKg: 40 }] }],
    });

  return { app, repo, directory, clock, headers, send, ok, created, refused, doc, events, lastEvent, workoutA, simpleWorkout };
};

export type Harness = Awaited<ReturnType<typeof makeHarness>>;

export const minutes = (n: number) => n * 60 * 1000;
export const iso = (date: Date) => date.toISOString();
