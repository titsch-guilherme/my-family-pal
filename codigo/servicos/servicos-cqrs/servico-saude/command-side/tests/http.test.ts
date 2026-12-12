import { Headers, commandPath, type ProblemDetails } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';
import { FAMILY, OTHER_FAMILY, PEOPLE, commandUrl, makeHarness } from './helpers.ts';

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

  it('eventos não levam valores de medidas, cargas nem notas (RNF-PRIV-004)', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 82.4, note: 'depois do treino' });
    await h.workoutA('guilherme');
    const text = JSON.stringify(h.repo.outbox.map((e) => e.data));
    expect(text).not.toContain('82.4');
    expect(text).not.toContain('depois do treino');
    expect(text).not.toContain('loadKg');
  });
});
