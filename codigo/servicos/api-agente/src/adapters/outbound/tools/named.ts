const wordsOf = (text: string): readonly string[] => text.normalize('NFD').replaceAll(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** The model mixes up ids of long lists: every word of what it calls the item has to be in the name of the one it chose (DEC-2535, DEC-2536). */
export const isNamed = (own: string, said: string): boolean => {
  const words = new Set(wordsOf(own));
  return wordsOf(said).every((word) => words.has(word));
};
