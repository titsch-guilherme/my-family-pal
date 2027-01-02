/** Words that Portuguese does not have, and that hardly any sentence in English goes without. */
const ENGLISH = new Set("i i'll i'm i've i'd let's the they they're person person's user to is are was it its this that their them of and for with what which so first need should will would likely asking means my your you".split(' '));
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
  return found >= 2 && (found >= 4 || found * 4 >= words.length) && found >= count(words, PORTUGUESE) * 4;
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
/** The mark of a sentence ends it only before a blank: "71.4 kg" goes on. */
const SENTENCES = /[^.!?\n]*(?:[.!?\n](?!\s|$)[^.!?\n]*)*(?:[.!?\n]\s*|$)/g;

/**
 * Without what the model thinks aloud (DIV-2838): a paragraph that weighs identifiers, and any sentence about the person or,
 * with [inPortuguese], in English. When nothing is left, it was the answer.
 */
export const withoutThoughts = (text: string, inPortuguese: boolean): string => {
  const said = text.split(/(?<=\n\s*\n)(?=\S)/).filter((paragraph) => !HAS_ID.test(paragraph)).join('');
  const isThought = (sentence: string): boolean => ABOUT_THE_PERSON.test(sentence) || (inPortuguese && isEnglish(sentence));
  const left = (said.match(SENTENCES) ?? []).filter((sentence) => sentence.trim() && !isThought(sentence));
  // "You have 3 sets left." has too few words to tell, and does not make the rest of an answer in English a thought.
  const isAnswer = left.some((sentence) => !inPortuguese || count(wordsOf(sentence.replace(QUOTED, ' ')), ENGLISH) === 0);
  return isAnswer ? left.join('') : text;
};

/**
 * The start of what the model writes in one step. Before a tool it is only about what the model is going to do, and it is
 * known to be that only when the step ends: until then, or until it is too long for that, nobody reads it (DIV-2838).
 */
export class Opening {
  #held = '';
  #isTold = false;
  readonly #inPortuguese: boolean;

  constructor(inPortuguese: boolean) {
    this.#inPortuguese = inPortuguese;
  }

  /** What the person can read by now. */
  add(text: string): string {
    if (this.#isTold) return text;
    this.#held += text;
    return this.#held.length > MAX_HELD ? this.close() : '';
  }

  /** What was held until the end of the step, for who decides whether to tell it. */
  close(): string {
    const held = this.#held;
    this.#held = '';
    this.#isTold = true;
    return held && withoutThoughts(held, this.#inPortuguese);
  }
}
