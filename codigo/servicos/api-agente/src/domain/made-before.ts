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
  /** Sent to the phone, which told that it did not apply it, or that the person undid it there. */
  readonly offPhone?: true;
  /** Of what it created, to be changed later: the arguments do not have it. */
  readonly id?: string;
}

/** What a tool creates, such as "recipe". Its opposite is the "update_" with the same ending. */
const createdKind = (tool: string): string | undefined => /^(?:create|propose)_(.+)$/.exec(tool)?.[1];

/** The link of the card goes to what was created. Of a plan or a meal, it goes to the page of the member, whose id would be another thing. */
const createdId = ({ tool, actionId, onCard }: Made, parts: readonly MessagePart[]): string | undefined => {
  if (!createdKind(tool)) return undefined;
  const card = parts.find((part) => (onCard ? part.type === 'proposal' && part.kind === 'recipe' : part.type === 'result_card' && part.actionId === actionId));
  return (card?.link as { entityId?: string } | undefined)?.entityId;
};

export const isUndone = ({ type, undo }: MessagePart): boolean => type === 'result_card' && (undo as { state?: unknown } | undefined)?.state === 'done';

const SESSION_TOOLS: Readonly<Record<string, string>> = { start: 'start_workout_session', log_set: 'log_workout_set', finish: 'finish_workout_session', discard: 'discard_workout_session' };

/** The phone said that it did not apply it, or that the person undid it there. */
export const isOffPhone = ({ type, state }: MessagePart): boolean => type === 'session_action' && (state === 'stale' || state === 'undone' || state === 'failed');

