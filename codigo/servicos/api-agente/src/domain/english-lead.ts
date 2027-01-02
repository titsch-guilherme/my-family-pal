/** Words that Portuguese does not have, and that hardly any sentence in English goes without. */
const ENGLISH = new Set("i i'll i'm i've i'd let's the they they're person person's user to is are was it its this that their them of and for with what which so first need should will would likely asking means my your you".split(' '));
const PORTUGUESE = new Set('de da dos das que para pra o os um uma não nao você voce vou com em na nos nas seu sua é foi está ao e ou se'.split(' '));
/** How those thoughts start. Anything else is the answer, which does not wait for its first full stop. */
const STARTS = new Set([...ENGLISH, ...'let now looking checking ok okay since there he she based before wait hmm asked ambiguous'.split(' ')]);
/** A sentence longer than this is not held any more. */
const MAX_HELD = 400;

const wordsOf = (text: string): readonly string[] => text.toLowerCase().replaceAll('’', "'").match(/[\p{L}']+/gu) ?? [];

const count = (words: readonly string[], known: ReadonlySet<string>): number => words.filter((word) => known.has(word)).length;

/** Whether a sentence is in English. A name of food or of an exercise in the middle of one in Portuguese does not make it so. */
export const isEnglish = (sentence: string): boolean => {
  const words = wordsOf(sentence);
  const found = count(words, ENGLISH);
  return found >= 2 && found * 4 >= words.length && count(words, PORTUGUESE) === 0;
};

const WANTS_ENGLISH = /\b(ingl[eê]s|english|tradu[a-zç]+|translat[a-z]+)/i;

/** Whether the answer may be in English. A request is short: "delete my lunch" has one of the words, and nothing in Portuguese. */
export const mayAnswerInEnglish = (request: string): boolean => {
  const words = wordsOf(request);
  return WANTS_ENGLISH.test(request) || (count(words, ENGLISH) > 0 && count(words, PORTUGUESE) === 0);
};

/** The model sometimes thinks aloud, in English, before it answers in Portuguese (DIV-2838). */
export class EnglishLead {
  #held = '';
  /** Left out so far: when nothing else comes, it was the answer. */
  #left = '';
  #isPast: boolean;

  constructor(isOn: boolean) {
    this.#isPast = !isOn;
  }

  /** What the person can read by now: everything, from the first sentence that is not in English. */
  add(text: string): string {
    if (this.#isPast) return text;
    this.#held += text;
    for (;;) {
      const sentence = /^\s*[^.!?\n]*(?:[.!?\n](?!\s)[^.!?\n]*)*[.!?\n](?=\s)/.exec(this.#held)?.[0];
      if (sentence && isEnglish(sentence)) {
        this.#left += sentence;
        this.#held = this.#held.slice(sentence.length);
        continue;
      }
      const words = wordsOf(this.#held.replace(/\S*$/, ''));
      const isTold = sentence !== undefined || this.#held.length > MAX_HELD || (words[0] !== undefined && !STARTS.has(words[0])) || count(words, PORTUGUESE) > 0;
      return isTold ? this.#release() : '';
    }
  }

  /** [isAnswer]: nothing comes after it. Before a tool, what is in English is never for the person. */
  close(isAnswer: boolean): string {
    if (this.#isPast) return '';
    const isLeftOut = isEnglish(this.#held);
    if (isAnswer && (isLeftOut || !this.#held.trim())) this.#held = this.#left + this.#held;
    else if (isLeftOut) this.#held = '';
    return this.#release();
  }

  #release(): string {
    const text = this.#held;
    this.#held = '';
    this.#isPast = true;
    return text;
  }
}
