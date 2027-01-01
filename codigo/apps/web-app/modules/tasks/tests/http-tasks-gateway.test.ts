import { HttpError, type HttpClient, type HttpRequest } from '@mfp/web-networking';
import { describe, expect, it } from 'vitest';
import { TaskRefusedError } from '../src/domain/tasks-gateway.ts';
import { createHttpTasksGateway } from '../src/adapters/outbound/http-tasks-gateway.ts';

const client = (answers: Readonly<Record<string, unknown>>) => {
  const sent: HttpRequest[] = [];
  const http: HttpClient = {
    request: async <T>(r: HttpRequest) => {
      sent.push(r);
      return answers[r.path.split('/').at(-1)!.split('?')[0]!] as T;
    },
  };
  return { http, sent };
};

describe('HTTP gateway of the tasks', () => {
  it('reads the family, its name and its active members in the family order', async () => {
    const { http } = client({
      GetMyContext: { data: { userId: 'u1', displayName: 'Guilherme', family: { familyId: 'f1', name: 'Família de Guilherme', memberId: 'm1', kind: 'adult', role: 'admin' }, guardianOf: [] } },
      ListFamilyMembers: { data: { items: [{ memberId: 'm1', displayName: 'Guilherme', status: 'active' }, { memberId: 'm2', displayName: 'Marina', status: 'invited' }, { memberId: 'm3', displayName: 'Lia' }] } },
    });
    expect(await createHttpTasksGateway(http).getContext()).toEqual({
      familyId: 'f1',
      familyName: 'Família de Guilherme',
      memberId: 'm1',
      isAdult: true,
      members: [{ memberId: 'm1', displayName: 'Guilherme' }, { memberId: 'm3', displayName: 'Lia' }],
    });
  });

  it('the board waits for the marks this session wrote, and only for documents it reads (ADR-0078)', async () => {
    const { http, sent } = client({
      CompleteTaskOccurrence: { data: { commandId: 'c1', aggregateId: 's-1', versions: [{ aggregateId: 'mark/s-1', version: 3 }, { aggregateId: 'stars/m1', version: 2 }] } },
      GetTaskBoard: { data: { days: [] } },
    });
    const gateway = createHttpTasksGateway(http);
    await gateway.complete({ familyId: 'f1', occurrenceKey: 's-1', date: '2026-12-08', today: '2026-12-08' });
    expect(await gateway.getBoard({ familyId: 'f1', from: '2026-12-08', days: 1, today: '2026-12-08' })).toEqual([]);
    const read = JSON.stringify(sent.at(-1));
    expect(read).toContain('mark/s-1:3');
    expect(read).not.toContain('stars/m1');
  });

  it('the task box waits only for the templates this session wrote', async () => {
    const { http, sent } = client({
      SaveTaskTemplate: { data: { commandId: 'c1', aggregateId: 't1', versions: [{ aggregateId: 'template/t1', version: 1 }], result: { templateId: 't1' } } },
      ListTaskTemplates: { data: { templates: [] } },
      GetTaskBoard: { data: { days: [] } },
    });
    const gateway = createHttpTasksGateway(http);
    await gateway.saveTemplate({ familyId: 'f1', template: { type: 'chore', title: 'Faxina', icon: null, description: null, recurrence: null, dayParts: [], localTime: null } });
    await gateway.getBoard({ familyId: 'f1', from: '2026-12-08', days: 1, today: '2026-12-08' });
    expect(JSON.stringify(sent.at(-1))).not.toContain('template/');
    expect(await gateway.listTemplates({ familyId: 'f1' })).toEqual([]);
    expect(JSON.stringify(sent.at(-1))).toContain('template/t1:1');
  });

  it('stars and rewards go as the contract has them, and wait for what this session wrote', async () => {
    const { http, sent } = client({
      RedeemReward: { data: { commandId: 'c1', aggregateId: 'r1', versions: [{ aggregateId: 'balance/lia', version: 4 }, { aggregateId: 'star/lia~e1', version: 1 }, { aggregateId: 'request/p1', version: 1 }], result: { outcome: 'redeemed', requestId: null, balance: 2 } } },
      SaveReward: { data: { commandId: 'c2', aggregateId: 'r1', versions: [{ aggregateId: 'reward/r1', version: 2 }], result: { rewardId: 'r1' } } },
      GetStars: { data: { members: [], history: null, nextToken: null } },
      ListRewards: { data: { rewards: [], requests: [] } },
    });
    const gateway = createHttpTasksGateway(http);
    expect(await gateway.redeemReward({ familyId: 'f1', attempt: 'k1', rewardId: 'r1', memberId: 'lia', expectedCost: 10 })).toMatchObject({ balance: 2 });
    expect(sent.at(-1)).toMatchObject({ idempotencyKey: 'k1', body: { familyId: 'f1', rewardId: 'r1', memberId: 'lia', expectedCost: 10 } });
    expect(sent.at(-1)?.body).not.toHaveProperty('attempt');
    await gateway.saveReward({ familyId: 'f1', reward: { title: 'Filme', icon: null, description: null, cost: 10, memberIds: null }, existing: { rewardId: 'r1', expectedVersion: 1 } });
    expect(sent.at(-1)?.body).toEqual({ familyId: 'f1', rewardId: 'r1', expectedVersion: 1, title: 'Filme', cost: 10 });
    await gateway.getStars({ familyId: 'f1' });
    expect(JSON.stringify(sent.at(-1))).toContain('balance/lia:4');
    // Another event can bring the balance before the line of the history.
    expect(JSON.stringify(sent.at(-1))).toContain('star/lia~e1:1');
    await gateway.listRewards({ familyId: 'f1' });
    expect(JSON.stringify(sent.at(-1))).toMatch(/request\/p1:1.*reward\/r1:2/);
  });

  it('creating again after a lost answer goes with the same key, so nothing is made twice (DIV-2084)', async () => {
    const sent: HttpRequest[] = [];
    let lost = true;
    const http: HttpClient = {
      request: async <T>(r: HttpRequest) => {
        sent.push(r);
        if (lost) throw new Error('network');
        return { data: { commandId: 'c', aggregateId: 'x', versions: [], result: {} } } as T;
      },
    };
    const gateway = createHttpTasksGateway(http);
    const reward = { familyId: 'f1', reward: { title: 'Filme', icon: null, description: null, cost: 10, memberIds: null } };
    const template = { familyId: 'f1', template: { type: 'chore', title: 'Faxina', icon: null, description: null, recurrence: null, dayParts: [], localTime: null } } as const;
    const task = { familyId: 'f1', title: 'Lavar' } as never;
    for (const make of [() => gateway.saveReward(reward), () => gateway.saveTemplate(template), () => gateway.createChore(task), () => gateway.createRoutine(task)]) {
      sent.length = 0;
      lost = true;
      await expect(make()).rejects.toThrow('network');
      lost = false;
      await make();
      await make();
      const [first, again, another] = sent.map((r) => r.idempotencyKey);
      expect(first).toBeTruthy();
      expect(again).toBe(first);
      expect(another).not.toBe(first);
    }
  });

  it('the search reads every page', async () => {
    const pages = [{ data: { items: [{ seriesId: 's-1' }], nextToken: 'p2' } }, { data: { items: [{ seriesId: 's-2' }], nextToken: null } }];
    const sent: HttpRequest[] = [];
    const http: HttpClient = {
      request: async <T>(r: HttpRequest) => {
        sent.push(r);
        return pages[sent.length - 1] as T;
      },
    };
    expect(await createHttpTasksGateway(http).search({ familyId: 'f1', text: 'lavar', today: '2026-12-08' })).toEqual([{ seriesId: 's-1' }, { seriesId: 's-2' }]);
    expect(JSON.stringify(sent[0])).not.toContain('p2');
    expect(JSON.stringify(sent[1])).toContain('p2');
  });

  it('the refusal for lack of stars brings the balance the service has', async () => {
    const problem = { code: 'insufficient-stars', errors: [{ pointer: '/memberId', detail: 'balance -2' }] };
    const http: HttpClient = { request: async () => Promise.reject(new HttpError({ kind: 'http', status: 422, correlationId: 'c', problem } as never)) };
    const refused = await createHttpTasksGateway(http).redeemReward({ familyId: 'f1', attempt: 'k1', rewardId: 'r1', memberId: 'lia', expectedCost: 10 }).catch((e: unknown) => e);
    expect(refused).toMatchObject({ reason: 'notEnoughStars', balance: -2 });
  });

  it.each([
    ['task-not-found', 404, 'gone'],
    ['occurrence-not-found', 404, 'gone'],
    ['version-conflict', 409, 'changed'],
    ['date-outside-cycle', 422, 'dateOutsideCycle'],
    ['too-many-tasks', 422, 'tooMany'],
    ['too-many-exceptions', 422, 'tooManyChanges'],
    ['occurrence-handled', 409, 'marked'],
    ['template-not-found', 404, 'gone'],
    ['template-exists', 409, 'templateExists'],
    ['too-many-templates', 422, 'boxFull'],
    ['reward-changed', 409, 'costChanged'],
    ['reward-not-for-member', 422, 'membersChanged'],
  ] as const)('%s is a refusal the form explains', async (code, status, reason) => {
    const http: HttpClient = { request: async () => Promise.reject(new HttpError({ kind: 'http', status, correlationId: 'c', method: 'POST', path: '/', problem: { code } } as never)) };
    const gateway = createHttpTasksGateway(http);
    const refused = await gateway.deleteTask({ familyId: 'f1', seriesId: 's', occurrenceKey: 's:1', scope: 'all', today: '2026-12-08' }).catch((e: unknown) => e);
    expect(refused).toBeInstanceOf(TaskRefusedError);
    expect((refused as TaskRefusedError).reason).toBe(reason);
  });
});
