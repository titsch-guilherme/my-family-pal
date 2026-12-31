type Entry = Readonly<Record<string, unknown>>;

/**
 * What the model does without in a list of search results. The lists go again with each call of the request, and three of
 * them used up its limit of tokens (DEC-2534). `get_food` and `get_exercise` still have everything.
 */
const LEFT_OUT: Readonly<Record<string, ReadonlySet<string>>> = {
  SearchFoods: new Set(['nutrients']),
  SearchExercises: new Set(['secondaryMuscles', 'synonyms', 'curated']),
};

/** Most foods are verified: only the ones that are not have it said. */
const saysNothing = (name: string, value: unknown): boolean => value === null || (name === 'verified' && value === true);

/** The answer of a search, without those fields and the ones that say nothing. Any other answer goes as it came. */
export const briefOf = (operation: string, result: unknown): unknown => {
  const leftOut = LEFT_OUT[operation];
  const items = (result as { readonly items?: unknown } | null)?.items;
  if (!leftOut || !Array.isArray(items)) return result;
  return { ...(result as Entry), items: (items as readonly Entry[]).map((item) => Object.fromEntries(Object.entries(item).filter(([name, value]) => !saysNothing(name, value) && !leftOut.has(name)))) };
};
