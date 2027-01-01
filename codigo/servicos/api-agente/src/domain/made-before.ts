import type { Message, MessagePart } from './conversation.ts';
import { plain } from './plain-text.ts';

/** A change the assistant made in an answer, or proposed on its card: the tool and what it got. */
export interface Made {
  readonly tool: string;
  readonly args: Readonly<Record<string, unknown>>;
  /** Of the result card, which can be undone. */
  readonly actionId?: string;
  /** It waited for the touch of the person: the card says what became of it. */
  readonly onCard?: true;
}

const isUndone = ({ type, undo }: MessagePart): boolean => type === 'result_card' && (undo as { state?: unknown } | undefined)?.state === 'done';

/** What one answer changed, as things are now: without what was undone, and without what the person did not accept. */
export const madeIn = ({ made = [], parts }: Message): readonly Made[] =>
  made.filter(({ actionId, onCard }) => {
    if (!onCard) return !parts.some((part) => isUndone(part) && part.actionId === actionId);
    const isAccepted = parts.some(({ type, state }) => (type === 'confirmation' && state === 'confirmed') || (type === 'proposal' && state === 'saved'));
    return isAccepted && !parts.some((part) => isUndone(part) || (part.type === 'notice' && part.kind === 'error'));
  });

const isObject = (value: unknown): value is Readonly<Record<string, unknown>> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Nothing in one is different in the other. What only one of them says is a default the other left out. */
const agrees = (one: unknown, other: unknown): boolean => {
  if (isObject(one) && isObject(other)) return Object.entries(one).every(([key, value]) => other[key] === undefined || agrees(value, other[key]));
  if (Array.isArray(one) && Array.isArray(other)) return one.length === other.length && one.every((value, index) => agrees(value, other[index]));
  if (typeof one === 'string' && typeof other === 'string') return plain(one).trim() === plain(other).trim();
  return one === other;
};

export const wasMade = (before: readonly Made[], tool: string, args: unknown): boolean => before.some((each) => each.tool === tool && agrees(each.args, args));

const words = (list: string): RegExp => new RegExp(`\\b(${list})\\b`);

/** Asks or doubts whether it was done: the numbers and the "mesmo" of "registrou as 10 mesmo?" are about what is done. */
const CHECKS = words(
  // Any verb of what someone else did, such as "cancelou" and "concluiu".
  '(?!estou)[a-z]{3,}(ou|iu|aram|iram)|removeu|fez|(registr|anot|grav|salv|lanc|adicion|acrescent|coloc|cadastr|cri|atualiz|alter|mud|troc|ajust|marc|apag|cancel|arquiv|descart|finaliz|encerr|inici|copi|duplic|aprov)ad[oa]s?|(inclu|exclu|conclu|remov|defin|corrig|convert)id[oa]s?|(tem|tens) certeza|deu certo|did (you|it|that)|have you|(has|was|is) (it|that|this)|(were|are) (they|those|you)',
);
const DENIES = words('nao|nem|nada|nunca|sem|dont|do not|not|never|nothing|no need');
const AGAIN = words('outr[oa]s?|mais (um|uma|\\d+|dois|duas|tres)|de novo|novamente|outra vez|igual|iguais|mesm[oa]s?|tambem|another|again|same|one more|\\d+ more|too|as well');
const ASKS = words(
  '(registr|anot|grav|salv|lanc|adicion|acrescent|cadastr|cri|atualiz|alter|mud|troc|ajust|marc|desmarc|apag|remov|tir|cancel|arquiv|descart|finaliz|encerr|inici|comec|copi|duplic|repet|aprov|bot|faz|mont|coloc)(a|e|ar|er)|(marqu|desmarqu|coloqu|troqu|apagu|dupliqu)e|(inclu|exclu|conclu)(a|i|ir)|repita|faca|ponha|poe|por|comece|quero|log|record|save|add|create|update|change|set|swap|mark|unmark|delete|remove|cancel|archive|discard|finish|end|start|copy|approve|repeat|redo|put',
);
/** Tells what the person did, or a value to keep. */
const TELLS = words('fiz|fizemos|comi|comemos|bebi|tomei|almocei|jantei|lanchei|pesei|treinei|corri|medi|comprei|terminei|acabei|conclui|feit[oa]|pront[oa]|did|ate|drank|had|done|weighed|finished|\\d+|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|doze|quinze|vinte|trinta|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty');
const AGREES = /^(sim|isso|pode|claro|quero|manda|bora|com certeza|por favor|yes|yep|yeah|sure|please|go ahead|do it)\b/;

/**
 * Whether a message asks for something to be done, and not about what was done before. By words, and only to let the same
 * change be made a second time: when it is wrong, the assistant says that it was done already and offers another.
 * [asked]: what the assistant wrote last ends in a question, and "sim" answers it.
 */
export const asksForMore = (text: string, asked: boolean): boolean =>
  (text.match(/[^.?!;,\n]+[.?!;,\n]*/g) ?? []).some((clause) => {
    const said = plain(clause).trim();
    if (CHECKS.test(said)) return false;
    if (AGAIN.test(said) && !DENIES.test(said)) return true;
    if (DENIES.test(said)) return false;
    const isQuestion = clause.includes('?');
    return ASKS.test(said) || (!isQuestion && (TELLS.test(said) || (asked && AGREES.test(said))));
  });
