// The in-memory health gateway refuses what the contract refuses (400 validation-failed) instead of fixing the input,
// so the screen tests catch a body the service would refuse (code review of PR 68: 'custom' was turned into null).
// It also follows the health profile rules (RN-SAU-PROGRESSO-010, -011) and DIV-015.
import { describe, expect, it } from 'vitest';
import { GUILHERME, MARINA, THEO, createFakeHealthGateway, createFakeState } from '../src/adapters/outbound/fake-health-gateway.ts';
import type { NewAssessment } from '../src/domain/health.ts';
import { contractErrors } from './health-contract.ts';

const skinfolds = [
  { measureId: 'skinfold-chest', value: 12 },
  { measureId: 'skinfold-abdominal', value: 22.5 },
  { measureId: 'skinfold-thigh', value: 15 },
];
const base = { assessmentId: 'a-9', memberId: MARINA, protocolId: 'jackson-pollock-3-male', date: '2026-12-08', measures: skinfolds };

describe('Fake health gateway refuses what the contract refuses', () => {
  const bodies: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
    ['a protocol assessment', base],
    ['a free assessment (protocolId null)', { ...base, protocolId: null }],
    ['estimateInputs with sex and date of birth', { ...base, estimateInputs: { sex: 'female', birthDate: '1990-05-02' } }],
    ["protocolId 'custom' (B5)", { ...base, protocolId: 'custom' }],
    ['estimateInputs with the old ageYears (B10)', { ...base, estimateInputs: { sex: 'male', ageYears: 30 } }],
    ['estimateInputs without the date of birth', { ...base, estimateInputs: { sex: 'male' } }],
    ['a sex outside the enum', { ...base, estimateInputs: { sex: 'other', birthDate: '1990-05-02' } }],
    ['no measures', { ...base, measures: [] }],
    ['a measure with three decimals', { ...base, measures: [{ measureId: 'skinfold-chest', value: 12.345 }] }],
    ['a zero measure', { ...base, measures: [{ measureId: 'skinfold-chest', value: 0 }] }],
    ['an unknown field', { ...base, ageYears: 30 }],
  ];
  for (const [what, body] of bodies) {
    it(`RecordBodyAssessment: ${what}`, async () => {
      const refusedByContract = contractErrors('RecordBodyAssessment', { familyId: 'f-1', ...body }) !== null;
      const gateway = createFakeHealthGateway(createFakeState());
      const outcome = await gateway.recordBodyAssessment(body as unknown as NewAssessment).then(
        () => 'ok',
        (e: { status: number }) => e.status,
      );
      expect(outcome).toBe(refusedByContract ? 400 : 'ok');
    });
  }

  const changes: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
    ['sex and date of birth', { sex: 'female', birthDate: '1990-05-02' }],
    ['null clears a field', { birthDate: null, heightCm: null }],
    ['height and resting energy', { heightCm: 172.5, restingEnergyKcal: 1650, activityLevel: 'moderate' }],
    ['a height below 50 cm', { heightCm: 40 }],
    ['a fractional resting energy', { restingEnergyKcal: 1650.5 }],
    ['a sex outside the enum', { sex: 'x' }],
    ['a date that is not a date', { birthDate: '02/05/1990' }],
  ];
  for (const [what, body] of changes) {
    it(`UpdateHealthProfile: ${what}`, async () => {
      const refusedByContract = contractErrors('UpdateHealthProfile', { familyId: 'f-1', memberId: MARINA, ...body }) !== null;
      const gateway = createFakeHealthGateway(createFakeState());
      const outcome = await gateway.updateHealthProfile(MARINA, body).then(
        () => 'ok',
        (e: { status: number }) => e.status,
      );
      expect(outcome).toBe(refusedByContract ? 400 : 'ok');
    });
  }
});

