// The HTTP adapter over the health contract: CreateGoal answers the new goal in `aggregateId` (DEC-050), the body
// assessments come from QRY-ListBodyAssessments, goals and entries carry UTC instants that the screens show in local
// time, every command body follows its JSON Schema (contract test, code review of PR 68), and every health call
// carries the device's time zone in `X-Time-Zone` (DEC-120).
import { HttpError, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { describe, expect, it, vi } from 'vitest';
import { createGoalsUseCases } from '../src/application/goals-use-cases.ts';
import { createHttpHealthGateway } from '../src/adapters/outbound/http-health-gateway.ts';
import { deviceTimeZone, localToday } from '../src/adapters/outbound/local-date.ts';
import { formatTimeOf, localDateOf } from '../src/adapters/inbound/ui/format.ts';
import { contractErrors, expectCommandsFollowContract, expectTimeZoneOnHealthCalls, recordingHttp } from './health-contract.ts';

const context = {
  GetMyContext: { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } },
  ListFamilyMembers: { items: [{ memberId: 'm-1', displayName: 'Guilherme', kind: 'adult', status: 'active' }], nextToken: null },
};
const accepted = (aggregateId: string, result?: unknown) => ({ status: 'completed', aggregateId, ...(result ? { result } : {}) });
const profile = { memberId: 'm-1', sex: 'male', birthDate: '1996-03-14', heightCm: null, activityLevel: null, restingEnergyKcal: null, updatedAt: '2026-12-08T15:00:00Z' };

const everyAnswer = {
  ...context,
  CreateGoal: accepted('g-9', { goalId: 'g-9', initialEntryId: 'e-1', status: 'active' }),
  UpdateGoal: accepted('g-9'),
  DeleteGoal: accepted('g-9'),
  RecordProgress: accepted('e-2'),
  UpdateProgressEntry: accepted('e-2'),
  DeleteProgressEntry: accepted('e-2'),
  RecordBodyAssessment: accepted('a-1', { entryIds: ['e-3'], estimatedBodyFatPercent: 14.9, reachedGoalIds: [], missingProfile: [] }),
  DeleteBodyAssessment: accepted('a-1'),
  UpdateHealthProfile: accepted('m-1'),
  GetHealthProfile: profile,
  ListGoals: { items: [] },
};

describe('HTTP health gateway (DEC-050)', () => {
  it('CreateGoal returns the goal id from aggregateId', async () => {
    const { http, calls } = recordingHttp({ ...context, CreateGoal: everyAnswer.CreateGoal });
    const gateway = createHttpHealthGateway(http);
    await gateway.getHousehold();
    const created = await gateway.createGoal({ memberId: 'm-1', type: 'body_weight', measureId: 'body-weight', unit: 'kg', title: 'Chegar a 78 kg', initialValue: 86, targetValue: 78 });
    expect(created).toEqual({ goalId: 'g-9' });
    expect(calls.at(-1)?.body).toMatchObject({ familyId: 'f-1', title: 'Chegar a 78 kg' });
  });

  it('lists body assessments with QRY-ListBodyAssessments, newest first as the service sends them', async () => {
    const items = [
      { assessmentId: 'a-2', date: '2026-12-08', protocolId: 'jackson-pollock-3-male', measureCount: 3, estimatedBodyFatPercent: 14.9 },
      { assessmentId: 'a-1', date: '2026-11-02', protocolId: null, measureCount: 2, estimatedBodyFatPercent: null },
    ];
    const { http, calls } = recordingHttp({ ...context, ListBodyAssessments: { items } });
    const gateway = createHttpHealthGateway(http);
    await gateway.getHousehold();
    expect(await gateway.listBodyAssessments('m-1')).toEqual(items);
    expect(calls.at(-1)).toMatchObject({ method: 'GET', path: '/api/health/v1/queries/ListBodyAssessments', query: { familyId: 'f-1', memberId: 'm-1' } });
  });

  it('reads the health profile with QRY-GetHealthProfile (RN-SAU-PROGRESSO-011)', async () => {
    const { http, calls } = recordingHttp({ ...context, GetHealthProfile: profile });
    const gateway = createHttpHealthGateway(http);
    expect(await gateway.getHealthProfile('m-1')).toEqual(profile);
    expect(calls.at(-1)).toMatchObject({ method: 'GET', path: '/api/health/v1/queries/GetHealthProfile', query: { familyId: 'f-1', memberId: 'm-1' } });
  });

  it('shows createdAt and statusChangedAt in local date and time', () => {
    const instant = new Date('2026-12-01T07:42:00').toISOString();
    expect(localDateOf(instant)).toBe('2026-12-01');
    expect(formatTimeOf(instant)).toBe('7:42');
  });

  it('B3 today is the local date at 22:30, not the UTC date', () => {
    expect(localToday(new Date(2026, 11, 8, 22, 30))).toBe('2026-12-08');
    expect(localToday(new Date(2026, 11, 9, 0, 30))).toBe('2026-12-09');
  });
});

