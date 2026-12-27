// The workout of the panel against the contracts of codigo/contratos/health.
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHttpWorkoutGateway } from '../src/adapters/outbound/http-workout-gateway.ts';
import { logged, skipped, type Workout } from '../src/domain/workout.ts';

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
  const requests: HttpRequest[] = [];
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
    GetExercise: ({ locale }) => ({ name: locale === 'en-US' ? 'Pulldown' : 'Puxada', equipment: 'cable', logType: 'weight_reps' }),
    LogWorkoutSet: () => ({ versions: [], result: { revision: 8 } }),
    UpdateWorkoutSessionDraft: () => ({ versions: [] }),
    DiscardWorkoutSession: () => ({ versions: [] }),
    FinishWorkoutSession: () => ({ versions: [], result: { durationMinutes: 58, setCount: 24, volumeKg: 6240, records: [{ exerciseId: 'puxada', exerciseName: 'Puxada na polia', kind: 'max_load', value: 32, unit: 'kg' }] } }),
  };
  const client = {
    request: (request: HttpRequest) => {
      requests.push(request);
      const name = request.path.split('/').at(-1) ?? '';
      if (request.method === 'POST') commands.push({ name, body: request.body as Record<string, unknown> });
      else reads.push(`${name} ${String((request.query as Record<string, unknown> | undefined)?.memberId ?? '')}`.trim());
      if (failing.includes(name)) return Promise.reject(new TypeError('offline'));
      const answer = answers[name];
      if (!answer) throw new Error(`unexpected ${name}`);
      return Promise.resolve({ status: 200, data: answer((request.query ?? {}) as Record<string, unknown>) });
    },
  } as unknown as HttpClient;
  return { commands, reads, requests, gateway: createHttpWorkoutGateway(client) };
}

describe('HTTP gateway of the workout', () => {
  afterEach(() => vi.unstubAllGlobals());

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

  it('keeps the exercise swapped on the workout screen when the panel saves and finishes (DIV-2087)', async () => {
    const [done] = session('guilherme', '').exercises[0]!.sets.filter(({ completedAt }) => completedAt);
    const taker = { exerciseId: 'remada', exerciseName: 'Remada', restSeconds: 90, replacesExerciseId: 'puxada', sets: [{ setIndex: 0, reps: 10 }] };
    const added = { exerciseId: 'rosca', exerciseName: 'Rosca', restSeconds: 60, replacesExerciseId: null, sets: [{ setIndex: 0, reps: 12 }] };
    const swapped = { ...session('guilherme', '2026-12-08T12:20:00.000Z'), exercises: [{ exerciseId: 'puxada', exerciseName: 'Puxada na polia', restSeconds: 90, sets: [done], replaced: true }, taker, added] };
    const { gateway, commands } = service({ guilherme: swapped });
    const workout = (await gateway.active()) as Workout;
    await gateway.save(skipped(workout));
    await gateway.finish(workout, '2026-12-08T13:00:00.000Z');
    for (const { body } of commands) {
      const [left, came, extra] = body.exercises as Record<string, unknown>[];
      expect(left).toMatchObject({ exerciseId: 'puxada', replaced: true });
      expect(left).not.toHaveProperty('replacesExerciseId');
      expect(came).toMatchObject({ exerciseId: 'remada', replacesExerciseId: 'puxada' });
      expect(came).not.toHaveProperty('replaced');
      expect(extra).toMatchObject({ exerciseId: 'rosca', replacesExerciseId: null });
    }
    expect(commands.map(({ name }) => name)).toEqual(['UpdateWorkoutSessionDraft', 'FinishWorkoutSession']);
  });

  it('[RF-SAU-EXERCICIO-001] C03 asks for the names in the language of the app, also after it changes (DIV-2086)', async () => {
    const page = { documentElement: { lang: 'pt-BR' } };
    vi.stubGlobal('document', page);
    const { exerciseName: _, ...unnamed } = session('guilherme', '').exercises[0]!;
    const { gateway, requests } = service({ guilherme: { ...session('guilherme', '2026-12-08T12:20:00.000Z'), exercises: [unnamed] } });
    expect((await gateway.active())?.exercises[0]?.name).toBe('Puxada');
    page.documentElement.lang = 'en-US';
    expect((await gateway.active())?.exercises[0]?.name).toBe('Pulldown');
    const health = requests.filter(({ path }) => path.startsWith('/api/health/'));
    expect(health.map(({ headers }) => headers?.['Accept-Language'])).toEqual(['pt-BR', 'pt-BR', 'pt-BR', 'en-US', 'en-US', 'en-US']);
  });

  it('[RF-SAU-EXECUCAO-005] rests by the exercises of the superset, without the one that was swapped (DIV-2087)', async () => {
    const exercise = (exerciseId: string, restSeconds: number, done: boolean, more: object = {}) => ({
      exerciseId, exerciseName: exerciseId, restSeconds, supersetGroup: 1, ...more,
      sets: [{ setIndex: 0, reps: 10, ...(done ? { completedAt: '2026-12-08T12:10:00.000Z' } : {}) }],
    });
    const later = { exerciseId: 'rosca', exerciseName: 'Rosca', restSeconds: 45, sets: [{ setIndex: 0, reps: 12 }] };
    const { gateway } = service({
      guilherme: { ...session('guilherme', '2026-12-08T12:20:00.000Z'), exercises: [exercise('puxada', 90, true, { replaced: true }), exercise('remada', 60, true, { replacesExerciseId: 'puxada' }), exercise('supino', 60, false), later] },
    });
    const workout = (await gateway.active()) as Workout;
    expect(workout.current).toBe(2);
    expect(logged(workout, { reps: 10 }, Date.parse('2026-12-08T12:25:00.000Z')).rest?.totalSeconds).toBe(120);
  });
});
