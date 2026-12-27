// A creation sent again after a lost answer does not make a second item (DIV-2084, RNF-CQRS-DISP-001): the same body
// goes with the same `Idempotency-Key`, and the service answers with what it had made.
import { HttpError, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { createHttpHousehold } from '../src/adapters/outbound/http-household.ts';
import { createHttpLibraryGateway } from '../src/adapters/outbound/http-library-gateway.ts';

const context: Record<string, unknown> = {
  GetMyContext: { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } },
  ListFamilyMembers: { items: [{ memberId: 'm-1', displayName: 'Guilherme', kind: 'adult', status: 'active' }], nextToken: null },
};
const workout = { name: 'Peito', exercises: [{ exerciseId: 'leg-press', sets: [{ reps: 12 }] }] };
const plan = { name: 'ABC', model: 'cycle' as const, cycle: [{ workoutId: 'w-9' }] };
const exercise = { name: 'Remada no banco', primaryMuscles: ['back'], secondaryMuscles: [], equipment: 'dumbbell_pair', logType: 'weight_reps' } as const;

/** The service does every command; the answers of the names in `lose` do not arrive. */
function service() {
  const lose = new Set<string>();
  const calls: HttpRequest[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      const name = request.path.split('/').pop()!;
      if (name in context) return { status: 200, headers: new Headers(), data: context[name] as T, correlationId: 'c' };
      calls.push(request);
      if (lose.has(name)) throw new HttpError({ kind: 'network', correlationId: 'c' });
      return { status: 200, headers: new Headers(), data: { status: 'completed', aggregateId: 'x-1', result: { workoutIds: ['w-2'], planId: null } } as T, correlationId: 'c' };
    },
  };
  return { gateway: createHttpLibraryGateway(http, createHttpHousehold(http)), lose, keysOf: (name: string) => calls.filter((c) => c.path.endsWith(`/${name}`)).map((c) => c.idempotencyKey) };
}

describe('Creations sent again after a lost answer (DIV-2084)', () => {
  const creations = [
    ['CreateWorkout', (g) => g.createWorkout('m-1', workout)],
    ['SetWorkoutPlan', (g) => g.setWorkoutPlan('m-1', plan)],
    ['CopyWorkout', (g) => g.copyWorkout('workout', 'w-9', 'm-2')],
    ['CreateCustomExercise', (g) => g.createCustomExercise(exercise)],
  ] as ReadonlyArray<readonly [string, (g: ReturnType<typeof service>['gateway']) => Promise<unknown>]>;

  it.each(creations)('%s keeps its key until it is answered, and the same one asked again after that is another', async (name, create) => {
    const { gateway, lose, keysOf } = service();
    lose.add(name);
    await expect(create(gateway)).rejects.toThrow();
    lose.clear();
    await create(gateway);
    await create(gateway);
    const [lost, again, another] = keysOf(name);
    expect(lost).toBeTruthy();
    expect(again).toBe(lost);
    expect(another).not.toBe(lost);
  });

  it('[RF-SAU-TREINO-010] C09 the new plan whose answer was lost keeps its key when its first workout is saved again', async () => {
    const { gateway, lose, keysOf } = service();
    lose.add('SetWorkoutPlan');
    await expect(gateway.setWorkoutPlan('m-1', plan)).rejects.toThrow();
    lose.clear();
    await gateway.updateWorkout('w-9', workout);
    await gateway.setWorkoutPlan('m-1', plan);
    const [lost, again] = keysOf('SetWorkoutPlan');
    expect(again).toBe(lost);
  });

  it('another body is another creation', async () => {
    const { gateway, lose, keysOf } = service();
    lose.add('CreateWorkout');
    await expect(gateway.createWorkout('m-1', workout)).rejects.toThrow();
    await expect(gateway.createWorkout('m-1', { ...workout, name: 'Costas' })).rejects.toThrow();
    expect(new Set(keysOf('CreateWorkout')).size).toBe(2);
  });

  it('after what may have undone it, the same body is a new creation', async () => {
    const { gateway, lose, keysOf } = service();
    lose.add('CreateWorkout').add('SetWorkoutPlan');
    await expect(gateway.createWorkout('m-1', workout)).rejects.toThrow();
    await expect(gateway.setWorkoutPlan('m-1', plan)).rejects.toThrow();
    lose.clear();
    await gateway.deleteWorkout('w-9');
    await gateway.createWorkout('m-1', workout);
    await gateway.setWorkoutPlan('m-1', plan);
    expect(new Set(keysOf('CreateWorkout')).size).toBe(2);
    expect(new Set(keysOf('SetWorkoutPlan')).size).toBe(2);
  });
});