describe('HTTP health gateway follows the health contract', () => {
  it('every command body it sends is valid against codigo/contratos/health/commands', async () => {
    const { http, calls } = recordingHttp(everyAnswer);
    const gateway = createHttpHealthGateway(http);
    await gateway.createGoal({ memberId: 'm-1', type: 'body_measure', measureId: 'circumference-waist', unit: 'cm', title: 'Cintura 86 cm', initialValue: 90.5, targetValue: 86, deadline: '2027-02-28' });
    await gateway.updateGoal('g-9', { title: 'Cintura 85 cm', targetValue: 85, deadline: null });
    await gateway.updateGoal('g-9', { status: 'completed' });
    await gateway.deleteGoal('g-9');
    await gateway.recordProgress({ memberId: 'm-1', measureId: 'body-weight', unit: 'kg', value: 81.4, date: '2026-12-08', note: 'depois do treino' });
    await gateway.recordProgress({ memberId: 'm-1', performanceName: 'Nadar 1.500 m', unit: 'min', value: 33.5, date: '2026-12-08' });
    await gateway.updateProgressEntry('e-2', { value: 81.2, date: '2026-12-07', note: null });
    await gateway.deleteProgressEntry('e-2');
    await gateway.recordBodyAssessment({
      assessmentId: 'a-1',
      memberId: 'm-1',
      protocolId: 'jackson-pollock-3-male',
      date: '2026-12-08',
      measures: [
        { measureId: 'skinfold-chest', value: 12 },
        { measureId: 'skinfold-abdominal', value: 22.5 },
        { measureId: 'skinfold-thigh', value: 15 },
      ],
      estimateInputs: { sex: 'male', birthDate: '1996-03-14' },
    });
    await gateway.recordBodyAssessment({ assessmentId: 'a-2', memberId: 'm-1', protocolId: null, date: '2026-12-08', measures: [{ measureId: 'circumference-waist', value: 80.35 }] });
    await gateway.deleteBodyAssessment('a-1');
    await gateway.updateHealthProfile('m-1', { sex: 'female', birthDate: null });
    const checked = expectCommandsFollowContract(calls);
    expect(new Set(checked)).toEqual(
      new Set(['CreateGoal', 'UpdateGoal', 'DeleteGoal', 'RecordProgress', 'UpdateProgressEntry', 'DeleteProgressEntry', 'RecordBodyAssessment', 'DeleteBodyAssessment', 'UpdateHealthProfile']),
    );
  });

  it('B5 a free assessment goes out with protocolId null (RF-SAU-PROGRESSO-007)', async () => {
    const { http, calls } = recordingHttp(everyAnswer);
    await createHttpHealthGateway(http).recordBodyAssessment({ assessmentId: 'a-1', memberId: 'm-1', protocolId: null, date: '2026-12-08', measures: [{ measureId: 'circumference-waist', value: 80 }] });
    expect((calls.at(-1)?.body as { protocolId: unknown }).protocolId).toBeNull();
    expect(contractErrors('RecordBodyAssessment', { ...(calls.at(-1)?.body as object), protocolId: 'custom' })).not.toBeNull();
  });

  it('B10 estimateInputs carry sex and date of birth; the old age field is refused by the contract', async () => {
    const { http, calls } = recordingHttp(everyAnswer);
    const body = { assessmentId: 'a-1', memberId: 'm-1', protocolId: 'jackson-pollock-7' as const, date: '2026-12-08', measures: [{ measureId: 'skinfold-chest', value: 12 }], estimateInputs: { sex: 'female' as const, birthDate: '1990-01-31' } };
    await createHttpHealthGateway(http).recordBodyAssessment(body);
    expect((calls.at(-1)?.body as { estimateInputs: unknown }).estimateInputs).toEqual({ sex: 'female', birthDate: '1990-01-31' });
    expect(contractErrors('RecordBodyAssessment', { familyId: 'f-1', ...body, estimateInputs: { sex: 'male', ageYears: 35.5 } })).not.toBeNull();
  });

  it.each([
    ['CreateGoal', (g) => g.createGoal({ memberId: 'm-1', type: 'body_weight', measureId: 'body-weight', unit: 'kg', title: 'Chegar a 78 kg', initialValue: 86, targetValue: 78 })],
    ['RecordProgress', (g) => g.recordProgress({ memberId: 'm-1', measureId: 'body-weight', unit: 'kg', value: 81, date: '2026-12-08' })],
    ['RecordBodyAssessment', (g) => g.recordBodyAssessment({ memberId: 'm-1', assessmentId: 'a-1', protocolId: null, date: '2026-12-08', measures: [{ measureId: 'circumference-waist', value: 90 }] })],
  ] as ReadonlyArray<readonly [string, (g: ReturnType<typeof createHttpHealthGateway>) => Promise<unknown>]>)('%s sent again after a lost answer keeps its key (DIV-2084)', async (name, create) => {
    const { http } = recordingHttp(everyAnswer);
    const keys: Array<string | undefined> = [];
    const gateway = createHttpHealthGateway({
      request: async (request) => {
        const answer = await http.request<never>(request);
        if (request.path.endsWith(`/${name}`) && keys.push(request.idempotencyKey) === 1) throw new Error('no answer');
        return answer;
      },
    });
    await expect(create(gateway)).rejects.toThrow('no answer');
    await create(gateway);
    await create(gateway);
    expect(keys[0]).toBeTruthy();
    expect(keys[1]).toBe(keys[0]);
    expect(keys[2]).not.toBe(keys[0]);
  });

  it.each([
    ['DeleteGoal', 'goal-not-found', (g) => g.deleteGoal('g-9')],
    ['DeleteProgressEntry', 'entry-not-found', (g) => g.deleteProgressEntry('e-2')],
    ['DeleteBodyAssessment', 'assessment-not-found', (g) => g.deleteBodyAssessment('a-1')],
  ] as ReadonlyArray<readonly [string, string, (g: ReturnType<typeof createHttpHealthGateway>) => Promise<unknown>]>)('%s of what the service no longer has is done; another refusal is not (DIV-2180)', async (name, notFound, erase) => {
    const { http } = recordingHttp(everyAnswer);
    let code = notFound;
    const gateway = createHttpHealthGateway({
      request: async (request) => {
        if (request.path.endsWith(`/${name}`)) throw new HttpError({ kind: 'http', correlationId: 'c', status: 404, problem: { type: 'about:blank', title: 'x', status: 404, code } });
        return http.request<never>(request);
      },
    });
    await expect(erase(gateway)).resolves.toBeUndefined();
    code = 'family-not-found';
    await expect(erase(gateway)).rejects.toThrow();
  });

  it('every health call carries X-Time-Zone with the device time zone, and family calls do not (DEC-120)', async () => {
    const { http, calls } = recordingHttp(everyAnswer);
    const gateway = createHttpHealthGateway(http);
    await gateway.getHousehold();
    await gateway.listGoals('m-1', 'active');
    await gateway.getHealthProfile('m-1');
    await gateway.createGoal({ memberId: 'm-1', type: 'body_weight', measureId: 'body-weight', unit: 'kg', title: 'Chegar a 78 kg', initialValue: 86, targetValue: 78 });
    await gateway.updateHealthProfile('m-1', { sex: 'male' });
    expect(deviceTimeZone()).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone);
    expectTimeZoneOnHealthCalls(calls, deviceTimeZone());
  });
});

