// The workout of the panel against the contracts of codigo/contratos/health.
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { createHttpWorkoutGateway } from '../src/adapters/outbound/http-workout-gateway.ts';
import { logged, type Workout } from '../src/domain/workout.ts';

const session = (memberId: string, lastActivityAt: string) => ({
  sessionId: `s-${memberId}`,
  memberId,
  workoutId: 'w1',
  workoutName: 'Puxar 1',
  startedAt: '2026-12-08T12:00:00.000Z',
  lastActivityAt,
  stale: false,
  revision: 7,
  pausedSeconds: 30,
  exercises: [
    { exerciseId: 'puxada', exerciseName: 'Puxada na polia', restSeconds: 90, sets: [{ setIndex: 1, reps: 10, loadKg: 30, completedAt: null }, { setIndex: 0, reps: 10, loadKg: 30, completedAt: '2026-12-08T12:10:00.000Z' }] },
  ],
});

function service(sessions: Readonly<Record<string, object | undefined>>, failing: readonly string[] = []) {
  const commands: { name: string; body: Record<string, unknown> }[] = [];
  const reads: string[] = [];
  const answers: Readonly<Record<string, (params: Record<string, unknown>) => unknown>> = {
    GetMyContext: () => ({ family: { familyId: 'f1', memberId: 'guilherme' } }),
    ListFamilyMembers: () => ({
      items: [
        { memberId: 'guilherme', displayName: 'Guilherme', kind: 'adult', status: 'active' },
        { memberId: 'lia', displayName: 'Lia', kind: 'dependent', status: 'active', isGuardianOf: true },
        { memberId: 'bia', displayName: 'Bia', kind: 'dependent', status: 'active', isGuardianOf: false },
      ],
    }),
    GetActiveWorkoutSession: ({ memberId }) => ({ session: sessions[memberId as string] ?? null }),
    GetExercise: () => ({ name: 'Puxada', equipment: 'cable', logType: 'weight_reps' }),
    LogWorkoutSet: () => ({ versions: [], result: { revision: 8 } }),
    UpdateWorkoutSessionDraft: () => ({ versions: [] }),
    DiscardWorkoutSession: () => ({ versions: [] }),
    FinishWorkoutSession: () => ({ versions: [], result: { durationMinutes: 58, setCount: 24, volumeKg: 6240, records: [{ exerciseId: 'puxada', exerciseName: 'Puxada na polia', kind: 'max_load', value: 32, unit: 'kg' }] } }),
  };
  const client = {
    request: (request: HttpRequest) => {
      const name = request.path.split('/').at(-1) ?? '';
      if (request.method === 'POST') commands.push({ name, body: request.body as Record<string, unknown> });
      else reads.push(`${name} ${String((request.query as Record<string, unknown> | undefined)?.memberId ?? '')}`.trim());
      if (failing.includes(name)) return Promise.reject(new TypeError('offline'));
      const answer = answers[name];
      if (!answer) throw new Error(`unexpected ${name}`);
      return Promise.resolve({ status: 200, data: answer((request.query ?? {}) as Record<string, unknown>) });
    },
  } as unknown as HttpClient;
  return { commands, reads, gateway: createHttpWorkoutGateway(client) };
}

describe('HTTP gateway of the workout', () => {
  it('reads the session with its sets in order and the first exercise with sets to do', async () => {
    const { gateway } = service({ guilherme: session('guilherme', '2026-12-08T12:20:00.000Z') });
    const workout = await gateway.active();
    expect(workout).toMatchObject({ sessionId: 's-guilherme', recordedBy: 'guilherme', name: 'Puxar 1', revision: 7, current: 0, pausedSeconds: 30, pausedAt: null });
    expect(workout).not.toHaveProperty('target');
    expect(workout?.exercises[0]).toMatchObject({ name: 'Puxada na polia', logType: 'weight_reps', dumbbell: false, sets: [{ completedAt: '2026-12-08T12:10:00.000Z' }, { reps: 10 }] });
    expect(workout?.exercises[0]?.sets[1]).not.toHaveProperty('completedAt');
  });

  it('shows the workout of a dependent, and never asks for one the person is not responsible for', async () => {
    const { gateway, reads } = service({ guilherme: session('guilherme', '2026-12-08T09:00:00.000Z'), lia: session('lia', '2026-12-08T12:20:00.000Z') });
    expect((await gateway.active())?.target).toEqual({ memberId: 'lia', displayName: 'Lia' });
    expect(reads.filter((read) => read.startsWith('GetActiveWorkoutSession')).sort()).toEqual(['GetActiveWorkoutSession guilherme', 'GetActiveWorkoutSession lia']);
  });

  it('fails, instead of answering nothing, when the dependents cannot be read', async () => {
    const { gateway } = service({ lia: session('lia', '2026-12-08T12:20:00.000Z') }, ['ListFamilyMembers']);
    await expect(gateway.active()).rejects.toThrow();
    const own = service({ guilherme: session('guilherme', '2026-12-08T12:20:00.000Z') }, ['ListFamilyMembers']);
    expect((await own.gateway.active())?.memberId).toBe('guilherme');
  });

  it('answers nothing without a session', async () => {
    expect(await service({}).gateway.active()).toBeNull();
  });

  it('sends one set, and the whole session when it is saved', async () => {
    const { gateway, commands } = service({ guilherme: session('guilherme', '2026-12-08T12:20:00.000Z') });
    const workout = logged((await gateway.active()) as Workout, { reps: 9, loadKg: 32.5 }, Date.parse('2026-12-08T12:25:00.000Z'));
    const taken = await gateway.logSet(workout, 0, 1);
    expect(taken.revision).toBe(8);
    const saved = await gateway.save(taken);
    expect(saved.revision).toBe(9);
    expect(commands).toMatchObject([
      { name: 'LogWorkoutSet', body: { familyId: 'f1', sessionId: 's-guilherme', exerciseIndex: 0, setIndex: 1, reps: 9, loadKg: 32.5, completedAt: '2026-12-08T12:25:00.000Z' } },
      { name: 'UpdateWorkoutSessionDraft', body: { sessionId: 's-guilherme', revision: 9, exercises: [{ exerciseId: 'puxada', sets: [{ setIndex: 0 }, { setIndex: 1, reps: 9 }] }] } },
    ]);
  });

  it('[RF-IA-TREINO-007] C06 Mudanças feitas no treino', async () => {
    const { gateway, commands } = service({ guilherme: session('guilherme', '2026-12-08T12:20:00.000Z') });
    const summary = await gateway.finish((await gateway.active()) as Workout, '2026-12-08T13:00:00.000Z');
    // The workout of the plan stays as it was: taking the changes is chosen on the summary screen.
    expect(commands[0]).toMatchObject({ name: 'FinishWorkoutSession', body: { finishedAt: '2026-12-08T13:00:00.000Z', recordedBy: 'guilherme', updateWorkout: false, useTodayLoadsAsTargets: false } });
    expect(summary).toEqual({ sessionId: 's-guilherme', name: 'Puxar 1', exerciseCount: 1, durationMinutes: 58, setCount: 24, volumeKg: 6240, records: [{ exerciseName: 'Puxada na polia', kind: 'max_load', value: 32 }] });
  });
});