/** What one answer changed, as things are now: without what was undone, and without what the person did not accept. What is off the phone is marked. */
export const madeIn = ({ made = [], parts, state: answer }: Message): readonly Made[] =>
  made.map((each): Made => {
    const id = createdId(each, parts);
    return { ...each, ...(id ? { id } : {}), ...(parts.some((part) => isOffPhone(part) && SESSION_TOOLS[String(part.action)] === each.tool) ? { offPhone: true } : {}) };
  }).filter(({ actionId, onCard }) => {
    if (!onCard) return !parts.some((part) => isUndone(part) && part.actionId === actionId);
    // Touched, and nobody knows yet whether it was made.
    if (answer === 'interrupted') return false;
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

/** What a change that did not say them was about: the person of the chat, on that day. */
export type Defaults = Readonly<Record<'memberId' | 'date', string>>;

/** One of these changes only what it says: with one more field, it is another change. */
const isPartial = (tool: string): boolean => tool.startsWith('update_');

/**
 * Whether the same tool already made it. Without "memberId", it was for the person of the chat: the same weight for someone
 * else is another change, and saying that it was made would not be true.
 */
export const wasMade = (before: readonly Made[], tool: string, args: unknown, defaults: Defaults): boolean =>
  before.some((each) => each.tool === tool && agrees({ ...defaults, ...each.args }, args) && !(isPartial(tool) && isObject(args) && Object.keys(args).some((key) => !(key in defaults) && !(key in each.args))));

/**
 * What this creation would repeat, when the person only asked to change it (DIV-2836): the same kind of thing, with the same
 * name, which is still there. Of someone else, it is another thing: changing this one would change what nobody asked to.
 */
export const createdBefore = (before: readonly Made[], tool: string, args: unknown, { memberId }: Pick<Defaults, 'memberId'>): Made | undefined => {
  const kind = createdKind(tool);
  if (!kind || !isObject(args) || typeof args.name !== 'string') return undefined;
  const name = plain(args.name).trim();
  const isOfSame = (each: Made): boolean => (each.args.memberId ?? memberId) === (args.memberId ?? memberId);
  const deleted = new Set(before.filter((each) => each.tool.startsWith('delete_')).flatMap((each) => Object.values(each.args)));
  return before.findLast((each) => each.id && !deleted.has(each.id) && createdKind(each.tool) === kind && isOfSame(each) && plain(String(each.args.name)).trim() === name);
};

const words = (list: string): RegExp => new RegExp(`\\b(${list})\\b`);

const PT_DONE = '(registr|anot|grav|lanc|adicion|acrescent|coloc|cadastr|cri|atualiz|alter|mud|troc|ajust|marc|apag|cancel|arquiv|descart|finaliz|encerr|inici|copi|duplic|aprov)ad[oa]s?|(inclu|exclu|conclu|remov|defin|corrig|convert)id[oa]s?|salv[oa]s';
/** Asks or doubts whether it was done: the numbers and the "mesmo" of "registrou as 10 mesmo?" are about what is done. */
const CHECKS = words(
  // Any verb of what someone else did, or of what is on the screen, such as "cancelou", "concluiu" and "apareceu".
  `(?!estou)[a-z]{3,}(ou|iu|eu|aram|iram|eram)|fez|${PT_DONE}|salvo|(foi|esta|ta|fica) (mesmo |ja |realmente )?(salva|feit[oa]|pront[oa])|(tem|tens|ter) certeza|tem (um|uma|\\d+|dois|duas|tres)|deu (certo|(pra|para) (?!faz))|(?<!\\b(i|just) )did (you|it|that|this|they|my|the(?! same))|have you|(has|was|were|is|are) (it|that|this|they|those|you|the|my)`,
);
/** Said with words of a request, and asking for nothing: "obrigado por registrar", "até amanhã", "isso mesmo", "você também", "muito bem feito". */
const PLEASANTRIES =
  /\b((obrigad[oa]|brigad[oa]|valeu|gracas|thanks|thank you) (por|pel[oa]|a|for)( the)?( [a-z]+)?|por (isso|hoje|enquanto|ora|agora|que|favor)|ate (a|o|amanha|mais|logo|ja|la|breve|depois|segunda|terca|quarta|quinta|sexta|sabado|domingo)|(voce|vc|ti) tambem|you too|(isso|e|serio|jura|verdade|certo|ta|esta|foi|sim) mesmo(?! (peso|valor|tempo|treino|dia))|(bem|well) (feito|done)|faz sentido|tanto faz)\b/g;
/** Asks to look, and not to do: "confere de novo", "quero ver se foi". */
const LOOKS = /^(por favor |pode |so |eu |please |can you |could you )*(quero (saber|ver|conferir|confirmar|ter|entender)|confere|confira|confirma|confirme|verifica|verifique|checa|olha|olhe|veja|ve|mostra|check|look|see|show|confirm)\b/;
const DENIES = words('nao|nem|nada|nunca|sem|dont|do not|not|never|nothing|no need');
const AGAIN = words('outr[oa]s?|mais (um|uma|\\d+|dois|duas|tres)|de novo|[dn][ei]novo|novamente|outra vez|igual|iguais|idem|mesm[oa]s?|tambem|another|again|same|one more|\\d+ more|too|as well');
const ASKS = words(
  '(registr|anot|grav|salv|lanc|adicion|acrescent|cadastr|cri|atualiz|alter|mud|troc|ajust|marc|desmarc|apag|remov|tir|cancel|arquiv|descart|finaliz|encerr|inici|comec|copi|duplic|repet|aprov|bot|faz|mont|coloc)(a|e|ar|er)|(marqu|desmarqu|coloqu|troqu|apagu|dupliqu)e|(inclu|exclu|conclu)(a|i|ir)|repita|faca|ponha|poe|por|comece|quero|(?<!\\b(the|my|a|this|that|your|last|next|first) )(log|record|save|add|create|update|change|set|swap|mark|unmark|delete|remove|cancel|archive|discard|finish|end|start|copy|approve|repeat|redo|put)',
);
/** "O que esse plano inclui?" wants to know: the verb is not a request. */
const WANTS_TO_KNOW = /^(e |and )?(o que (?!acha)|qual|quais|quant[oa]s?|quando|onde|quem|por que|what (?!about)|whats|which|how (many|much|long)|when|where|who|why)\b/;
/** Says that what was logged was something else, and gives nothing to log in its place. */
const CORRECTS = /^(nao |mas |e )*(foi|era) (uma? |a |o )?outr[oa]( [a-z]+)?$/;
/** Tells what the person did. */
const DID = words('fiz|fizemos|comi|comemos|bebi|tomei|almocei|jantei|lanchei|pesei|treinei|corri|medi|comprei|terminei|acabei|conclui|feit[oa]|pront[oa]|did|ate|drank|had|done|weighed|finished');
/** A value to keep. */
const VALUES = words(
  '\\d+|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|quatorze|catorze|quinze|dez[a-z]{4,5}|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem|cento|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred',
);
const AGREES = /^(sim|isso|pode|claro|quero|manda|bora|vamos|confirmo|ok|okay|uhum|aham|ta bom|com certeza|por favor|yes|yep|yeah|sure|please|go ahead|do it)\b/;

/** The comma of "32,5" ends nothing. */
const CLAUSES = /(?:[^.?!;,\n]|(?<=\d)[.,](?=\d))+[.?!;,\n]*/g;

/**
 * Whether a message asks for something to be done, and not about what was done before. By words, and only to let the same
 * change be made a second time: when it is wrong, the assistant says that it was done already and offers another.
 * [asked]: what the assistant wrote last ends in a question, and "sim" answers it.
 */
export const asksForMore = (text: string, asked: boolean): boolean =>
  (text.match(CLAUSES) ?? []).some((clause) => {
    const isQuestion = clause.includes('?');
    const whole = plain(clause).trim();
    const said = whole.replace(PLEASANTRIES, ' ').trim();
    if (CHECKS.test(said) || (isQuestion && WANTS_TO_KNOW.test(said))) return false;
    if (LOOKS.test(said) && !DID.test(said) && !ASKS.test(said.replace(LOOKS, ''))) return false;
    if (DENIES.test(said) || CORRECTS.test(said.replace(/[^a-z\d]+$/, ''))) return false;
    return AGAIN.test(said) || ASKS.test(said) || (!isQuestion && (DID.test(said) || VALUES.test(said) || (asked && AGREES.test(whole))));
  });

const CHANGES = words('(mud|troc|alter|atualiz|ajust|edit|aument|diminu|renomei|renome)(a|e|ar|i|ir)|troqu(e|ei)|corrig(e|ir|i)|corrija|change|update|edit|adjust|swap|fix|rename|correct');
/** "Outra vitamina, só muda a banana" wants a second one. "A outra" is there already, and "por outra fruta" is what changes in it. */
const CREATES = words('(cri|cadastr|faz|mont|ger|duplic|copi)(a|e|ar|er)?|faca|nov[oa]s?|(?<!\\b(a|o|as|os|da|do|na|no|por|pela|pelo|para|pra) )outr[oa]s?|mais um(a)?|separad[oa]s?|create|make|add|new|duplicate|copy|(?<!\\b(for|to|with) )another|one more|separate');

/** Whether the person wants something that exists to be different, and nothing new to be made. */
export const onlyChanges = (text: string): boolean => {
  const said = plain(text);
  return CHANGES.test(said) && !CREATES.test(said);
};

const RENAMES = /\b(renome(ia|ie|ar)|rename)\b.+ (para|pra|como|to|as) \S|\b(mud|troc|alter)(a|e|ar) o nome\b.+ (para|pra) \S|\btroque o nome\b.+ (para|pra) \S|\bchange the name\b.+ to \S/;

/** Whether the person says the new name of something: there is nothing left to ask, unless it is of which one. */
export const renames = (text: string): boolean => RENAMES.test(plain(text));

const DELETES = /^(por favor |pode |quero |voce pode |please |can you |could you |i want to )*(apag(a|ue|ar)|exclu(i|a|ir)|delet(a|e|ar)|remov(a|e|er)|tir(a|e|ar)(?! (uma? |minha |a )?(foto|duvida)))\b/;

/** "Apaga não", "pode apagar depois?", and what no tool deletes, such as the account: made to start with a tool, the model could delete something else. */
const NOT_NOW = /^([a-z]+ ){1,3}(nao|nada)\b|\b(mas|agora|ainda) nao\b|\bnao (agora|ainda|precisa)\b|\b(depois|mais tarde|later|not (now|yet))\b|\b(minha|a|sua|my|the|your) (conta|conversa|account|chat|conversation)\b|\b(ess[ae]|est[ae]|this) (conversa|historico|chat|conversation|app)\b|\bferias\b/;

/** Whether the person asks to delete something now: said first, and not about what was done. */
export const asksToDelete = (text: string): boolean => {
  const said = plain(text).trim();
  return DELETES.test(said) && !NOT_NOW.test(said);
};

const KINDS = 'receita|treino|plano|alimento|comida|exercicio|meta|objetivo|item|recipe|workout|plan|food|exercise|goal';
const BEFORE_THE_NAME = `( (a|o|as|os|essa|esse|esta|este|minha|meu|the|my|this))?( (${KINDS}))?( (de|do|da|chamad[oa]|called|named))?`;

/** Whether the whole request is to delete what has this name: "tira a banana da receita Mingau" is not about the recipe. */
const asksToDeleteNamed = (text: string, name: string): boolean => {
  const said = plain(text).trim();
  const verb = DELETES.exec(said)?.[0];
  return verb !== undefined && name !== '' && !NOT_NOW.test(said) && new RegExp(`^${BEFORE_THE_NAME} ${name}( (por favor|agora|please|now))*$`).test(said.slice(verb.length));
};

interface Named {
  readonly id: string;
  readonly name: string;
}

/** What a tool found that has an identifier and a name. Not what is inside of it, such as the ingredients of a recipe. */
const namedIn = (result: unknown): readonly Named[] => {
  if (Array.isArray(result)) return result.flatMap(namedIn);
  if (!isObject(result)) return [];
  const id = Object.entries(result).find(([key, value]) => key.endsWith('Id') && key !== 'familyId' && key !== 'memberId' && typeof value === 'string')?.[1];
  return id !== undefined && typeof result.name === 'string' ? [{ id: String(id), name: result.name }] : Object.values(result).flatMap(namedIn);
};

/** The only thing found that the person asked by its name to delete, when there is exactly one (DIV-2877). */
export const onlyToDelete = (text: string, results: readonly unknown[]): string | undefined => {
  const found = new Map(results.flatMap(namedIn).filter(({ name }) => asksToDeleteNamed(text, plain(name).trim())).map(({ id, name }) => [id, name]));
  return found.size === 1 ? [...found.values()][0] : undefined;
};

const COMPOSITE = /\baliment[a-z]* compost|\bcomposite food/;
const RECIPE = /\b(receit|recipe)/;

/** Whether the person is having a composite food made, and not a recipe: what they named last, in any of their messages, in order. */
export const asksForComposite = (texts: readonly string[]): boolean => {
  const named = texts.map(plain).findLast((text) => COMPOSITE.test(text) || RECIPE.test(text));
  return named !== undefined && COMPOSITE.test(named) && !RECIPE.test(named);
};

const writtenBy = ({ role, parts }: Message): readonly string[] => (role === 'user' ? parts.flatMap(({ type, text }) => (type === 'text' ? [String(text)] : [])) : []);

/**
 * The same, of a conversation (DIV-2870). Once the composite food is made, only a change is still about it: "sugere um jantar"
 * may be a recipe, and would be saved as a food without the card.
 */
export const wantsComposite = (history: readonly Message[], text: string): boolean => {
  const made = history.findLastIndex((message) => madeIn(message).some(({ tool }) => tool === 'create_composite_food'));
  return asksForComposite([...(onlyChanges(text) ? history : history.slice(made + 1)).flatMap(writtenBy), text]);
};

const OF_THE_LAST = new RegExp(`^(e|mas|ei|entao|voce|vc|ja|mesmo|isso|ai|agora|certo|tem|certeza|que|se|foi|ta|esta|[a-z]+(ou|eu|iu)|${PT_DONE}|salvo|did|you|it|that|is|was|are|sure|already|really|log|save|record|logged|saved|recorded|done)$`);

/** "Você registrou?" names nothing: it is about what was done last. */
export const asksAboutLast = (text: string): boolean => onlyWantsToKnow(text) && (plain(text).match(/[a-z\d]+/g) ?? []).every((word) => OF_THE_LAST.test(word));

/** "A série ficou salva?" names only the set. With its number, or of more than one, it may be about others. */
const OF_THE_SET = /^(a|essa|esta|minha|ultima|serie|salva|the|my|last|this|set)$/;
const asksAboutSet = (text: string): boolean => onlyWantsToKnow(text) && (plain(text).match(/[a-z\d]+/g) ?? []).every((word) => OF_THE_LAST.test(word) || OF_THE_SET.test(word));

/** The phone is past the set: it was logged there, by the person. */
const isPast = ({ set }: MessagePart, workout: Readonly<Record<'exerciseIndex' | 'setIndex', number>> | undefined): boolean => {
  const sent = set as Partial<Record<'exerciseIndex' | 'setIndex', number>> | undefined;
  if (!workout || sent?.exerciseIndex === undefined || sent.setIndex === undefined) return false;
  return workout.exerciseIndex > sent.exerciseIndex || (workout.exerciseIndex === sent.exerciseIndex && workout.setIndex > sent.setIndex);
};

/** What the assistant did last did not stay: the phone did not apply it, or the person undid it. Saying that it was done is false (DIV-2834). */
export const isLastOff = (history: readonly Message[], workout?: Readonly<Record<'exerciseIndex' | 'setIndex', number>>): boolean => {
  const last = history.findLast(({ role, made = [] }) => role === 'assistant' && made.length > 0);
  if (!last || last.state === 'interrupted') return false;
  const off = last.parts.filter((part) => isOffPhone(part) || isUndone(part));
  return off.length > 0 && madeIn(last).every(({ offPhone }) => offPhone) && !off.some((part) => isPast(part, workout));
};

/** The person asks about what the assistant did last, and it did not stay. */
export const asksAboutOff = (text: string, history: readonly Message[], workout?: Readonly<Record<'exerciseIndex' | 'setIndex', number>>): boolean => {
  if (!isLastOff(history, workout)) return false;
  const last = history.findLast(({ role, made = [] }) => role === 'assistant' && made.length > 0);
  return asksAboutLast(text) || (asksAboutSet(text) && last?.made?.every(({ tool }) => tool === SESSION_TOOLS.log_set) === true);
};

const GREETS = /^(oi|ola|e ai|entao|mas|ok|hey|hi|so|but|obrigad[oa]|brigad[oa]|valeu|thanks|thank you)?$/;
const STARTS_ASKING = /^(e |mas |and )?(voce|vc|ja|foi|ta|esta|deu|tem certeza|did|is|was|has|have)\b/;
/** "Pode renomear o treino que você criou?" asks for it, and tells what was done. */
const REQUESTS = words('pode|podes|podia|poderia|consegue|da (pra|para)|preciso|quero|por favor|can|could|would|will|please|need|want');

/**
 * Whether a message only wants to know about what is done: every part of it. Not the opposite of [asksForMore], which does not
 * know every verb: after "renomeia o treino B", "renomeado" has to be true (DIV-2830).
 */
export const onlyWantsToKnow = (text: string): boolean =>
  (text.match(CLAUSES) ?? []).every((clause) => {
    const isQuestion = clause.includes('?');
    const said = plain(clause).trim();
    if (GREETS.test(said)) return true;
    return !REQUESTS.test(said) && ((isQuestion && (WANTS_TO_KNOW.test(said) || CHECKS.test(said))) || (STARTS_ASKING.test(said) && CHECKS.test(said)));
  });
