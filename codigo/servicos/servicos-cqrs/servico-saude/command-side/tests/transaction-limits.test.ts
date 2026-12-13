import { describe, expect, it } from 'vitest';
import { MemoryHealthRepository } from '../src/adapters/outbound/memory/memory-health-repository.ts';
import { DynamoHealthRepository } from '../src/adapters/outbound/dynamodb/dynamo-health-repository.ts';
import type { Goal, ProgressEntry, Workout } from '../src/domain/model.ts';
import { Work } from '../src/domain/work.ts';
import { TransactionTooLargeError, type Commit } from '../src/ports/health-repository.ts';
import { EX, FAMILY, PEOPLE, makeHarness, type Harness } from './helpers.ts';

// B6 (code review of PR 68): one command is one DynamoDB TransactWriteItems, at most 100 items and 4 MB. The memory
// adapter refuses the same; DeleteGoal and DeleteCustomExercise with many records are written in batches (the events
// and the idempotency record in the last one). B7: deleting a goal keeps the entries of a body assessment.

const NOW = new Date('2026-12-08T12:00:00.000Z');
const entryDoc = (i: number): ProgressEntry => ({
  kind: 'ENTRY', id: `E${i}`, familyId: FAMILY, memberId: 'guilherme', version: 0, measureId: 'body-weight', performanceName: null, unit: 'kg',
  value: 80, date: '2026-12-01', source: 'manual', assessmentId: null, goalIds: [], createdBy: 'guilherme', createdAt: NOW.toISOString(), editedBy: null, editedAt: null,
});

const commitWith = (puts: number, note = ''): Commit => {
  const work = new Work({ now: NOW, timeZone: 'America/Sao_Paulo', newId: () => 'ID' }, FAMILY, []);
  for (let i = 0; i < puts; i += 1) work.put({ ...entryDoc(i), ...(note ? { note } : {}) });
  return {
    familyId: FAMILY,
    change: work.change(),
    meta: { correlationId: 'c', traceparent: 't', causationId: 'k', actorType: 'user' },
    idempotency: { scope: 'U', key: 'k', operation: 'X', fingerprint: 'f', status: 200, body: {}, createdAt: NOW.toISOString(), expiresAt: 1 },
  };
};

