import { describe, expect, it } from 'vitest';
import { PEOPLE, THEO, makeHarness, trainingDefaults } from './helpers.ts';

// QRY-GetTrainingDefaults (RN-SAU-TREINO-019, DEC-1150): read by whoever sees the member's workouts.

const NAME = 'GetTrainingDefaults';

describe('RF-SAU-TREINO-019 Padrões de série do membro', () => {
  it('[RF-SAU-TREINO-019] C03 Sem preferência: 3 séries de 12, 60 s por tempo e 90 s de descanso, sem data de mudança', async () => {
    const h = await makeHarness();
    expect(await h.ok(PEOPLE.guilherme, NAME, { memberId: 'guilherme' })).toEqual({ sets: 3, reps: 12, durationSeconds: 60, restSeconds: 90, updatedAt: null });
  });

  it('[RF-SAU-TREINO-019] C01 Mudar os padrões: o próprio e outro adulto leem os valores salvos; os dos outros não mudam', async () => {
    const h = await makeHarness();
    await h.save(trainingDefaults('guilherme'));
    const expected = { sets: 4, reps: 10, durationSeconds: 45, restSeconds: 120, updatedAt: '2026-12-08T10:00:00.000Z' };
    expect(await h.ok(PEOPLE.guilherme, NAME, { memberId: 'guilherme' })).toEqual(expected);
    expect(await h.ok(PEOPLE.marina, NAME, { memberId: 'guilherme' })).toEqual(expected);
    expect(await h.ok(PEOPLE.guilherme, NAME, { memberId: 'marina' })).toMatchObject({ sets: 3, updatedAt: null });
  });

  it('[RF-SAU-TREINO-019] C05 Responsável define os do dependente: o responsável lê, e o dependente com conta lê só os dele', async () => {
    const h = await makeHarness();
    await h.save(trainingDefaults(THEO, { sets: 2, updatedBy: 'guilherme' }), trainingDefaults('lia', { sets: 1, updatedBy: 'marina' }));
    expect(await h.ok(PEOPLE.guilherme, NAME, { memberId: THEO })).toMatchObject({ sets: 2 });
    expect(await h.ok(PEOPLE.lia, NAME, { memberId: 'lia' })).toMatchObject({ sets: 1 });
    expect(await h.refused(PEOPLE.lia, NAME, { memberId: 'guilherme' })).toBe('dependent-own-data-only');
    expect(await h.refused(PEOPLE.outsider, NAME, { memberId: 'guilherme' })).toBe('not-a-family-member');
  });

  it('[ADR-0078] espera a versão recém-salva, também quando o membro ainda não tinha padrões', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.guilherme, NAME, { memberId: 'guilherme', minVersion: 1 })).status).toBe(409);
    expect((await h.get(PEOPLE.guilherme, NAME, { memberId: 'guilherme', versions: 'trainingdefaults/guilherme:1' })).status).toBe(409);
    await h.save(trainingDefaults('guilherme'));
    expect(await h.ok(PEOPLE.guilherme, NAME, { memberId: 'guilherme', minVersion: 1 })).toMatchObject({ sets: 4 });
  });
});
