import { DomainError } from '@mfp/service-kit/errors';
import { assertAccess } from './access.ts';
import { ACTIVITY_LEVELS } from './catalogs.ts';
import type { DirectoryMember, FamilyDirectory, HealthProfile, HealthSex } from './model.ts';
import type { Work } from './work.ts';

// Health profile of an adult member (RN-SAU-PROGRESSO-011, DEC-121): one optional home for sex, birth date, height,
// activity level and resting energy, used only in calculations. Read and changed by whoever reads and changes the
// member's health data (the adult and the other active adults, DIV-015); dependents have no profile.

const invalid = (code: string, message: string, pointer?: string): DomainError =>
  new DomainError(code, message, 422, pointer ? [{ pointer, detail: message }] : undefined);

/** The target member, checked: same access as the other health data, and an adult (dependents have no profile). */
export const profileMember = (directory: FamilyDirectory, actor: DirectoryMember, memberId: string): DirectoryMember => {
  const target = assertAccess(directory, actor, memberId);
  if (target.kind !== 'adult') throw invalid('dependent-no-health-profile', 'Dependents have no health profile.');
  return target;
};

/** Changed fields of the profile: absent keeps the stored value, `null` clears it. */
export interface HealthProfilePatch {
  readonly sex?: HealthSex | null;
  readonly birthDate?: string | null;
  readonly heightCm?: number | null;
  readonly activityLevel?: string | null;
  readonly restingEnergyKcal?: number | null;
}

/** The fields the body fat estimate needs that the profile does not have (RN-SAU-PROGRESSO-010). */
export const missingForEstimate = (profile: HealthProfile | undefined): Array<'sex' | 'birthDate'> => [
  ...(profile?.sex ? [] : (['sex'] as const)),
  ...(profile?.birthDate ? [] : (['birthDate'] as const)),
];

/**
 * Applies a patch to the member's profile and emits `HealthProfileUpdated` with the values (DEC-744). Used by
 * CMD-UpdateHealthProfile and by CMD-RecordBodyAssessment (sex and birth date informed before the estimate).
 */
export const writeProfile = (work: Work, actor: DirectoryMember, memberId: string, patch: HealthProfilePatch): HealthProfile => {
  if (patch.birthDate && patch.birthDate > work.today) throw invalid('future-date', 'The birth date cannot be after today.', '/birthDate');
  if (patch.activityLevel && !ACTIVITY_LEVELS.has(patch.activityLevel)) {
    throw invalid('activity-level-not-found', 'Activity level is not in the catalog.', '/activityLevel');
  }
  const current = work.get('PROFILE', memberId);
  const pick = <K extends keyof HealthProfilePatch>(key: K): NonNullable<HealthProfilePatch[K]> | null =>
    (patch[key] !== undefined ? patch[key] : (current?.[key] ?? null)) as NonNullable<HealthProfilePatch[K]> | null;
  const profile: HealthProfile = {
    kind: 'PROFILE',
    id: memberId,
    familyId: work.familyId,
    memberId,
    version: current?.version ?? 0,
    sex: pick('sex'),
    birthDate: pick('birthDate'),
    heightCm: pick('heightCm'),
    activityLevel: pick('activityLevel'),
    restingEnergyKcal: pick('restingEnergyKcal'),
    updatedBy: actor.memberId,
    updatedAt: work.now,
  };
  work.put(profile);
  work.emit(
    'HealthProfileUpdated',
    { memberId, updatedBy: actor.memberId, updatedAt: work.now, sex: profile.sex, birthDate: profile.birthDate, heightCm: profile.heightCm, activityLevel: profile.activityLevel, restingEnergyKcal: profile.restingEnergyKcal },
    memberId,
    memberId,
  );
  return profile;
};

/** CMD-UpdateHealthProfile (RF-SAU-PROGRESSO-008, RN-SAU-PROGRESSO-011). */
export const updateHealthProfile = (
  work: Work,
  directory: FamilyDirectory,
  actor: DirectoryMember,
  input: HealthProfilePatch & { readonly memberId: string },
) => {
  profileMember(directory, actor, input.memberId);
  const { memberId, ...patch } = input;
  const profile = writeProfile(work, actor, memberId, patch);
  return { memberId: profile.memberId };
};
