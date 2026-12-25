// Read your own write by document version (ADR-0078, amendment of 2026-12-20, DEC-900). In health the aggregate is the
// document. A command answers `versions` as `<kind>/<id>` pairs; a query of one item accepts `minVersion` of that item,
// and every query accepts `versions` (`session/01J…:3,workout/01J…:2`) and waits for the pairs of the kinds it reads.
// While the projection is behind any of them, 409 `projection-behind` with `Retry-After`, also when the document is not
// there yet. Only a member of the family is told so: whoever is not gets the 403 first, and cannot tell from a 409 that
// a document exists. A removed document is caught up as soon as its tombstone is there.
import { ProjectionBehindError, ValidationError } from '@mfp/service-kit/errors';
import type { DocKind } from '../domain/model.ts';
import type { ReadModelRepository } from '../ports/read-model.ts';

const KINDS: ReadonlySet<string> = new Set<DocKind>(['EXERCISE', 'WORKOUT', 'PLAN', 'SESSION', 'GOAL', 'ENTRY', 'ASSESSMENT', 'PROFILE', 'TRAININGDEFAULTS', 'VIDEO']);

/** At most this many pairs in one read (the contracts cap `versions` at 2,000 characters). */
export const MAX_VERSION_PAIRS = 50;

export interface DocWait {
  readonly kind: DocKind;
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
    const kind = match[1]!.toUpperCase();
    return KINDS.has(kind) ? [{ kind: kind as DocKind, id: match[2]!, version: Number(match[3]) }] : [];
  });
};

/** What one query reads from the projection (`kinds`) and, for a query of one item, which item `minVersion` is of. */
export interface ReadScope {
  readonly kinds: ReadonlyArray<DocKind>;
  readonly item?: { readonly kind: DocKind; readonly param: string };
}

/** @throws ProjectionBehindError while a document the query waits for is behind in the projection. */
export const assertCaughtUp = async (
  read: ReadModelRepository,
  scope: ReadScope,
  params: { readonly familyId?: unknown; readonly minVersion?: unknown; readonly versions?: unknown; readonly [key: string]: unknown },
  /** Refuses (403) whoever is not a member of the family; runs only when there is something to wait for. */
  member: (familyId: string) => Promise<unknown>,
): Promise<void> => {
  if (typeof params.familyId !== 'string') return;
  const waits = parseVersions(typeof params.versions === 'string' ? params.versions : undefined).filter((w) => scope.kinds.includes(w.kind));
  const itemId = scope.item ? params[scope.item.param] : undefined;
  if (scope.item && typeof itemId === 'string' && typeof params.minVersion === 'number') {
    waits.push({ kind: scope.item.kind, id: itemId, version: params.minVersion });
  }
  if (waits.length === 0) return;
  const familyId = params.familyId;
  await member(familyId);
  const progress = await Promise.all(waits.map((w) => read.progressOf(familyId, w.kind, w.id)));
  const behind = waits.some((w, i) => {
    const at = progress[i];
    return at === undefined || (at !== 'removed' && at.version < w.version);
  });
  if (behind) throw new ProjectionBehindError();
};
