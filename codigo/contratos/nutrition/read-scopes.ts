// What each nutrition query reads from the projection, for read-your-writes by document version (ADR-0078, amendment of
// 2026-12-20, DEC-900), as `health/read-scopes.ts`. A command answers `versions` as `<kind>/<id>` pairs; a query waits
// only for the pairs of the kinds it reads, and a query of one item also for `minVersion` of that item. One table,
// `read-scopes.json`: servico-alimentacao waits by it and the apps send by it.

import SCOPES from './read-scopes.json' with { type: 'json' };

/**
 * A document kind of servico-alimentacao, as it goes in `versions`. The target history has no kind of its own here: it
 * is projected before the target it belongs to, so waiting for `targets` covers it (DEC-317).
 */
export type NutritionDocKind = 'food' | 'entry' | 'targets' | 'restrictions' | 'favorite' | 'recipe' | 'menu' | 'guide' | 'foodmeals' | 'dailyfoods' | 'menuwarnings' | 'shopping';

export interface NutritionReadScope {
  /** Kinds the query reads from the projection. Empty: nothing a nutrition command writes, so it never waits. */
  readonly kinds: ReadonlyArray<NutritionDocKind>;
  /** For a query of one item: which document `minVersion` is of, and the param that names it. */
  readonly item?: { readonly kind: NutritionDocKind; readonly param: string };
}

/** Every query of `nutrition/queries`, by contract title. */
export const NUTRITION_READ_SCOPES = SCOPES.queries as Readonly<Record<keyof typeof SCOPES.queries, NutritionReadScope>>;

export type NutritionQueryName = keyof typeof NUTRITION_READ_SCOPES;

/** Queries answered from the write table, by the side that generates the menu (ADR-0092): they never wait. */
export type CommandSideQueryName = 'PreviewMenuDay';

/** Queries answered from the projection. */
export type ProjectionQueryName = Exclude<NutritionQueryName, CommandSideQueryName>;

/** The scope of a query by name; a name not in the table reads nothing to wait for. */
export const nutritionReadScope = (name: string): NutritionReadScope => (NUTRITION_READ_SCOPES as Record<string, NutritionReadScope>)[name] ?? { kinds: [] };
