// Read your own write by document version (ADR-0078, amendment of 2026-12-20, DEC-900), as in servico-saude. A command
// answers `versions` as `<kind>/<id>` pairs; a query of one item accepts `minVersion` of that item, and every query
// accepts `versions` (`recipe/01J…:3,menu/2026-12-07:2`) and waits for the pairs of the kinds it reads. While the
// projection is behind any of them, 409 `projection-behind` with `Retry-After`, also when the document is not there yet.
// Only a member of the family is told so: whoever is not gets the 403 first, and cannot tell from a 409 that a document
// exists. A removed document is caught up as soon as its tombstone is there.
import type { Actor } from '@mfp/service-kit';
import { ProjectionBehindError, ValidationError } from '@mfp/service-kit/errors';
import { NUTRITION_READ_SCOPES, type NutritionDocKind, type ProjectionQueryName, type NutritionReadScope } from '@mfp/contracts/nutrition/read-scopes.ts';
import { memberOf, type ReadPolicy } from '../domain/access.ts';
import type { DirectoryStore, ProgressSource } from '../ports/read-model.ts';

const KINDS: ReadonlySet<string> = new Set<NutritionDocKind>(['food', 'entry', 'targets', 'restrictions', 'favorite', 'recipe', 'menu', 'guide', 'foodmeals', 'dailyfoods', 'menuwarnings', 'shopping']);

/** At most this many pairs in one read (the contracts cap `versions` at 4,000 characters). */
export const MAX_VERSION_PAIRS = 50;

export interface DocWait {
  readonly kind: NutritionDocKind;
  readonly id: string;
  readonly version: number;
}

/**
 * The pairs of `versions`. A kind this service does not know is left out (a newer client), a malformed pair is 400
 * `validation-failed` (the contract pattern already refuses it at the edge).
 */
export const parseVersions = (versions: string | undefined): DocWait[] => {
  if (versions === undefined || versions === '') return [];
  const pairs = versions.split(',');
  if (pairs.length > MAX_VERSION_PAIRS) throw new ValidationError(`At most ${MAX_VERSION_PAIRS} versions.`, [{ pointer: '/versions', detail: 'too-many' }]);
  return pairs.flatMap((pair) => {
    const match = /^([a-z]+)\/([^/:,]+):([1-9][0-9]{0,9})$/.exec(pair);
    if (!match) throw new ValidationError('Each version is <kind>/<id>:<version>.', [{ pointer: '/versions', detail: 'invalid-versions' }]);
    return KINDS.has(match[1]!) ? [{ kind: match[1] as NutritionDocKind, id: match[2]!, version: Number(match[3]) }] : [];
  });
};

type Views = ProgressSource & Pick<DirectoryStore, 'getDirectory'>;
/** What every query of the service receives; `minVersion` and `versions` come from the query string. */
interface Asked {
  readonly actor: Actor;
  readonly familyId: string;
}

/** @throws ProjectionBehindError while a document the query waits for is behind in the projection. */
export const assertCaughtUp = async (views: Views, scope: NutritionReadScope, q: Asked, mayRead: ReadPolicy = memberOf): Promise<void> => {
  const asked = q as Asked & Readonly<Record<string, unknown>>;
  const waits = parseVersions(typeof asked.versions === 'string' ? asked.versions : undefined).filter((w) => scope.kinds.includes(w.kind));
  const itemId = scope.item ? asked[scope.item.param] : undefined;
  if (scope.item && typeof itemId === 'string' && typeof asked.minVersion === 'number') {
    waits.push({ kind: scope.item.kind, id: itemId, version: asked.minVersion });
  }
  if (waits.length === 0) return;
  await mayRead(views, q.actor, q.familyId);
  const progress = await Promise.all(waits.map((w) => views.progressOf(q.familyId, w.kind, w.id)));
  const behind = waits.some((w, i) => {
    const at = progress[i];
    return at === undefined || (at !== 'removed' && at.version < w.version);
  });
  if (behind) throw new ProjectionBehindError();
};

/**
 * The query handlers, each one waiting first for the versions the client sent, by `NUTRITION_READ_SCOPES`. Typed by the
 * table: a handler with no entry there does not compile. The test `adr-0078-versoes` reads every query through a
 * recording read model and fails when a kind is missing in the table.
 */
export const waitingForVersions = <H extends Record<Uncapitalize<ProjectionQueryName>, (q: never) => Promise<unknown>>>(
  views: Views,
  handlers: H & Record<Exclude<keyof H, Uncapitalize<ProjectionQueryName>>, never>,
): H =>
  Object.fromEntries(
    Object.entries(handlers as Record<string, (q: Asked) => Promise<unknown>>).map(([name, handle]) => {
      const scope = NUTRITION_READ_SCOPES[`${name.charAt(0).toUpperCase()}${name.slice(1)}` as ProjectionQueryName];
      return [
        name,
        async (q: Asked) => {
          await assertCaughtUp(views, scope, q);
          return handle(q);
        },
      ];
    }),
  ) as unknown as H;
