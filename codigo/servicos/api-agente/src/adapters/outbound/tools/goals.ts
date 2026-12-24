import type { ToolContext } from '../../../ports/tools.ts';
import { PROTOCOLS } from './card-lines.generated.ts';
import { card, cardOfSomeone, type Args } from './confirmation-card.ts';
import { MAX_VALUE, amountLabel, dayLabel, joined, measureLabel, textOf, type Measured, type TextKey } from './labels.ts';
import { invalid, isRefusal, targetOf } from './reads.ts';
import type { DescribeDirect } from './results.ts';

type Status = 'active' | 'completed' | 'archived';

interface Goal extends Measured {
  readonly memberId: string;
  readonly unit: string;
  readonly title: string;
  readonly initialValue: number;
  readonly targetValue: number;
  readonly deadline: string | null;
  readonly status: Status;
  readonly entryCount: number;
}

/** The service makes the title of a goal without one of its target, which alone does not say which goal it is. */
const nameOf = (goal: Goal, { locale }: ToolContext): string => {
  const generated = `${goal.targetValue} ${goal.unit}`;
  return [generated, `${goal.performanceName}: ${generated}`].includes(goal.title) ? measureLabel(goal, locale) : goal.title;
};

const rangeOf = (goal: Pick<Goal, 'initialValue' | 'targetValue'> & Measured, { locale }: ToolContext): string =>
  `${amountLabel(goal.initialValue, goal, locale)} → ${amountLabel(goal.targetValue, goal, locale)}`;

const dueOf = (deadline: unknown, context: ToolContext): string =>
  deadline ? textOf('goals.due', context.locale, { date: dayLabel(String(deadline), context) }) : textOf('goals.noDeadline', context.locale);

/** Which measure it is, and nothing of its values (RN-IA-LIMITES-015). */
const recordOf = (title: TextKey, goal: Measured, { locale }: ToolContext): string => `${textOf(title, locale)}: ${measureLabel(goal, locale)}`;

export const createGoal: DescribeDirect = async (args, context, read) => {
  const whose = await targetOf(read, context, String(args.memberId));
  if (isRefusal(whose)) return whose;
  const goal = { ...(args.type === 'body_weight' ? { measureId: 'body-weight' } : {}), ...args } as Measured & Pick<Goal, 'initialValue' | 'targetValue'>;
  const title = String(args.title ?? measureLabel(goal, context.locale));
  const range = rangeOf(goal, context);
  return {
    title: 'goals.create',
    value: joined(title, range),
    record: recordOf('goals.create', goal, context),
    ...whose,
    result: { title, meta: joined(range, textOf('goals.percentDone', context.locale, { percent: '0%' }), dueOf(args.deadline, context)), link: { destination: 'health.goal' } },
    createdId: (made) => (made as { goalId: string }).goalId,
  };
};

const CHANGES: Readonly<Record<Status, TextKey>> = { active: 'goals.reactivate', completed: 'goals.completeGoal', archived: 'goals.archive' };
const STATES: Readonly<Record<Status, TextKey | undefined>> = { active: undefined, completed: 'goals.completed', archived: 'goals.archived' };

export const updateGoal: DescribeDirect = async (args, context, read) => {
  const { goalId, ...patch } = args as { readonly goalId: string } & Partial<Pick<Goal, 'title' | 'targetValue' | 'deadline' | 'status'>>;
  if (Object.keys(patch).length === 0) return invalid('Nothing to change was given.');
  const goal = await read<Goal>('health', 'GetGoal', { goalId });
  const whose = await targetOf(read, context, goal.memberId);
  if (isRefusal(whose)) return whose;
  const next: Goal = { ...goal, ...patch };
  const name = patch.title ?? nameOf(goal, context);
  const title = next.status === goal.status ? 'goals.editTitle' : CHANGES[next.status];
  const state = STATES[next.status];
  const meta = joined(state && textOf(state, context.locale), rangeOf(next, context), dueOf(next.deadline, context));
  return { title, value: joined(name, meta), record: recordOf(title, goal, context), ...whose, result: { title: name, meta, link: { destination: 'health.goal', entityId: goalId } } };
};

/** Its entries go with it: with more than the starting one, that has to be said and accepted (RN-SAU-OBJETIVO-007). */
export const deleteGoal = card(async (read, { goalId }, context) => {
  const { locale } = context;
  const goal = await read<Goal>('health', 'GetGoal', { goalId: String(goalId) });
  const whose = await targetOf(read, context, goal.memberId);
  if (isRefusal(whose)) return whose;
  const measure = measureLabel(goal, locale);
  const onlyInitial = goal.entryCount <= 1;
  const texts = { count: String(goal.entryCount), measure: goal.measureId ? `${measure.charAt(0).toLocaleLowerCase(locale)}${measure.slice(1)}` : measure };
  const effect = onlyInitial ? textOf('goals.deleteSimpleBody', locale) : textOf('goals.deleteBody', locale, texts);
  const { note: who = '', ...shown } = cardOfSomeone(whose, ['data', measure], ['effect', effect]);
  return {
    level: onlyInitial ? 'simple' : 'reinforced',
    title: 'goals.deleteTitle',
    params: { name: nameOf(goal, context) },
    ...shown,
    note: joined(who, effect),
    confirm: 'common.delete',
    irreversible: true,
    recorded: { params: { name: measure }, note: who },
  };
});

/** Pieces in as few lines as they fit. */
const linesOf = (pieces: readonly string[]): string[] =>
  pieces.reduce<string[]>((lines, piece) => {
    const last = lines.at(-1);
    const longer = last === undefined ? undefined : joined(last, piece);
    return longer !== undefined && longer.length <= MAX_VALUE ? [...lines.slice(0, -1), longer] : [...lines, piece];
  }, []);

/** What the service would refuse after the touch, said before it. */
const problemOf = ({ protocolId, date, measures }: Args, { today }: ToolContext): string | undefined => {
  if (String(date) > today) return 'The date is in the future.';
  const ids = (measures as ReadonlyArray<{ readonly measureId: string }>).map(({ measureId }) => measureId);
  if (new Set(ids).size !== ids.length) return 'Each measure goes in once.';
  const required = protocolId ? (PROTOCOLS[String(protocolId)]?.measures ?? []) : ids;
  const missing = required.filter((id) => !ids.includes(id));
  if (missing.length > 0) return `The protocol also needs: ${missing.join(', ')}. With only some of them, use protocolId null.`;
  const extra = ids.filter((id) => !required.includes(id));
  return extra.length > 0 ? `Not in the protocol: ${extra.join(', ')}.` : undefined;
};

export const recordBodyAssessment = card(async (read, args, context) => {
  const { locale } = context;
  const problem = problemOf(args, context);
  if (problem) return invalid(problem);
  const whose = await targetOf(read, context, String(args.memberId));
  if (isRefusal(whose)) return whose;
  const measures = args.measures as ReadonlyArray<{ readonly measureId: string; readonly value: number }>;
  const values = measures.map((each) => `${measureLabel(each, locale)} ${amountLabel(each.value, each, locale)}`);
  return {
    title: 'assessment.confirmTitle',
    params: { date: dayLabel(String(args.date), context) },
    ...cardOfSomeone(whose, ['change', PROTOCOLS[String(args.protocolId)]?.[locale] ?? textOf('assessment.protocolCustomName', locale)], ...linesOf(values).map((line) => ['data', line] as const)),
  };
});
