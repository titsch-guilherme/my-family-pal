/** Words that Portuguese does not have, and that hardly any sentence in English goes without. */
const ENGLISH = new Set("i i'll i'm i've i'd let's the they they're person person's user user's to is are was it its this that their them of and for with what which so first need should will would likely asking means my your you".split(' '));
const PORTUGUESE = new Set('de da dos das que para pra o os um uma não nao você voce vou com em na nos nas seu sua é foi está ao e ou se'.split(' '));
/** How much is held before it is told: what the model says before a tool is shorter, and the whole answer waits half a second at most. */
const MAX_HELD = 400;

const wordsOf = (text: string): readonly string[] => text.toLowerCase().replaceAll('’', "'").match(/[\p{L}']+/gu) ?? [];

const count = (words: readonly string[], known: ReadonlySet<string>): number => words.filter((word) => known.has(word)).length;

/** What the model quotes, in any language, is not what it says: 'Since they said "de novo", I'll log it'. */
const QUOTED = /"[^"]*"|“[^”]*”|«[^»]*»/g;

/** Whether a sentence is in English. A name of food or of an exercise in the middle of one in Portuguese does not make it so, nor the other way around. */
export const isEnglish = (sentence: string): boolean => {
  const words = wordsOf(sentence.replace(QUOTED, ' '));
  const found = count(words, ENGLISH);
  const inPortuguese = count(words, PORTUGUESE);
  // Without a word in Portuguese, fewer in English tell: "The user's latest message asks to log one more set."
  return found >= 2 && (found >= 4 || found * (inPortuguese === 0 ? 6 : 4) >= words.length) && found >= inPortuguese * 4;
};

const WANTS_ENGLISH = /\b(ingl[eê]s|english|tradu[a-zç]+|translat[a-z]+)/i;

/** Whether the answer may be in English. A request is short: "delete my lunch" has one of the words, and nothing in Portuguese. */
export const mayAnswerInEnglish = (request: string): boolean => {
  const words = wordsOf(request);
  return WANTS_ENGLISH.test(request) || (count(words, ENGLISH) > 0 && count(words, PORTUGUESE) === 0);
};

/** The identifiers of the catalog and of the family are only for the tools. */
const HAS_ID = /\busda-\d+|\b[0-9A-HJKMNP-TV-Z]{26}\b/;
/** Of the person, and not to them. "Se a pessoa quer entrar na família" is about someone else. */
const ABOUT_THE_PERSON = /(?<!\p{L})(?<!(?<!\p{L})(se|quando|caso) )(a pessoa|[oa] usuári[oa]) (não )?(informou|disse|pediu|falou|mandou|respondeu|quer)(?!\p{L})/iu;
/** Also of them, but for them to read: "preciso que a pessoa escolha" only has the wrong person, and the verb is the same with "você". Only what the model waits for: who was invited "ainda não confirmou", and that is about someone else. */
const MEANT_FOR_THEM = /(?<!\p{L})(?:(?<=(?<!\p{L})(?:preciso|falta) que )(?:a pessoa|[oa] usuári[oa]) (?=(?:escolha|confirme|decida)(?!\p{L}))|(?<!(?<!\p{L})(?:se|quando|caso|outra|qual|que) )(?:a pessoa|[oa] usuári[oa]) (?=(?:ainda )?não (?:escolheu|decidiu)(?!\p{L})))/giu;
const toThem = (sentence: string): string => sentence.replace(MEANT_FOR_THEM, (found) => (found.startsWith(found.charAt(0).toUpperCase()) ? 'Você ' : 'você '));
/** What the model is about to do, said as if it were done for the person: "Vou confirmar: o painel ainda mostra a série 2". A question is to them: "Vou confirmar: é a de banana?" */
const ABOUT_TO_LOOK = /^(?![^]*\?)\s*(vou|deixe-me|deixa eu) (confirmar|verificar|conferir|checar|consultar)(?!\p{L})/iu;
/** "Let me check" in an answer in Portuguese. */
const LETS_LOOK = /^\s*(let me|let's|let’s) (check|see|look|think|verify|confirm|re-?read|count)(?!\p{L})/iu;
/** What only the model reads: the fields of the panel, and the tools. A name such as "iPhone" is not one. */
const HAS_FIELD = /\b(?:set|exercise|remaining|suggested|load|duration|distance|started|member|session|workout)(?:Index|Count|Sets|Exercises|Reps|WeightKg|Kg|Seconds|Meters|At|Id|Name|InProgress|Context|Done)\b|\b(?:log|get|list|start|finish|discard|update|create|delete|set|ask|propose|search)(?:_[a-z]+)+\b/;
/** What the model notes to itself, in a word or two: too short to be known by the words above. None of these is Portuguese. */
const NOTES = new Set('ambiguous ambiguity unclear uncertain ask asking clarify clarification question reply respond'.split(' '));
const AROUND_NOTES = new Set('so very still again maybe probably too better must could just then here one set values correction or be have'.split(' '));
/** "Ambiguous." and "So I should ask." */
const isNote = (sentence: string): boolean => {
  const words = wordsOf(sentence.replace(QUOTED, ' '));
  return count(words, NOTES) > 0 && words.every((word) => NOTES.has(word) || AROUND_NOTES.has(word) || ENGLISH.has(word));
};
/** "Ask: qual série foi?" has the question after the note. */
const NOTE_BEFORE = /^(\s*)(?:(?:so|just|then|better)\s+)?(?:ask|clarify|question|reply|respond|answer)(?:\s+(?:them|the (?:user|person)))?\s*[:—–-]\s*(?=\S)(\p{L}?)/iu;
/** The mark of a sentence ends it only before a blank: "71.4 kg" goes on. */
const SENTENCES = /[^.!?\n]*(?:[.!?\n](?!\s|$)[^.!?\n]*)*(?:[.!?\n]\s*|$)/g;

/**
 * Without what the model thinks aloud (DIV-2838): a paragraph that weighs identifiers, and any sentence about the person, about
 * what the model will look up or, with [inPortuguese], in English. Empty when it is all of that, and nobody was answered.
 */
export const withoutThoughts = (text: string, inPortuguese: boolean): string => {
  const said = text.split(/(?<=\n\s*\n)(?=\S)/).filter((paragraph) => !HAS_ID.test(paragraph)).join('');
  const isThought = (sentence: string): boolean => ABOUT_THE_PERSON.test(sentence) || ABOUT_TO_LOOK.test(sentence) || HAS_FIELD.test(sentence) || (inPortuguese && (LETS_LOOK.test(sentence) || isEnglish(sentence) || isNote(sentence)));
  const withoutNote = (sentence: string): string => (inPortuguese ? sentence.replace(NOTE_BEFORE, (_note, space: string, first: string) => `${space}${first.toUpperCase()}`) : sentence);
  const kept = (said.match(SENTENCES) ?? []).map(toThem).filter((sentence) => sentence.trim() && !isThought(sentence));
  const answer = inPortuguese ? kept.findIndex((sentence) => !isEnglishLead(sentence)) : 0;
  const left = (answer < 0 ? [] : kept.slice(answer)).map(withoutNote);
  // "You have 3 sets left." has too few words to tell, and alone is no answer in Portuguese.
  const isAnswer = left.some((sentence) => !inPortuguese || count(wordsOf(sentence), ENGLISH) === 0 || count(wordsOf(sentence.replace(QUOTED, ' ')), PORTUGUESE) > 0);
  return isAnswer ? left.join('') : '';
};

/** What the lists above leave out, for a sentence that has nothing in Portuguese. */
const MORE_ENGLISH = new Set('previous current last next already there here now not has have had just than since but then because says said asks asked corrected logged done panel shows shown latest'.split(' '));
const MORE_PORTUGUESE = new Set('oi sim feito pronto certo tudo mais qual quais quantas quantos tem por aqui eu ela ele isso esse essa este esta depois antes hoje agora carga treino pelo pela sem entre sobre quer pode registrei registrada registrado falta faltam bom boa obrigado obrigada'.split(' '));
/** In names that stay in English, such as "Clean and press", "Toes to bar" and "Around the world", and "for" is Portuguese too ("quando for treinar"): alone they do not tell. */
const IN_NAMES = new Set('and for of the to with'.split(' '));
const ACCENT = /[áàâãéêíóôõúç]/i;

/** "The previous log corrected set index 0.": before the answer, without a word in Portuguese and with one in English (DIV-2875). "The Hundred" and "Full Body" are names. */
const isEnglishLead = (sentence: string): boolean => {
  const said = sentence.replace(QUOTED, ' ');
  const words = wordsOf(said);
  if (ACCENT.test(said) || count(words, PORTUGUESE) > 0 || count(words, MORE_PORTUGUESE) > 0) return false;
  const lower = said.match(/(?<![\p{L}'’])\p{Ll}[\p{L}'’]*/gu) ?? [];
  return lower.length >= 2 && words.some((word) => !IN_NAMES.has(word) && (ENGLISH.has(word) || MORE_ENGLISH.has(word)));
};

/** Up to the last mark that ends a sentence. Without one, all of it. */
const wholeSentences = (text: string): string => /^[^]*[.!?\n](?=\s|$)/.exec(text)?.[0] ?? text;

/**
 * The start of what the model writes in one step. Before a tool it is only about what the model is going to do, and it is
 * known to be that only when the step ends: until then, or until it is too long for that, nobody reads it (DIV-2838). However
 * long, what the model only thinks is never read (DIV-2875).
 */
export class Opening {
  #held = '';
  #isTold = false;
  #thought = '';
  readonly #inPortuguese: boolean;

  constructor(inPortuguese: boolean) {
    this.#inPortuguese = inPortuguese;
  }

  /** What the person can read by now. */
  add(text: string): string {
    if (this.#isTold) return text;
    this.#held += text;
    // What it only thinks does not count: a short answer after a long thought is still held, and can still be checked (DIV-2876).
    return this.#held.length > MAX_HELD && withoutThoughts(wholeSentences(this.#held), this.#inPortuguese).length > MAX_HELD ? this.close() : '';
  }

  /** What was held until the end of the step, for who decides whether to tell it. */
  close(): string {
    const held = this.#held;
    this.#held = '';
    this.#isTold = true;
    const said = withoutThoughts(held, this.#inPortuguese);
    this.#thought = said ? '' : held.trim();
    return said;
  }

  /** What was held, when all of it is what the model thinks. */
  get thought(): string {
    return this.#thought;
  }
}
