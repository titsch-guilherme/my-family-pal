// CMD-AdminSetMemberMacroTargets and CMD-AdminSetDietaryRestrictions (RF-BKO-API-005): the commands on a member's data, for the
// operators. It is health data, so each step needs an open reveal of that member (RN-BKO-VISAO-005), and neither the effect
// nor the trail says a value.

import { sameValue, whileRevealed, type Reveals } from '@mfp/admin-kit/core';
import type { MemberRestrictions, MemberTargets, Targets } from '../domain/member-data.ts';
import { mirrorOf, type Change, type Described } from './admin-mirror.ts';
import { memberCommands, type MemberRef, type SetDietaryRestrictionsBody, type SetMemberMacroTargetsBody } from './member-commands.ts';
import type { RecipeDeps } from './recipe-commands.ts';

export interface AdminMemberDeps extends RecipeDeps {
  readonly reveals: Reveals;
}

/** Both bodies name the member. */
const memberOf = ({ memberId }: MemberRef) => memberId;

type Field<T> = readonly [field: string, name: string, of: (data: T | undefined) => unknown];

const targetOf = (field: keyof Targets) => (data: MemberTargets | undefined) => data?.targets?.[field] ?? null;

const TARGETS: ReadonlyArray<Field<MemberTargets>> = [
  ['targets.kcal', 'calorias', targetOf('kcal')],
  ['targets.proteinG', 'proteínas', targetOf('proteinG')],
  ['targets.carbsG', 'carboidratos', targetOf('carbsG')],
  ['targets.fatG', 'gorduras', targetOf('fatG')],
  ['targets.mode', 'modo de edição', targetOf('mode')],
  ['targets.percent', 'percentuais', targetOf('percent')],
];

const RESTRICTIONS: ReadonlyArray<Field<MemberRestrictions>> = [
  ['diet', 'dieta', (data) => data?.diet ?? null],
  ['restrictions', 'alergias e intolerâncias', (data) => [...(data?.restrictions ?? [])].sort()],
];

/** Which fields change, never their values. */
const describeFields =
  <T>(subject: string, fields: ReadonlyArray<Field<T>>) =>
  ({ before, after }: Change<T>): Described => {
    const changed = fields.filter(([, , of]) => !sameValue(of(before), of(after)));
    return {
      effect: changed.length === 0 ? `${subject} do membro: os valores ficam como estão.` : `${subject} do membro, mudam: ${changed.map(([, name]) => name).join('; ')}. A família vê o autor "Equipe My Family Pal".`,
      changes: changed.map(([field]) => ({ field })),
    };
  };

export const adminMemberCommands = (deps: AdminMemberDeps) => ({
  setMemberMacroTargets: whileRevealed(
    deps,
    memberOf,
    mirrorOf<AdminMemberDeps, SetMemberMacroTargetsBody, MemberTargets>(deps, 'targets', (d) => memberCommands(d).setMemberMacroTargets, describeFields('Na meta diária', TARGETS)),
  ),
  setDietaryRestrictions: whileRevealed(
    deps,
    memberOf,
    mirrorOf<AdminMemberDeps, SetDietaryRestrictionsBody, MemberRestrictions>(deps, 'restrictions', (d) => memberCommands(d).setDietaryRestrictions, describeFields('Nas restrições alimentares', RESTRICTIONS)),
  ),
});

export type AdminMemberCommands = ReturnType<typeof adminMemberCommands>;