describe('B6 transaction limits', () => {
  it('B6 MemoryHealthRepository.commit refuses more than 100 items, like DynamoDB', async () => {
    const repo = new MemoryHealthRepository();
    await repo.commit(commitWith(99)); // 99 documents + idempotency = 100
    await expect(repo.commit(commitWith(100))).rejects.toBeInstanceOf(TransactionTooLargeError);
  });

  it('B6 MemoryHealthRepository.commit refuses more than 4 MB, like DynamoDB', async () => {
    const repo = new MemoryHealthRepository();
    await expect(repo.commit(commitWith(50, 'x'.repeat(90_000)))).rejects.toBeInstanceOf(TransactionTooLargeError);
    expect(repo.docs.size).toBe(0);
  });

  it('B6 DynamoHealthRepository refuses a transaction over the limit before calling DynamoDB', async () => {
    const sent: unknown[] = [];
    const repo = new DynamoHealthRepository({ send: (c: unknown) => { sent.push(c); return Promise.resolve({}); } }, 't', () => NOW);
    await expect(repo.commit(commitWith(100))).rejects.toBeInstanceOf(TransactionTooLargeError);
    expect(sent).toHaveLength(0);
  });

  const goalWithEntries = async (h: Harness, count: number) => {
    const { goalId } = await h.ok<{ goalId: string }>(PEOPLE.guilherme, 'CreateGoal', { memberId: 'guilherme', type: 'body_weight', unit: 'kg', initialValue: 90, targetValue: 80 });
    for (let i = 0; i < count; i += 1) {
      const day = String(1 + (i % 28)).padStart(2, '0');
      await h.ok(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'body-weight', value: 89 - (i % 50) * 0.1, date: `2026-11-${day}` });
    }
    return goalId;
  };

  it('B6 DeleteGoal with 98+ entries deletes in batches, with the event and the idempotency record in the last one', async () => {
    const h = await makeHarness();
    const goalId = await goalWithEntries(h, 130);
    const commitsBefore = h.repo.commits;
    const reply = await h.send(PEOPLE.guilherme, 'DeleteGoal', { goalId }, 'delete-goal-0001');
    expect(reply.status, JSON.stringify(reply.body)).toBe(200);
    expect(h.repo.commits - commitsBefore).toBeGreaterThan(1);
    expect(h.doc<Goal>('GOAL', goalId)).toBeUndefined();
    expect([...h.repo.docs.values()].filter((d) => d.kind === 'ENTRY')).toHaveLength(0);
    expect(h.events().filter((e) => e === 'GoalDeleted')).toHaveLength(1);
    expect(h.lastEvent()?.data).toMatchObject({ goalId, deletedEntryCount: 131 });
    // The resend with the same key replays the answer; nothing else is written.
    const commitsAfter = h.repo.commits;
    expect((await h.send(PEOPLE.guilherme, 'DeleteGoal', { goalId }, 'delete-goal-0001')).body).toEqual(reply.body);
    expect(h.repo.commits).toBe(commitsAfter);
  });

  it('B6 DeleteCustomExercise used in 110 workouts removes it from all of them in batches', async () => {
    const h = await makeHarness();
    const exerciseId = await h.created(PEOPLE.marina, 'CreateCustomExercise', { name: 'Subida no caixote', primaryMuscles: ['quadriceps'], secondaryMuscles: [], equipment: 'other', logType: 'weight_reps' });
    for (let i = 0; i < 110; i += 1) {
      await h.created(PEOPLE.guilherme, 'CreateWorkout', { memberId: 'guilherme', name: `Treino ${i}`, exercises: [{ exerciseId: EX.bench, sets: [{ reps: 10 }] }, { exerciseId, sets: [{ reps: 10 }] }] });
    }
    await h.ok(PEOPLE.marina, 'DeleteCustomExercise', { exerciseId });
    const workouts = [...h.repo.docs.values()].filter((d): d is Workout => d.kind === 'WORKOUT');
    expect(workouts).toHaveLength(110);
    expect(workouts.every((w) => w.exercises.length === 1 && w.exercises[0]?.exerciseId === EX.bench)).toBe(true);
    expect(h.doc('EXERCISE', exerciseId)).toBeUndefined();
    expect(h.lastEvent()?.data).toMatchObject({ exerciseId });
    expect((h.lastEvent()?.data as { removedFromWorkoutIds: string[] }).removedFromWorkoutIds).toHaveLength(110);
  });
});

describe('B7 deleting a goal keeps the assessment entries', () => {
  it('B7 the waist measure of an assessment stays (unlinked) when its goal is deleted', async () => {
    const h = await makeHarness();
    const { goalId, initialEntryId } = await h.ok<{ goalId: string; initialEntryId: string }>(PEOPLE.guilherme, 'CreateGoal', { memberId: 'guilherme', type: 'body_measure', measureId: 'circumference-waist', unit: 'cm', initialValue: 96, targetValue: 86 });
    const own = await h.ok<{ entryId: string }>(PEOPLE.guilherme, 'RecordProgress', { memberId: 'guilherme', measureId: 'circumference-waist', value: 94, date: '2026-12-07' });
    const assessed = await h.ok<{ entryIds: string[] }>(PEOPLE.guilherme, 'RecordBodyAssessment', {
      memberId: 'guilherme', assessmentId: 'A-1', date: '2026-12-08', protocolId: null,
      measures: [{ measureId: 'circumference-waist', value: 92 }, { measureId: 'circumference-arm-relaxed-right', value: 36 }],
    });
    const waist = assessed.entryIds[0] as string;
    expect(h.doc<ProgressEntry>('ENTRY', waist)?.goalIds).toEqual([goalId]);
    await h.ok(PEOPLE.guilherme, 'DeleteGoal', { goalId });
    // The goal's own entries go; the assessment keeps both measures, the waist no longer linked to the deleted goal.
    expect(h.doc('ENTRY', initialEntryId)).toBeUndefined();
    expect(h.doc('ENTRY', own.entryId)).toBeUndefined();
    expect(h.doc<ProgressEntry>('ENTRY', waist)).toMatchObject({ assessmentId: 'A-1', goalIds: [] });
    expect(h.doc<{ entryIds: string[] }>('ASSESSMENT', 'A-1')?.entryIds).toEqual(assessed.entryIds);
    expect(h.lastEvent()?.data).toMatchObject({ goalId, deletedEntryCount: 2 });
  });
});
