import { readdirSync, readFileSync } from 'node:fs';
import { Headers, commandPath, type ProblemDetails } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';
import { EX, FAMILY, OTHER_FAMILY, PEOPLE, commandUrl, makeHarness } from './helpers.ts';

const COMMANDS = new URL('../../../../../contratos/health/commands/', import.meta.url);
const contractOf = (file: string) => JSON.parse(readFileSync(new URL(file, COMMANDS), 'utf8')) as { title: string; 'x-contract': { aggregateId?: string } };

describe('commands de saúde (HTTP)', () => {
  it('usa o formato de path do contrato', () => {
    expect(commandUrl('CreateWorkout')).toBe(commandPath(SERVICE_SLUG as 'health', API_MAJOR, 'CreateWorkout'));
  });

  it('repetição idempotente não duplica estado nem evento', async () => {
    const h = await makeHarness();
    const body = { memberId: 'guilherme', measureId: 'body-weight', value: 82.4 };
    const a = await h.send(PEOPLE.guilherme, 'RecordProgress', body, 'same-key-0001');
    const b = await h.send(PEOPLE.guilherme, 'RecordProgress', body, 'same-key-0001');
    expect(b.body).toEqual(a.body);
    expect(h.repo.outbox).toHaveLength(1);
  });

  it('corpo fora do contrato -> 400; Idempotency-Key ausente -> 400; sem autenticação -> 401', async () => {
    const h = await makeHarness();
    const invalid = await h.send(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'A', exercises: [], surprise: 1 });
    expect(invalid.status).toBe(400);
    expect((invalid.body as ProblemDetails).errors?.length).toBeGreaterThanOrEqual(1);
    const noKey = await h.app.inject({
      method: 'POST',
      url: commandUrl('DeleteWorkout'),
      headers: { 'x-dev-actor': JSON.stringify({ userId: 'U-GUILHERME' }) },
      payload: { familyId: FAMILY, workoutId: 'x' },
    });
    expect(noKey.statusCode).toBe(400);
    const anonymous = await h.app.inject({
      method: 'POST',
      url: commandUrl('DeleteWorkout'),
      headers: { [Headers.idempotencyKey]: 'anon-key-0001' },
      payload: { familyId: FAMILY, workoutId: 'x' },
    });
    expect(anonymous.statusCode).toBe(401);
  });

  it('casas decimais do contrato (multipleOf) aceitam 78,1 e recusam 78,123', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 78.1 });
    const reply = await h.send(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 78.123 });
    expect(reply.status).toBe(400);
    expect(reply.body.errors?.[0]?.pointer).toBe('/value');
  });

  it('quem não pertence à família recebe 403, e o sistema não age como membro', async () => {
    const h = await makeHarness();
    const other = await h.send(PEOPLE.outsider, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 80 });
    expect(other.status).toBe(403);
    const elsewhere = await h.app.inject({
      method: 'POST',
      url: commandUrl('RecordProgress'),
      headers: { 'x-dev-actor': JSON.stringify({ userId: 'U-GUILHERME' }), [Headers.idempotencyKey]: 'fam-key-0001' },
      payload: { familyId: OTHER_FAMILY, memberId: 'outsider', measureId: 'body-weight', value: 80 },
    });
    expect(elsewhere.statusCode).toBe(403);
    expect((await h.send(PEOPLE.system, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 80 })).status).toBe(403);
  });

  it('alteração concorrente do mesmo documento é refeita sobre o estado novo', async () => {
    const h = await makeHarness();
    const workoutId = await h.simpleWorkout('guilherme', 'Treino A');
    let raced = false;
    h.repo.beforeNextCommit = () => {
      const key = `${FAMILY}|WORKOUT|${workoutId}`;
      const doc = h.repo.docs.get(key) as { version: number };
      h.repo.docs.set(key, { ...(doc as object), version: doc.version + 1 } as never);
      raced = true;
    };
    await h.ok(PEOPLE.guilherme, 'UpdateWorkout', { workoutId, name: 'Treino A2', exercises: [{ exerciseId: 'push-up', sets: [{ reps: 10 }] }] });
    expect(raced).toBe(true);
    expect(h.doc<{ name: string }>('WORKOUT', workoutId)?.name).toBe('Treino A2');
  });

  it('commands que criam um agregado declaram o aggregateId no contrato (DEC-050)', () => {
    const declared = readdirSync(COMMANDS)
      .map(contractOf)
      .filter((c) => c['x-contract'].aggregateId !== undefined)
      .map((c) => c.title)
      .sort();
    expect(declared).toEqual([
      'ChooseWorkoutPlan',
      'CopyWorkout',
      'CreateCustomExercise',
      'CreateGoal',
      'CreateWorkout',
      'FinishWorkoutSession',
      'LogWorkoutSession',
      'RecordBodyAssessment',
      'RecordProgress',
      'SetWorkoutPlan',
      'StartWorkoutSession',
      'UpdateHealthProfile',
    ]);
  });

  it('commands que criam um agregado respondem aggregateId com o id criado (DEC-050)', async () => {
    const h = await makeHarness();
    const created = async (name: string, body: object, kind: string) => {
      const reply = await h.send(PEOPLE.guilherme, name, { memberId: 'guilherme', ...body });
      expect(reply.status, `${name}: ${JSON.stringify(reply.body)}`).toBe(200);
      expect(reply.body).toMatchObject({ status: 'completed', aggregateId: expect.any(String) });
      expect(h.doc(kind, reply.body.aggregateId as string), name).toBeDefined();
      return reply.body.aggregateId as string;
    };
    const workoutId = await created('CreateWorkout', { name: 'A', exercises: [{ exerciseId: EX.bench, sets: [{ reps: 10 }] }] }, 'WORKOUT');
    await created('SetWorkoutPlan', { plan: { name: 'P', model: 'cycle', cycle: [{ workoutId }] } }, 'PLAN');
    expect(await created('LogWorkoutSession', { sessionId: 'S-LOG', workoutId, performedAt: '2026-12-07T10:00:00.000Z' }, 'SESSION')).toBe('S-LOG');
    expect(await created('StartWorkoutSession', { sessionId: 'S-RUN', workoutId }, 'SESSION')).toBe('S-RUN');
    await created('RecordProgress', { measureId: 'body-weight', value: 82.4 }, 'ENTRY');
    expect(
      await created('RecordBodyAssessment', { assessmentId: 'A-9', protocolId: null, date: '2026-12-08', measures: [{ measureId: 'circumference-waist', value: 92 }] }, 'ASSESSMENT'),
    ).toBe('A-9');
    const exercise = await h.send(PEOPLE.guilherme, 'CreateCustomExercise', { name: 'Remada no TRX', primaryMuscles: ['back'], secondaryMuscles: [], equipment: 'other', logType: 'reps' });
    expect(h.doc('EXERCISE', exercise.body.aggregateId as string)).toBeDefined();
  });

  it('eventos não levam valores de medidas, cargas nem notas, salvo o peso corporal da meta sugerida (RNF-PRIV-004, DEC-744)', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'circumference-waist', value: 91.3, note: 'depois do treino' });
    await h.ok(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 82.4 });
    await h.workoutA('guilherme');
    const text = JSON.stringify(h.repo.outbox.map((e) => e.data));
    expect(text).not.toContain('91.3');
    expect(text).not.toContain('depois do treino');
    expect(text).not.toContain('loadKg');
    // The one value with a documented purpose: the body weight the nutrition service's suggested target reads.
    expect(h.repo.outbox.filter((e) => JSON.stringify(e.data).includes('82.4')).map((e) => (e.data as { bodyWeightKg?: number }).bodyWeightKg)).toEqual([82.4]);
  });
});
