// CMD-AdminSetMemberMacroTargets and CMD-AdminSetDietaryRestrictions (RF-BKO-API-005): the commands on a member's data, for the
// operators. It is health data, so each step needs an open reveal of that member (RN-BKO-VISAO-005), and neither the effect
// nor the trail says a value.

import type { Session, TwoStepCommand } from '@mfp/admin-kit/core';
import { ForbiddenError } from '@mfp/service-kit/errors';
import type { MemberRestrictions, MemberTargets, Targets } from '../domain/member-data.ts';
import type { Reveals } from '../ports/reveals.ts';
import { mirrorOf, type Change, type Described } from './admin-mirror.ts';
import { memberCommands, type MemberRef, type SetDietaryRestrictionsBody, type SetMemberMacroTargetsBody } from './member-commands.ts';
import type { RunDeps } from './run.ts';

export interface AdminMemberDeps extends RunDeps {
  readonly reveals: Reveals;
}

/** Only for an operator who revealed the data of that member, while it lasts: 403 before anything is read or confirmed. */
const whileRevealed = <TBody extends MemberRef>({ reveals, clock }: AdminMemberDeps, command: TwoStepCommand<TBody>): TwoStepCommand<TBody> => {
  const assertRevealed = async ({ familyId, memberId }: TBody, { operator }: Session) => {
    const until = await reveals.until(familyId, memberId, operator.operatorId);
    if (!until || until <= clock.now()) throw new ForbiddenError('Reveal the sensitive data of this member first.', 'sensitive_not_revealed');
  };
  return {
    async preview(body, session) {
      await assertRevealed(body, session);
      const { effect } = await command.preview(body, session);
      return { effect, target: { type: 'member', id: body.memberId } };
    },
    async execute(body, session, call) {
      await assertRevealed(body, session);
      return command.execute(body, session, call);
    },
  };
};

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
    const changed = fields.filter(([, , of]) => JSON.stringify(of(before)) !== JSON.stringify(of(after)));
    return {
      effect: changed.length === 0 ? `${subject} do membro: os valores ficam como estão.` : `${subject} do membro, mudam: ${changed.map(([, name]) => name).join('; ')}. A família vê o autor "Equipe My Family Pal".`,
      changes: changed.map(([field]) => ({ field })),
    };
  };

export const adminMemberCommands = (deps: AdminMemberDeps) => ({
  setMemberMacroTargets: whileRevealed(
    deps,
    mirrorOf<AdminMemberDeps, SetMemberMacroTargetsBody, MemberTargets>(deps, 'targets', (d) => memberCommands(d).setMemberMacroTargets, describeFields('Na meta diária', TARGETS)),
  ),
  setDietaryRestrictions: whileRevealed(
    deps,
    mirrorOf<AdminMemberDeps, SetDietaryRestrictionsBody, MemberRestrictions>(deps, 'restrictions', (d) => memberCommands(d).setDietaryRestrictions, describeFields('Nas restrições alimentares', RESTRICTIONS)),
  ),
});

export type AdminMemberCommands = ReturnType<typeof adminMemberCommands>;
