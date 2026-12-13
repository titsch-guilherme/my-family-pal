// The HTTP adapter over the DEC-050 health contract: CreateGoal answers the new goal in `aggregateId`, the body
// assessments come from QRY-ListBodyAssessments, and goals and entries carry UTC instants (createdAt, statusChangedAt,
// editedAt) that the screens show in local time.
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import RecordBodyAssessment from '@mfp/contracts/health/commands/RecordBodyAssessment.v1.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';
import { createHttpHealthGateway } from '../src/adapters/outbound/http-health-gateway.ts';
import { formatTimeOf, localDateOf } from '../src/adapters/inbound/ui/format.ts';

function fakeHttp(answers: Record<string, unknown>) {
  const calls: HttpRequest[] = [];
  const http: HttpClient = {
    async request<T>(request: HttpRequest) {
      calls.push(request);
      const name = request.path.split('/').pop()!;
      if (!(name in answers)) throw new Error(`unexpected ${request.path}`);
      return { status: 200, headers: new Headers(), data: answers[name] as T, correlationId: 'c' };
    },
  };
  return { http, calls };
}

const context = {
  GetMyContext: { family: { familyId: 'f-1', memberId: 'm-1', kind: 'adult' } },
  ListFamilyMembers: { items: [{ memberId: 'm-1', displayName: 'Guilherme', kind: 'adult', status: 'active' }], nextToken: null },
};

describe('HTTP health gateway (DEC-050)', () => {
  it('CreateGoal returns the goal id from aggregateId', async () => {
    const { http, calls } = fakeHttp({ ...context, CreateGoal: { status: 'completed', aggregateId: 'g-9', result: { goalId: 'g-9', initialEntryId: 'e-1', status: 'active' } } });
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
    const { http, calls } = fakeHttp({ ...context, ListBodyAssessments: { items } });
    const gateway = createHttpHealthGateway(http);
    await gateway.getHousehold();
    expect(await gateway.listBodyAssessments('m-1')).toEqual(items);
    expect(calls.at(-1)).toMatchObject({ method: 'GET', path: '/api/health/v1/queries/ListBodyAssessments', query: { familyId: 'f-1', memberId: 'm-1' } });
  });

  it('a free assessment goes out with protocolId null, a value of the contract enum (RF-SAU-PROGRESSO-007)', async () => {
    const allowed = RecordBodyAssessment.properties.protocolId.enum as ReadonlyArray<string | null>;
    const { http, calls } = fakeHttp({ ...context, RecordBodyAssessment: { status: 'completed', aggregateId: 'a-1', result: { entryIds: ['e-1'], estimatedBodyFatPercent: null, reachedGoalIds: [] } } });
    const gateway = createHttpHealthGateway(http);
    await gateway.getHousehold();
    await gateway.recordBodyAssessment({ assessmentId: 'a-1', memberId: 'm-1', protocolId: 'custom', date: '2026-12-08', measures: [{ measureId: 'circumference-waist', value: 80 }] });
    const sent = (calls.at(-1)?.body as { protocolId: string | null }).protocolId;
    expect(sent).toBeNull();
    expect(allowed).toContain(sent);
  });

  it('shows createdAt and statusChangedAt in local date and time', () => {
    const instant = new Date('2026-12-01T07:42:00').toISOString();
    expect(localDateOf(instant)).toBe('2026-12-01');
    expect(formatTimeOf(instant)).toBe('7:42');
  });
});
