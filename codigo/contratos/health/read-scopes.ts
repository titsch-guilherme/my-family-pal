// What each health query reads from the projection, for read-your-writes by document version (ADR-0078, amendment of
// 2026-12-20, DEC-900). A command answers `versions` as `<kind>/<id>:<version>`; a query waits only for the pairs of
// the kinds it reads, and a query of one item also for `minVersion` of that item. One table, `read-scopes.json`:
// servico-saude waits by it, the web app sends by it, and the Android and iPhone tests check their copy against it.

import SCOPES from './read-scopes.json' with { type: 'json' };

/** A document kind of servico-saude, as it goes in `versions` (lowercase). */
export type HealthDocKind = 'exercise' | 'workout' | 'plan' | 'session' | 'goal' | 'entry' | 'assessment' | 'profile' | 'video' | 'trainingdefaults';

export interface HealthReadScope {
  /** Kinds the query reads from the projection. Empty: it reads the write side and never waits. */
  readonly kinds: ReadonlyArray<HealthDocKind>;
  /** For a query of one item: which document `minVersion` is of, and the param that names it. */
  readonly item?: { readonly kind: HealthDocKind; readonly param: string };
}

/** Every query of `health/queries`, by contract title (`read-scopes.json`, the file the app tests compare with). */
export const HEALTH_READ_SCOPES = SCOPES.queries as Readonly<Record<keyof typeof SCOPES.queries, HealthReadScope>>;

export type HealthQueryName = keyof typeof HEALTH_READ_SCOPES;

/** The scope of a query by name; a name not in the table reads nothing to wait for. */
export const healthReadScope = (name: string): HealthReadScope => (HEALTH_READ_SCOPES as Record<string, HealthReadScope>)[name] ?? { kinds: [] };
