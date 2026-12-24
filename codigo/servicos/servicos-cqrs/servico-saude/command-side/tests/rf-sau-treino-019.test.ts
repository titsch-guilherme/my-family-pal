import { describe, expect, it } from 'vitest';
import type { TrainingDefaults, Workout } from '../src/domain/model.ts';
import { PEOPLE, THEO, makeHarness } from './helpers.ts';

// Set defaults of a member (RN-SAU-TREINO-019, DEC-1150): who changes them and the four values saved together.

const VALUES = { sets: 4, reps: 10, durationSeconds: 45, restSeconds: 120 };
const NAME = 'SetTrainingDefaults';
type Harness = Awaited<ReturnType<typeof makeHarness>>;
const saved = (h: Harness, memberId: string) => h.doc<TrainingDefaults>('TRAININGDEFAULTS', memberId);

describe('RF-SAU-TREINO-019 Padrões de série do membro', () => {
  it('[RF-SAU-TREINO-019] C01 Mudar os padrões: os quatro valores ficam juntos e os treinos que existem não mudam', async () => {
    const h = await makeHarness();
    const workoutId = await h.created(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: 'Treino A', exercises: [{ exerciseId: 'push-up', sets: [{ reps: 12 }] }] });
    const before = h.doc<Workout>('WORKOUT', workoutId);
    const reply = await h.send<{ aggregateId: string }>(PEOPLE.guilherme, NAME, { memberId: 'guilherme', ...VALUES });
    expect(reply.status).toBe(200);
    expect(reply.body).toMatchObject({ aggregateId: 'guilherme', versions: [{ aggregateId: 'trainingdefaults/guilherme', version: 1 }] });
    expect(saved(h, 'guilherme')).toMatchObject({ memberId: 'guilherme', ...VALUES, updatedBy: 'guilherme', updatedAt: '2026-12-08T12:00:00.000Z', version: 1 });
    expect(h.lastEvent()).toMatchObject({ type: 'mfp.health.TrainingDefaultsSet.v1', data: { memberId: 'guilherme', updatedBy: 'guilherme' } });
    expect(h.doc<Workout>('WORKOUT', workoutId)).toEqual(before);

    await h.ok(PEOPLE.guilherme, NAME, { memberId: 'guilherme', ...VALUES, sets: 5 });
    expect(saved(h, 'guilherme')).toMatchObject({ ...VALUES, sets: 5, version: 2 });
  });

  it('[RF-SAU-TREINO-019] C05 Responsável define os do dependente: sem conta ou com conta, e os do adulto não mudam', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, NAME, { memberId: 'guilherme', ...VALUES });
    await h.ok(PEOPLE.guilherme, NAME, { memberId: THEO, ...VALUES, sets: 2 });
    await h.ok(PEOPLE.marina, NAME, { memberId: 'lia', ...VALUES, sets: 1 });
    expect(saved(h, THEO)).toMatchObject({ sets: 2, updatedBy: 'guilherme' });
    expect(saved(h, 'lia')).toMatchObject({ sets: 1, updatedBy: 'marina' });
    expect(saved(h, 'guilherme')).toMatchObject({ sets: 4, version: 1 });
  });

  it('[RF-SAU-TREINO-019] C06 Valor fora do limite: um valor recusado não salva nenhum; os limites valem', async () => {
    const h = await makeHarness();
    const refused = [{ sets: 25 }, { sets: 0 }, { reps: 0 }, { reps: 201 }, { durationSeconds: 4 }, { durationSeconds: 7201 }, { restSeconds: -1 }, { restSeconds: 601 }, { sets: 3.5 }, { reps: undefined }];
    for (const wrong of refused) {
      expect((await h.send(PEOPLE.guilherme, NAME, { memberId: 'guilherme', ...VALUES, ...wrong })).status, JSON.stringify(wrong)).toBe(400);
    }
    expect(saved(h, 'guilherme')).toBeUndefined();
    expect(h.events()).toEqual([]);
    for (const limit of [{ sets: 1, reps: 1, durationSeconds: 5, restSeconds: 0 }, { sets: 20, reps: 200, durationSeconds: 7200, restSeconds: 600 }]) {
      await h.ok(PEOPLE.guilherme, NAME, { memberId: 'guilherme', ...limit });
      expect(saved(h, 'guilherme')).toMatchObject(limit);
    }
  });

  it('[RF-SAU-TREINO-019] C07 Outro adulto não muda os padrões: nem o dependente os dele, nem quem é de fora', async () => {
    const h = await makeHarness();
    expect(await h.refused(PEOPLE.guilherme, NAME, { memberId: 'marina', ...VALUES }, 403)).toBe('own-training-defaults-only');
    expect(await h.refused(PEOPLE.lia, NAME, { memberId: 'lia', ...VALUES }, 403)).toBe('dependent-not-allowed');
    expect(await h.refused(PEOPLE.lia, NAME, { memberId: 'guilherme', ...VALUES }, 403)).toBe('dependent-own-data-only');
    expect(await h.refused(PEOPLE.outsider, NAME, { memberId: 'guilherme', ...VALUES }, 403)).toBe('not-a-family-member');
    expect(h.repo.docs.size).toBe(0);
  });
});
