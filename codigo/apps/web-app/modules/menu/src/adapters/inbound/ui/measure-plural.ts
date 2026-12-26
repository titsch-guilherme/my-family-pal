// Plural of the name of a measure in the UI language (DIV-2035). The same file is in the foods, recipes and menu modules,
// which do not import one another; `foods/tests/measure-plural.test.ts` checks that the copies are equal and reads the
// measures of the base catalog, whose names are in English also when the app is in Portuguese.

type Language = 'pt-BR' | 'en-US';

/** Names that are no nouns, or whose plural is the same word: "2 jumbo", "2 each", "2 goldfish". */
const INVARIABLE = /^(small|medium|large|custom|jumbo|mini|regular|each|shrimp)$|fish$/i;

function englishPlural(name: string): string {
  if (/s$/i.test(name) || INVARIABLE.test(name)) return name;
  if (/^goose$/i.test(name)) return name.replace(/oose$/, 'eese');
  if (/(lea|loa|hal)f$/i.test(name)) return name.replace(/f$/, 'ves');
  if (/(ch|sh|x|z|(pot|tom)ato)$/i.test(name)) return `${name}es`;
  if (/[^aeiou]y$/i.test(name)) return name.replace(/y$/, 'ies');
  return `${name}s`;
}

function portuguesePlural(name: string): string {
  if (/s$/i.test(name) || INVARIABLE.test(name)) return name;
  if (/^goose$/i.test(name)) return englishPlural(name);
  if (/^pão$/i.test(name)) return name.replace(/ão$/, 'ães');
  if (/ão$/i.test(name) && !/^(grão|mão)$/i.test(name)) return name.replace(/ão$/, 'ões');
  return /([rz]|(pot|tom)ato)$/i.test(name) ? `${name}es` : `${name}s`;
}

/** Plural of a measure of the catalog of measures: "fatias", "colheres de sopa", "onças fluidas", "fluid ounces". */
export function pluralOf(name: string, language: Language): string {
  const [first = '', second, ...rest] = name.split(' ');
  if (second === undefined) return language === 'en-US' ? englishPlural(name) : portuguesePlural(name);
  if (language === 'en-US') return /^(fluid ounce|standard serving)$/.test(name) ? `${name}s` : name;
  // The first word takes the plural; in "onças fluidas" the adjective agrees.
  if (second === 'fluida') return `${portuguesePlural(first)} fluidas`;
  return second === 'de' || second === 'padrão' ? [portuguesePlural(first), second, ...rest].join(' ') : name;
}

/**
 * Whether a free name, made up by the family or from the base catalog, is a whole word whose plural is safe to write:
 * "3 escumadeiras" (RF-ALI-DIARIO-006 C05), "2 ovos", "2 jars". An abbreviation ("un", "cda", "tbsp") or a phrase ("pote
 * da vó") stays as written, and so does, in Portuguese, a word that does not end in a vowel: most are English ("2 roll").
 * A name of three letters is a word when it reads as one: a vowel in the first two letters in Portuguese, any in English.
 */
export const takesPlural = (name: string, language: Language): boolean =>
  language === 'en-US'
    ? /^[a-z]{3,}$/i.test(name) && /[aeiou]/i.test(name)
    : /^(\p{L}{3,}[aeiouáéíóúâêôã]|(\p{L}[aeiouáéíóúâêôã]|[aeiouáéíóúâêôã]\p{L})[aeiouáéíóúâêôã]|pé|pá|noz|colher)$/iu.test(name);