describe('Fake health gateway: health profile (RN-SAU-PROGRESSO-011)', () => {
  it('reads null fields when nothing was informed, and the seeded profile of Guilherme', async () => {
    const gateway = createFakeHealthGateway(createFakeState());
    expect(await gateway.getHealthProfile(MARINA)).toMatchObject({ memberId: MARINA, sex: null, birthDate: null, heightCm: null, updatedAt: null });
    expect(await gateway.getHealthProfile(GUILHERME)).toMatchObject({ sex: 'male', birthDate: '1996-03-14' });
  });

  it('a dependent has no health profile (422 dependent-no-health-profile)', async () => {
    const gateway = createFakeHealthGateway(createFakeState());
    await expect(gateway.getHealthProfile(THEO)).rejects.toMatchObject({ status: 422, code: 'dependent-no-health-profile' });
    await expect(gateway.updateHealthProfile(THEO, { sex: 'male' })).rejects.toMatchObject({ status: 422, code: 'dependent-no-health-profile' });
  });

  it('an absent field does not change, null clears it; a future date of birth is refused', async () => {
    const state = createFakeState();
    const gateway = createFakeHealthGateway(state);
    await gateway.updateHealthProfile(GUILHERME, { heightCm: 180 });
    expect(await gateway.getHealthProfile(GUILHERME)).toMatchObject({ sex: 'male', birthDate: '1996-03-14', heightCm: 180 });
    await gateway.updateHealthProfile(GUILHERME, { birthDate: null });
    expect(await gateway.getHealthProfile(GUILHERME)).toMatchObject({ sex: 'male', birthDate: null, heightCm: 180 });
    await expect(gateway.updateHealthProfile(GUILHERME, { birthDate: '2026-12-09' })).rejects.toMatchObject({ status: 422, code: 'future-date' });
  });

  it('estimateInputs are saved in the profile with the assessment, under 18 is refused (estimate-adult-only)', async () => {
    const state = createFakeState();
    const gateway = createFakeHealthGateway(state);
    await gateway.recordBodyAssessment({ ...base, protocolId: 'jackson-pollock-3-male', estimateInputs: { sex: 'male', birthDate: '1996-03-14' } });
    expect(await gateway.getHealthProfile(MARINA)).toMatchObject({ sex: 'male', birthDate: '1996-03-14' });
    expect(state.entries.find((e) => e.assessmentId === 'a-9' && e.source === 'estimated_from_skinfolds')?.value).toBe(14.9);
    await expect(gateway.recordBodyAssessment({ ...base, assessmentId: 'a-10', protocolId: 'jackson-pollock-3-male', estimateInputs: { sex: 'male', birthDate: '2008-12-09' } })).rejects.toMatchObject({
      status: 422,
      code: 'estimate-adult-only',
    });
  });

  it('without estimateInputs it uses the profile, and saves the skinfolds alone when sex or date of birth is missing', async () => {
    const state = createFakeState();
    const gateway = createFakeHealthGateway(state);
    await gateway.recordBodyAssessment({ ...base, assessmentId: 'a-g', memberId: GUILHERME, protocolId: 'jackson-pollock-3-male' });
    expect(state.entries.some((e) => e.assessmentId === 'a-g' && e.source === 'estimated_from_skinfolds')).toBe(true);
    await gateway.recordBodyAssessment({ ...base, protocolId: 'jackson-pollock-3-male' });
    expect(state.entries.filter((e) => e.assessmentId === 'a-9').map((e) => e.source)).toEqual(['assessment', 'assessment', 'assessment']);
  });

  it('DIV-015 every active adult manages the dependents, a member outside the family is refused', async () => {
    const state = createFakeState();
    state.members = state.members.map((m) => (m.memberId === THEO ? { ...m, isGuardianOf: false } : m));
    const gateway = createFakeHealthGateway(state);
    await gateway.recordProgress({ memberId: THEO, performanceName: 'Nado contínuo', unit: 'm', value: 40, date: '2026-12-08' });
    await expect(gateway.recordProgress({ memberId: 'm-other-family', measureId: 'body-weight', unit: 'kg', value: 70, date: '2026-12-08' })).rejects.toMatchObject({ status: 403 });
  });
});
