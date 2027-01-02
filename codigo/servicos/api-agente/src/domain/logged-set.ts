import type { Message } from './conversation.ts';
import { isOffPhone, madeIn } from './made-before.ts';
import type { WorkoutContext } from './workout.ts';

const TOOL = 'log_workout_set';

const WORDS = 'cinco|seis|sete|oito|nove|dez|onze|doze|quinze|vinte|trinta|quarenta|cinquenta|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty';
/** From 5: "fiz 3" and "fiz mais duas" may count sets. */
const COUNT = `(([5-9]|\\d{2,3}|${WORDS})( ?(reps?|repeticoes))?|\\d+ ?(reps?|repeticao|repeticoes))`;
const WEIGHT = `(\\d+([.,]\\d+)?|${WORDS})( ?(kgs?|quilos?|kilos?|lbs?|libras?|pounds?))?`;
/** "10 com 30". Not "3x10" nor "3 por 10", which are sets and not one set. */
const SET = `${COUNT}( (com|with|at) ${WEIGHT})?`;
const AGAIN = 'de novo|novamente|outra vez|tambem|again|too';
const NOW = 'agora|now';
const LOG = '(registra|registre|anota|anote|log|record)';

/** The whole message says what one set had: any other word leaves it to the model. */
const SAID = new RegExp(`^((eu |i )?((ja|agora|just|now) )?(fiz|repeti|did|repeated)|${LOG})( (mais|another|outra|outra de))? ${SET}( (${AGAIN}|${NOW}))?$`);
const MORE = '(mais (uma|1)|outra|one more|another( one)?)( (serie|set))?( igual)?';
/**
 * Says only that it is one more, like the one logged just now. "Foi outra" corrects what was logged, and "mais uma agora",
 * without a verb, may be the one about to start.
 */
const ONE_MORE = new RegExp(
  `^(((fiz|did|${LOG}) ${MORE}|foi mais (uma|1)( serie)?( igual)?|(fiz|repeti|did|repeated) (a mesma( serie)?|outra igual|igual|the same( set)?))( (${AGAIN}|${NOW}))?|(${MORE}|de novo|same again)( (${AGAIN}))?)$`,
);
/** Nothing but that the set is done. In English, "done" may as well end the workout: it is left to the model. */
const DONE = /^(feito|pronto)$/;
/** "De novo!" complains of a set logged twice, and "mais uma..." leaves the rest unsaid. */
const COMPLAINS = /^(de novo|same again)\s*!|\.\.\s*$/i;

/** Lower case and without accents, with the comma of "32,5" kept. */
const bare = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[.!\s]+$/u, '')
    .replace(/,(?!\d)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * A set of this exercise was logged, and this one is planned. What the panel lacks, the tool says, and the model asks: left to
 * the model, it told that the set was logged. The last one without repetitions may be done already, unless the app says it is not.
 */
const hasNextSet = ({ setIndex, setCount, suggestedReps, setDone }: WorkoutContext): boolean => setIndex > 0 && setIndex < setCount && !setDone && (Boolean(suggestedReps) || setIndex < setCount - 1 || setDone === false);

/** A tool used without asking the model whether to. */
export interface SureTool {
  readonly tool: string;
  /** What the model may fill in, because the message says it. The rest comes from the panel, or the model would correct the set before, or make up a value. */
  readonly keeps: readonly string[];
}

/** None of these messages says which set it was: it is the one on the panel. */
const VALUES: SureTool = { tool: TOOL, keeps: ['reps', 'loadKg', 'durationSeconds', 'distanceMeters'] };
const FROM_PANEL: SureTool = { tool: TOOL, keeps: [] };

/**
 * The tool that a message surely asks for, in the middle of a workout: the one that logs the set. By words, few and whole,
 * because it is used without asking the model whether to: after "tem certeza?" it doubts the sets before, and refuses the
 * new one (DIV-2818). "Feito" alone logs the next planned set as the panel has it (DEC-2952). [history]: without the
 * message of now.
 */
export const setToolFor = (text: string, history: readonly Message[], workout: WorkoutContext): SureTool | undefined => {
  const said = bare(text);
  if (SAID.test(said)) return VALUES;
  const isDone = DONE.test(said) && hasNextSet(workout);
  const last = history.findLast(({ role }) => role === 'assistant');
  if (!last || !(isDone || ONE_MORE.test(said)) || COMPLAINS.test(text.trim())) return undefined;
  // "Outra" may answer what was asked.
  const isAsking = last.parts.some(({ type, text: written }) => type === 'text' && String(written).includes('?'));
  // What the phone did not apply, or was undone there, is not one to repeat.
  return !isAsking && !last.parts.some(isOffPhone) && madeIn(last).some(({ tool }) => tool === TOOL) ? (isDone ? FROM_PANEL : VALUES) : undefined;
};

const ORDINALS = 'primeir[ao]|segunda|terceir[ao]|quart[ao]|quint[ao]|first|second|third|fourth|fifth';
/** Of a set done before: which one it was, or that it was not as logged. "A última" may as well be the one just finished. */
const OF_ONE_DONE = new RegExp(
  `(^|[^a-z])(corrig\\w*|correc\\w*|correct\\w*|fix|errad[ao]|errei|wrong|mistake|na verdade|actually|era|eram|foi|foram|was|were|nao|not|mud\\w+|troc\\w+|alter\\w+|ajust\\w+|change|anterior|previous|${ORDINALS}|(serie|set) (n\\S* )?(\\d+|um|uma|dois|duas|tres|quatro|cinco|one|two|three|four|five))([^a-z]|$)`,
);
const ONE_ELSE = /(^|[^a-z])(mais (um|uma|1)|a mais|outra|one more|another|extra)([^a-z]|$)/;

/**
 * Whether the message, or what it answers, is about a set that is already done. Logging over it replaces what the person did,
 * and without this, nobody asked for that: the model chose the set by itself (DEC-2952). [history]: without the message of now.
 */
export const isOfSetDone = (text: string, history: readonly Message[]): boolean => {
  const said = bare(text);
  if (ONE_ELSE.test(said)) return false;
  if (OF_ONE_DONE.test(said)) return true;
  const asked = bare((history.findLast(({ role }) => role === 'assistant')?.parts ?? []).flatMap(({ type, text: written }) => (type === 'text' ? [String(written)] : [])).join(' '));
  // A question that offers both is not answered by "sim".
  return asked.includes('?') && OF_ONE_DONE.test(asked) && !ONE_ELSE.test(asked);
};
