// The operators' commands on the workouts, the plan and the goals of a member (RF-BKO-API-009). It is health data, so each step
// needs an open reveal of that member (RN-BKO-VISAO-005), and neither the effect nor the trail says a value.

import { whileRevealed, type Reveals } from '@mfp/admin-kit/core';
import type { DocKind, DocMap } from '../domain/model.ts';
import { mirrorOf, type Change, type ChangesOf, type Described } from './admin-mirror.ts';
import type { CommandDeps, CommandHandlers } from './commands.ts';

export interface AdminCommandDeps extends CommandDeps {
  readonly reveals: Reveals;
}

type BodyOf<N extends keyof CommandHandlers> = Parameters<CommandHandlers[N]>[1];
type Owned = 'WORKOUT' | 'PLAN' | 'GOAL';
type Field<K extends DocKind> = readonly [field: keyof DocMap[K] & string, name: string];

const TEAM_IS_AUTHOR = 'A família vê o autor "Equipe My Family Pal".';

/** Whose data changed, and which fields: never their values. Of a new or a deleted document, only that it is one. */
const trailOf = <K extends Owned>(what: string, { before, after }: Change<K>, fields: ReadonlyArray<Field<K>>): Described['changes'] => {
  const member = { field: 'member', after: (after ?? before)?.memberId };
  return [member, ...(before && after ? fields.map(([field]) => ({ field: `${what}.${field}` })) : [{ field: before ? `${what}.deleted` : `${what}.created` }])];
};

const changedFields = <K extends Owned>({ before, after }: Change<K>, fields: ReadonlyArray<Field<K>>) =>
  fields.filter(([field]) => JSON.stringify(before?.[field]) !== JSON.stringify(after?.[field]));

const inWords = <K extends Owned>(subject: string, fields: ReadonlyArray<Field<K>>) =>
  fields.length === 0 ? `${subject}, os valores ficam como estão.` : `${subject}, mudam: ${fields.map(([, name]) => name).join('; ')}.`;

const WORKOUT: ReadonlyArray<Field<'WORKOUT'>> = [
  ['name', 'nome'],
  ['estimatedMinutes', 'duração'],
  ['exercises', 'exercícios e séries'],
];

const PLAN: ReadonlyArray<Field<'PLAN'>> = [
  ['name', 'nome'],
  ['model', 'modelo'],
  ['days', 'dias da semana'],
  ['cycle', 'sequência de treinos'],
  ['active', 'plano ativo'],
];

const GOAL: ReadonlyArray<Field<'GOAL'>> = [
  ['title', 'título'],
  ['targetValue', 'alvo'],
  ['deadline', 'prazo'],
  ['status', 'estado'],
];

const describeWorkout = (changesOf: ChangesOf): Described => {
  const change = changesOf('WORKOUT')[0] as Change<'WORKOUT'>;
  const fields = changedFields(change, WORKOUT);
  const inPlan = changesOf('PLAN').length > 0;
  const effect = () => {
    if (!change.before) return `Um treino novo entra nos treinos do membro${inPlan ? ' e no plano ativo' : ', fora do plano'}. ${TEAM_IS_AUTHOR}`;
    if (!change.after) return `O treino é excluído${inPlan ? ' e sai do plano, onde o lugar dele vira descanso' : ''}. As sessões já registradas ficam.`;
    return `${inWords('No treino do membro', fields)} As sessões já registradas não mudam.`;
  };
  return { effect: effect(), changes: trailOf('workout', change, fields) };
};

const describePlan = (changesOf: ChangesOf): Described => {
  const plans = changesOf('PLAN');
  const change = plans.find(({ after }) => after?.active) as Change<'PLAN'>;
  const fields = changedFields(change, PLAN);
  const effect = change.before ? inWords('No plano de treino do membro', fields) : `O membro passa a seguir um plano de treino novo. ${TEAM_IS_AUTHOR}`;
  return { effect: `${effect}${plans.length > 1 ? ' O plano que ele segue hoje fica guardado.' : ''}`, changes: trailOf('plan', change, fields) };
};

const describeGoal = (changesOf: ChangesOf): Described => {
  const change = changesOf('GOAL')[0] as Change<'GOAL'>;
  const fields = changedFields(change, GOAL);
  const effect = () => {
    if (!change.before) return `O membro ganha um objetivo novo, e o valor inicial vira um registro de hoje. ${TEAM_IS_AUTHOR}`;
    if (!change.after) return `O objetivo é excluído, com os registros que são só dele: ${changesOf('ENTRY').filter(({ after }) => !after).length}. Não dá para desfazer.`;
    return inWords('No objetivo do membro', fields);
  };
  return { effect: effect(), changes: trailOf('goal', change, fields) };
};

const ofMember = ({ memberId }: { readonly memberId: string }) => memberId;

export const adminCommands = (deps: AdminCommandDeps) => {
  const { repo } = deps;
  const ownerOf = async (familyId: string, kind: Owned, id: string) => (await repo.get(familyId, kind, id))?.memberId;
  const ofWorkout = ({ familyId, workoutId }: { readonly familyId: string; readonly workoutId: string }) => ownerOf(familyId, 'WORKOUT', workoutId);
  const ofGoal = ({ familyId, goalId }: { readonly familyId: string; readonly goalId: string }) => ownerOf(familyId, 'GOAL', goalId);
  return {
    createWorkout: whileRevealed(deps, ofMember, mirrorOf<BodyOf<'createWorkout'>>(deps, (h) => h.createWorkout, describeWorkout)),
    updateWorkout: whileRevealed(deps, ofWorkout, mirrorOf<BodyOf<'updateWorkout'>>(deps, (h) => h.updateWorkout, describeWorkout)),
    deleteWorkout: whileRevealed(deps, ofWorkout, mirrorOf<BodyOf<'deleteWorkout'>>(deps, (h) => h.deleteWorkout, describeWorkout)),
    setWorkoutPlan: whileRevealed(deps, ofMember, mirrorOf<BodyOf<'setWorkoutPlan'>>(deps, (h) => h.setWorkoutPlan, describePlan)),
    createGoal: whileRevealed(deps, ofMember, mirrorOf<BodyOf<'createGoal'>>(deps, (h) => h.createGoal, describeGoal)),
    updateGoal: whileRevealed(deps, ofGoal, mirrorOf<BodyOf<'updateGoal'>>(deps, (h) => h.updateGoal, describeGoal)),
    deleteGoal: whileRevealed(deps, ofGoal, mirrorOf<BodyOf<'deleteGoal'>>(deps, (h) => h.deleteGoal, describeGoal)),
  };
};

export type AdminCommands = ReturnType<typeof adminCommands>;
