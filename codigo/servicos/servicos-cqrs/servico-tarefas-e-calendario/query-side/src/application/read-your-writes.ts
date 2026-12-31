// Read your own write (ADR-0078): the query waits for the documents a command changed, as `<kind>/<id>:<version>` pairs.
import type { DocKind } from '@mfp/servico-tarefas-e-calendario-shared';
import { ProjectionBehindError, ValidationError } from '@mfp/service-kit/errors';
import type { ReadModelRepository } from '../ports/read-model.ts';

const KINDS: Readonly<Record<string, DocKind>> = { task: 'TASK', mark: 'MARK', template: 'TEMPLATE', balance: 'BALANCE', star: 'STAR', reward: 'REWARD', request: 'REQUEST', calevent: 'CALEVENT', connection: 'CONNECTION' };

/** At most this many pairs in one read, as in the contract. */
export const MAX_VERSION_PAIRS = 50;

interface DocWait {
  readonly kind: DocKind;
  readonly id: string;
  readonly version: number;
}

/** A kind this service does not know is left out (a newer client); a malformed pair is 400. */
export const parseVersions = (versions: string | undefined): DocWait[] => {
  if (!versions) return [];
  const pairs = versions.split(',');
  if (pairs.length > MAX_VERSION_PAIRS) throw new ValidationError(`At most ${MAX_VERSION_PAIRS} versions.`, [{ pointer: '/versions', detail: 'too-many' }]);
  return pairs.flatMap((pair) => {
    const match = /^([a-z]+)\/([^/:,]+):([1-9][0-9]{0,9})$/.exec(pair);
    if (!match) throw new ValidationError('Each version is <kind>/<id>:<version>.', [{ pointer: '/versions', detail: 'invalid-versions' }]);
    const kind = KINDS[match[1] as string];
    return kind ? [{ kind, id: match[2] as string, version: Number(match[3]) }] : [];
  });
};

/**
 * Runs after the member is authorized, so whoever is not of the family cannot tell from a 409 that a document exists.
 * @throws ProjectionBehindError while a document the client wrote is behind in the projection.
 */
export const assertCaughtUp = async (read: ReadModelRepository, familyId: string, versions: string | undefined): Promise<void> => {
  const waits = parseVersions(versions);
  const docs = await Promise.all(waits.map(({ kind, id }) => read.get(familyId, kind, id)));
  if (waits.some(({ version }, i) => (docs[i]?.version ?? 0) < version)) throw new ProjectionBehindError();
};
