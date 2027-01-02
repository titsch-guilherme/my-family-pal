// The HTTP adapter of the library over the DEC-050 health contract: CopyWorkout answers the copies in
// `result.workoutIds` / `result.planId` (it used to answer `createdIds`, so the copy looked empty), and the commands that
// create an aggregate answer its id in `aggregateId`.
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpLibraryGateway } from '../src/adapters/outbound/http-library-gateway.ts';
import { deviceTimeZone } from '../src/adapters/outbound/local-date.ts';
import { createQueryKeptMuscles } from '../src/adapters/outbound/query-kept-muscles.ts';
import { createLibraryUseCases } from '../src/application/library-use-cases.ts';
import type { KeptMuscles } from '../src/domain/library-gateway.ts';
import { expectCommandsFollowContract, expectTimeZoneOnHealthCalls, recordingHttp } from './health-contract.ts';

function fakeHttp(answers: Record<string, unknown>) {
  const calls: HttpRequest[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      calls.push(request);
      const name = request.path.split('/').pop()!;
      if (!(name in answers)) throw new Error(`unexpected ${request.path}`);
      return { status: 200, headers: new Headers(), data: answers[name] as T, correlationId: 'c' };
    },
  };
  return { http, calls };
}

const context = {
  GetMyContext: { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } },
  ListFamilyMembers: { items: [{ memberId: 'm-1', displayName: 'Guilherme', kind: 'adult', status: 'active' }], nextToken: null },
};

describe('HTTP library gateway (DEC-050)', () => {
  it('CopyWorkout returns the copied workouts and plan', async () => {
    const { http, calls } = fakeHttp({ ...context, CopyWorkout: { status: 'completed', aggregateId: 'w-copy-1', result: { workoutIds: ['w-copy-1', 'w-copy-2'], planId: 'p-copy' } } });
    const gateway = createHttpLibraryGateway(http, createHttpHousehold(http));
    expect(await gateway.copyWorkout('plan', 'p-1', 'm-2')).toEqual({ workoutIds: ['w-copy-1', 'w-copy-2'], planId: 'p-copy' });
    expect(calls.at(-1)?.body).toMatchObject({ familyId: 'f-1', scope: 'plan', sourceId: 'p-1', targetMemberId: 'm-2' });
  });

  it('CreateWorkout returns the workout id from aggregateId', async () => {
    const { http } = fakeHttp({ ...context, CreateWorkout: { status: 'completed', aggregateId: 'w-9' } });
    const gateway = createHttpLibraryGateway(http, createHttpHousehold(http));
    expect(await gateway.createWorkout('m-1', { name: 'Pernas 1', exercises: [{ exerciseId: 'leg-press', sets: [{ reps: 12 }] }] })).toEqual({ workoutId: 'w-9' });
  });

  it('countWorkoutsUsing asks only for the members the viewer sees, and fails when a list cannot be read (DIV-2018)', async () => {
    const members = ['m-1', 'm-2'].map((memberId) => ({ memberId, displayName: memberId, kind: 'adult', status: 'active' }));
    const counting = (kind: string, unavailable: boolean) => {
      const { http } = fakeHttp({
        GetMyContext: { family: { familyId: 'f-1', memberId: 'm-1', kind } },
        ListFamilyMembers: { items: members.map((m) => (m.memberId === 'm-1' ? { ...m, kind } : m)), nextToken: null },
        ListWorkouts: { items: [{ workoutId: 'w-1' }], nextToken: null },
        GetWorkout: { workoutId: 'w-1', exercises: [{ exerciseId: 'x-1' }] },
      });
      const client: HttpClient = {
        request: <T>(request: HttpRequest) =>
          unavailable && request.path.endsWith('/ListWorkouts') && JSON.stringify(request).includes('m-2') ? Promise.reject(Object.assign(new Error('unavailable'), { status: 503 })) : http.request<T>(request),
      };
      return createHttpLibraryGateway(client, createHttpHousehold(client)).countWorkoutsUsing('x-1');
    };
    expect(await counting('adult', false)).toBe(2);
    expect(await counting('dependent', true)).toBe(1);
    await expect(counting('adult', true)).rejects.toMatchObject({ status: 503 });
  });
});