describe('Reads wait for what this session wrote (ADR-0078, DEC-900)', () => {
  it('[RF-SAU-OBJETIVO-002] C06 Outro objetivo da mesma medida: a lista espera o registro de partida, e os dois mostram 81 (DIV-2345)', async () => {
    vi.useFakeTimers();
    try {
      const goal = (goalId: string, targetValue: number, initialValue: number) => ({ goalId, memberId: 'm-1', type: 'body_weight', measureId: 'body-weight', performanceName: null, unit: 'kg', title: goalId, initialValue, targetValue, status: 'active', currentValue: 79 });
      const entry = (entryId: string, value: number, createdAt: string, goalIds: string[]) => ({ entryId, memberId: 'm-1', measureId: 'body-weight', performanceName: null, value, unit: 'kg', date: '2026-12-28', source: 'manual', goalIds, createdAt });
      const before = entry('e-79', 79, '2026-12-28T03:40:00Z', ['g-1']);
      const start = entry('e-81', 81, '2026-12-28T03:41:00Z', ['g-1', 'g-2']);
      // As in dev: the projection has the start of the new goal a moment after the command answered.
      let projected = false;
      const calls: HttpRequest[] = [];
      const http = {
        request: (request: HttpRequest) => {
          calls.push(request);
          const name = request.path.split('/').pop()!;
          const answers: Record<string, unknown> = {
            ...context,
            CreateGoal: { ...accepted('g-2'), versions: [{ aggregateId: 'entry/e-81', version: 1 }, { aggregateId: 'goal/g-2', version: 1 }] },
            ListGoals: { items: [goal('g-1', 78, 86), goal('g-2', 75, 81)] },
            GetProgressHistory: { items: projected ? [before, start] : [before] },
          };
          if (!projected && request.query?.versions) {
            return Promise.reject(new HttpError({ kind: 'http', correlationId: 'c', status: 409, problem: { type: 'about:blank', title: 'Behind', status: 409, code: 'projection-behind' } }));
          }
          return Promise.resolve({ status: 200, headers: new Headers(), data: answers[name], correlationId: 'c' });
        },
      } as unknown as HttpClient;
      const uc = createGoalsUseCases(createHttpHealthGateway(http));
      await uc.createGoal({ memberId: 'm-1', type: 'body_weight', measureId: 'body-weight', unit: 'kg', title: 'g-2', initialValue: 81, targetValue: 75 });
      setTimeout(() => (projected = true), 700);
      const list = uc.listGoals('m-1', 'active');
      await vi.advanceTimersByTimeAsync(3000);
      expect((await list).map((g) => [g.goalId, g.currentValue])).toEqual([['g-1', 81], ['g-2', 81]]);
      const asked = (name: string) => calls.filter((c) => c.path.endsWith(`/${name}`)).map((c) => c.query?.versions);
      expect(asked('ListGoals')).toEqual(['entry/e-81:1,goal/g-2:1', 'entry/e-81:1,goal/g-2:1']);
      // Caught up: the next read has nothing to wait for, and the family is not asked with versions of health.
      await uc.getProgressHistory({ memberId: 'm-1' });
      expect(asked('GetProgressHistory').at(-1)).toBeUndefined();
      expect([...asked('GetMyContext'), ...asked('ListFamilyMembers')].filter(Boolean)).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });
});
