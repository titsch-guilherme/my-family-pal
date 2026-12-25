// Words of a name and of a search, cut the same way by the two indexes of the base catalog: the generic foods
// (`base-index.ts`) and the branded products (`branded-index.ts`).
import { normalize } from '../../../domain/food-view.ts';

/** One word of a name or a search: no accents, lower case, simple English plural removed ("Bananas" = "banana"). */
export function searchTerm(word: string): string | null {
  const w = normalize(word).replace(/[^\p{L}\p{N}]+/gu, '');
  if (w === '') return null;
  if (w.length > 4 && w.endsWith('es') && !w.endsWith('ses')) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

/** Portuguese words that join the parts of a name ("Óleo de soja") and say nothing about the food. "para" stays out of the
 * list: without accents it is also "pará" ("castanha-do-pará"). */
export const PT_STOP_WORDS: ReadonlySet<string> = new Set(['a', 'o', 'as', 'os', 'de', 'da', 'do', 'das', 'dos', 'e', 'em', 'na', 'no', 'nas', 'nos', 'com', 'ou', 'por']);
export const isPtStopWord = (t: string) => PT_STOP_WORDS.has(normalize(t));

/** "Limões", "pimentões" -> "limao", "pimentao": the Portuguese plural the English rule of `searchTerm` does not reach. */
export const ptTerm = (word: string): string | null => {
  const w = normalize(word);
  return w.length > 4 && w.endsWith('oes') && w !== 'potatoes' && w !== 'tomatoes' ? `${w.slice(0, -3)}ao` : searchTerm(word);
};

/** The words of a search. The same cut as the indexes: "couve-flor" is two words there, so it is two words here. */
export function typedTerms(needle: string, locale: 'pt-BR' | 'en-US' | undefined): string[] {
  const typed = needle.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  // "azeite de oliva": in pt-BR the joining words are left out of the search, unless they are all there is.
  const meaningful = locale === 'pt-BR' && typed.some((w) => !isPtStopWord(w)) ? typed.filter((w) => !isPtStopWord(w)) : typed;
  return meaningful.map(locale === 'pt-BR' ? ptTerm : searchTerm).filter((w): w is string => w !== null);
}