describe('The plan does not wait for the whole library (DIV-2931)', () => {
  const exercise = (exerciseId: string, primaryMuscles: string[]) => ({ exerciseId, name: exerciseId, primaryMuscles, secondaryMuscles: [], equipment: 'barbell', logType: 'weight_reps' });
  const overviewOf = (answers: Record<string, unknown>, kept?: KeptMuscles) => {
    const all: Record<string, unknown> = {
      ...context,
      GetWorkoutPlan: { active: null, next: null, inactivePlans: [] },
      ListWorkouts: { items: [{ workoutId: 'w-1' }], nextToken: null },
      GetWorkout: { workoutId: 'w-1', exercises: [{ exerciseId: 'barbell-bench-press' }, { exerciseId: 'x-family' }] },
      ...answers,
    };
    const { http, calls } = fakeHttp(all);
    const household = createHttpHousehold(http);
    const gateway = createHttpLibraryGateway(http, household);
    return { answers: all, uc: createLibraryUseCases(gateway, household, kept), gateway, names: () => calls.map((c) => c.path.split('/').pop()) };
  };

  it('[RF-SAU-TREINO-001] the muscles of the base exercises come from the catalog in the app, and only the ones of the family are asked for', async () => {
    const { uc, names } = overviewOf({ GetExercise: exercise('x-family', ['back']) });
    const { muscles } = await uc.planOverview('m-1');
    expect(muscles.get('barbell-bench-press')?.primaryMuscles).toEqual(['chest']);
    expect(muscles.get('x-family')?.primaryMuscles).toEqual(['back']);
    expect(names()).not.toContain('SearchExercises');
    expect(names().filter((n) => n === 'GetExercise')).toHaveLength(1);
  });

  it('[RF-SAU-TREINO-001] an exercise of the family that cannot be read does not keep the plan from showing', async () => {
    // Without an answer for GetExercise the client fails.
    const { muscles, workouts } = await overviewOf({}).uc.planOverview('m-1');
    expect(workouts.size).toBe(1);
    expect([...muscles.keys()]).toEqual(['barbell-bench-press']);
  });

  it('[RF-SAU-TREINO-001] an exercise of the family already read is not asked again when the plan is, and one that failed is', async () => {
    const { uc, names, answers } = overviewOf({});
    await uc.planOverview('m-1');
    answers.GetExercise = exercise('x-family', ['back']);
    const asked = () => names().filter((n) => n === 'GetExercise').length;
    const before = asked();
    expect((await uc.planOverview('m-1')).muscles.get('x-family')?.primaryMuscles).toEqual(['back']);
    expect((await uc.planOverview('m-1')).muscles.get('x-family')?.primaryMuscles).toEqual(['back']);
    expect(asked()).toBe(before + 1);
  });

  it('[RF-SAU-TREINO-001] the muscles changed here show in the plan, even while the service still answers with the old ones', async () => {
    const { uc } = overviewOf({ GetExercise: exercise('x-family', ['back']), UpdateCustomExercise: { commandId: 'c-1', status: 'accepted' } });
    await uc.planOverview('m-1');
    await uc.updateExercise('x-family', { name: 'x', primaryMuscles: ['chest'], secondaryMuscles: [], equipment: 'cable', logType: 'weight_reps' });
    expect((await uc.planOverview('m-1')).muscles.get('x-family')?.primaryMuscles).toEqual(['chest']);
  });

  it('[RF-SAU-TREINO-001] the muscles changed by the assistant show in the plan: what makes every query stale makes the kept ones stale too', async () => {
    const cache = new QueryClient();
    const { uc, answers, names } = overviewOf({ GetExercise: exercise('x-family', ['back']) }, createQueryKeptMuscles(cache));
    await uc.planOverview('m-1');
    answers.GetExercise = exercise('x-family', ['chest']);
    // A command of the module reads its own queries again, and not these.
    await cache.invalidateQueries({ queryKey: ['health-workouts'] });
    expect((await uc.planOverview('m-1')).muscles.get('x-family')?.primaryMuscles).toEqual(['back']);
    expect(names().filter((n) => n === 'GetExercise')).toHaveLength(1);
    // As `useEffectsOf` of the assistant does.
    await cache.invalidateQueries({ predicate: ({ queryKey }) => queryKey[0] !== 'assistant' });
    expect((await uc.planOverview('m-1')).muscles.get('x-family')?.primaryMuscles).toEqual(['chest']);
    cache.clear();
  });

  it('[RF-SAU-TREINO-001] a change whose answer was lost leaves nothing kept: the plan asks for the muscles until the read has settled', async () => {
    vi.useFakeTimers();
    try {
      const { uc, answers } = overviewOf({ GetExercise: exercise('x-family', ['back']) });
      const shown = async () => (await uc.planOverview('m-1')).muscles.get('x-family')?.primaryMuscles;
      expect(await shown()).toEqual(['back']);
      await expect(uc.updateExercise('x-family', { name: 'x', primaryMuscles: ['chest'], secondaryMuscles: [], equipment: 'cable', logType: 'weight_reps' })).rejects.toThrow();
      // The read model is still behind: what it says now is not kept.
      expect(await shown()).toEqual(['back']);
      answers.GetExercise = exercise('x-family', ['chest']);
      expect(await shown()).toEqual(['chest']);
      vi.advanceTimersByTime(20_001);
      expect(await shown()).toEqual(['chest']);
      answers.GetExercise = exercise('x-family', ['back']);
      expect(await shown()).toEqual(['chest']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('[RF-SAU-EXERCICIO-001] who opens the library while it downloads ahead gets the same download', async () => {
    const { uc, gateway, names } = overviewOf({ SearchExercises: { items: [exercise('push-up', ['chest'])], nextToken: null } });
    uc.warmLibrary('m-1');
    expect(await gateway.searchExercises({ memberId: 'm-1' })).toHaveLength(1);
    await gateway.searchExercises({ memberId: 'm-1' });
    expect(names().filter((n) => n === 'SearchExercises')).toHaveLength(1);
  });

  it('[RF-SAU-EXERCICIO-001] a download overtaken by a change in the library is not kept, and one that failed is asked again', async () => {
    const answers: Record<string, unknown> = { SearchExercises: { items: [], nextToken: null } };
    const { gateway, names } = overviewOf(answers);
    const before = gateway.searchExercises({ memberId: 'm-1' });
    gateway.forget();
    await before;
    await gateway.searchExercises({ memberId: 'm-1' });
    expect(names().filter((n) => n === 'SearchExercises')).toHaveLength(2);
    const failing = overviewOf({});
    await expect(failing.gateway.searchExercises({ memberId: 'm-1' })).rejects.toThrow();
    await expect(failing.gateway.searchExercises({ memberId: 'm-1' })).rejects.toThrow();
    expect(failing.names().filter((n) => n === 'SearchExercises')).toHaveLength(2);
  });
});

const accepted = (aggregateId: string, result?: unknown) => ({ status: 'completed', aggregateId, ...(result ? { result } : {}) });
const everyAnswer = {
  ...context,
  CreateCustomExercise: accepted('x-1'),
  UpdateCustomExercise: accepted('x-1'),
  DeleteCustomExercise: accepted('x-1'),
  SetExerciseVideo: accepted('x-1'),
  GetTrainingDefaults: { sets: 3, reps: 12, durationSeconds: 60, restSeconds: 90 },
  CreateWorkout: accepted('w-9'),
  UpdateWorkout: accepted('w-9'),
  DeleteWorkout: accepted('w-9'),
  CopyWorkout: accepted('w-copy-1', { workoutIds: ['w-copy-1'], planId: null }),
  SetWorkoutPlan: accepted('p-1'),
  GetWorkoutPlan: { active: null, next: null, inactivePlans: [] },
  ListWorkouts: { items: [], nextToken: null },
};

describe('HTTP library gateway follows the health contract', () => {
  it('every command body it sends is valid against codigo/contratos/health/commands', async () => {
    const { http, calls } = recordingHttp(everyAnswer);
    const gateway = createHttpLibraryGateway(http, createHttpHousehold(http));
    const exercise = { name: 'Remada no banco', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], equipment: 'dumbbell_pair', logType: 'weight_reps' } as const;
    await gateway.createCustomExercise({ ...exercise, duplicatedFrom: 'dumbbell-row' });
    await gateway.updateCustomExercise('x-1', { ...exercise, duplicatedFrom: 'dumbbell-row' });
    await gateway.deleteCustomExercise('x-1');
    await gateway.setExerciseVideo('x-1', 'https://youtu.be/abc123XYZ_0');
    await gateway.setExerciseVideo('x-1', null);
    const workout = {
      name: 'Puxar 1',
      exercises: [
        { exerciseId: 'dumbbell-pullover', sets: [{ reps: 12, loadKg: 14 }, { reps: 10, loadKg: 16 }], restSeconds: 90, supersetGroup: null },
        { exerciseId: 'plank', sets: [{ durationSeconds: 45 }], restSeconds: 60, supersetGroup: 1, note: 'sem arquear' },
      ],
    };
    await gateway.createWorkout('m-1', workout);
    await gateway.updateWorkout('w-9', { ...workout, estimatedMinutes: 50 });
    await gateway.deleteWorkout('w-9');
    await gateway.copyWorkout('workout', 'w-9', 'm-2');
    await gateway.setWorkoutPlan('m-1', { name: 'Plano A', model: 'cycle', cycle: [{ workoutId: 'w-9' }, { workoutId: null }] });
    // [RF-SAU-TREINO-006] C03: a rest day added to the plan as it was read, with its id and who built it (400 on dev).
    await gateway.setWorkoutPlan('m-1', { planId: 'p-1', createdBy: 'm-1', name: 'Plano A', model: 'cycle', cycle: [{ workoutId: 'w-9' }, { workoutId: null }] } as never, 'p-1');
    await gateway.setWorkoutPlan('m-1', { name: 'Semana', model: 'weekly', days: (['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((weekday) => (weekday === 'mon' ? { weekday, workoutId: 'w-9', time: '18:00' } : { weekday, workoutId: null })) }, 'p-1');
    const checked = expectCommandsFollowContract(calls);
    expect(new Set(checked)).toEqual(new Set(['CreateCustomExercise', 'UpdateCustomExercise', 'DeleteCustomExercise', 'SetExerciseVideo', 'CreateWorkout', 'UpdateWorkout', 'DeleteWorkout', 'CopyWorkout', 'SetWorkoutPlan']));
  });

  it('every health call carries X-Time-Zone with the device time zone, and family calls do not (DEC-120, B4)', async () => {
    const { http, calls } = recordingHttp(everyAnswer);
    const gateway = createHttpLibraryGateway(http, createHttpHousehold(http));
    await gateway.getWorkoutPlan('m-1');
    await gateway.listWorkouts('m-1');
    await gateway.getTrainingDefaults('m-1');
    await gateway.deleteWorkout('w-9');
    expectTimeZoneOnHealthCalls(calls, deviceTimeZone());
  });
});

describe('ADR-0076 biblioteca inteira no app e busca por relevância', () => {
  const item = (n: number, name: string, extra: Record<string, unknown> = {}) => ({ exerciseId: `e-${n}`, origin: 'base', name, primaryMuscles: ['chest'], equipment: 'barbell', logType: 'weight_reps', ...extra });

  it('[ADR-0076] baixa todas as páginas (antes parava em 100), busca no app e não baixa de novo a cada letra', async () => {
    const first = Array.from({ length: 100 }, (_, n) => item(n, `Exercício ${String(n).padStart(3, '0')}`));
    const pagesSeen: unknown[] = [];
    const calls: HttpRequest[] = [];
    const http: HttpClient = {
      async request<T>(request: HttpRequest) {
        calls.push(request);
        const name = request.path.split('/').pop()!;
        if (name !== 'SearchExercises') return { status: 200, headers: new Headers(), data: (context as Record<string, unknown>)[name] as T, correlationId: 'c' };
        const token = new URLSearchParams(request.path.split('?')[1] ?? '').get('nextToken') ?? (request as { query?: Record<string, string> }).query?.nextToken;
        pagesSeen.push(token ?? null);
        const data = pagesSeen.length === 1
          ? { items: first, nextToken: 'p2' }
          : { items: [item(100, 'Supino reto com barra', { synonyms: ['supino'], curated: true }), item(101, 'Arremesso de Peito Supino')], nextToken: null };
        return { status: 200, headers: new Headers(), data: data as T, correlationId: 'c' };
      },
    };
    const gateway = createHttpLibraryGateway(http, createHttpHousehold(http));
    expect(await gateway.searchExercises({ memberId: 'm-1', locale: 'pt-BR' })).toHaveLength(102);
    const found = await gateway.searchExercises({ memberId: 'm-1', locale: 'pt-BR', text: 'supno' });
    expect(found.map((e) => e.name)).toEqual(['Supino reto com barra', 'Arremesso de Peito Supino']);
    expect(pagesSeen).toHaveLength(2);
    expect(calls.filter((c) => c.path.includes('SearchExercises')).every((c) => !JSON.stringify(c).includes('supno'))).toBe(true);
  });

  it('[ADR-0076] criar, editar ou excluir um exercício da família baixa a lista de novo, também enquanto a leitura se atualiza', async () => {
    vi.useFakeTimers();
    try {
      let names = ['Remada baixa'];
      let downloads = 0;
      const http: HttpClient = {
        async request<T>(request: HttpRequest) {
          const name = request.path.split('?')[0]!.split('/').pop()!;
          if (name === 'SearchExercises') downloads++;
          const data = name === 'SearchExercises' ? { items: names.map((n, i) => item(i, n)), nextToken: null } : ((context as Record<string, unknown>)[name] ?? { aggregateId: 'e-9' });
          return { status: 200, headers: new Headers(), data: data as T, correlationId: 'c' };
        },
      };
      const gateway = createHttpLibraryGateway(http, createHttpHousehold(http));
      const list = async () => (await gateway.searchExercises({ memberId: 'm-1', locale: 'pt-BR' })).map((e) => e.name);
      const own = { name: 'Subida no caixote', primaryMuscles: [], secondaryMuscles: [], equipment: 'none', logType: 'reps' } as unknown as Parameters<typeof gateway.createCustomExercise>[0];
      await list();
      await gateway.createCustomExercise(own);
      // The first read after the command is still behind; the one a second later has the exercise.
      expect(await list()).toEqual(['Remada baixa']);
      names = ['Remada baixa', 'Subida no caixote'];
      await vi.advanceTimersByTimeAsync(1_000);
      expect(await list()).toEqual(names);
      // Settled: kept a minute again.
      await vi.advanceTimersByTimeAsync(20_000);
      await list();
      const settled = downloads;
      await vi.advanceTimersByTimeAsync(30_000);
      await list();
      expect(downloads).toBe(settled);
      await gateway.updateCustomExercise('e-9', own);
      await list();
      expect(downloads).toBe(settled + 1);
      names = ['Remada baixa'];
      await gateway.deleteCustomExercise('e-9');
      expect(await list()).toEqual(names);
    } finally {
      vi.useRealTimers();
    }
  });
});
