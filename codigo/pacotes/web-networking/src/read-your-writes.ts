// Read your own write by aggregate version (ADR-0078, DEC-801). A command of a service that adopted it answers with
// `versions`: each aggregate it changed and the version it reached. The next read of that aggregate sends the version
// as `minVersion`; while the projection is behind, the service answers 409 `projection-behind` and the read is asked
// again after 1, 2, 4 and 8 s. After the last wait it is asked without `minVersion` and shows what comes: a delay never
// becomes an error on screen. Without `versions` (a service that has not adopted it) nothing changes.

import type { HttpClient } from './http-client.ts';
import { isHttpError } from './http-error.ts';

/** One aggregate a command changed (`CommandAccepted.versions`). */
export interface AggregateVersion {
  readonly aggregateId: string;
  readonly version: number;
}

/** Waits before each new read while the projection is behind the version (ADR-0078 §4). */
export const PROJECTION_BEHIND_DELAYS_MS: readonly number[] = [1000, 2000, 4000, 8000];

export const isProjectionBehind = (error: unknown): boolean =>
  isHttpError(error) && error.status === 409 && error.problem?.code === 'projection-behind';

export interface ReadYourWrites {
  /** Keeps the highest version of each aggregate a command of this session wrote; true when the answer had any. */
  record(versions: ReadonlyArray<AggregateVersion> | undefined): boolean;
  /** The version a read of the aggregate waits for, if a command of this session wrote it and no read has caught up. */
  minVersion(aggregateId: string | undefined): number | undefined;
  /**
   * Reads the aggregate with its `minVersion` until the projection has it. The version is forgotten on the first read
   * that answers (the read model only moves forward) and when the waits run out.
   */
  read<T>(aggregateId: string | undefined, read: (minVersion: number | undefined) => Promise<T>, signal?: AbortSignal): Promise<T>;
  /**
   * The same for a read of many aggregates (a list), for services whose aggregate is the document (health, DEC-900): the
   * versions this session wrote of the aggregates `select` takes (at most 50, the newest writes) go in the read, and are
   * forgotten on the first read that answers or when the waits run out. With none, one plain read.
   */
  readMany<T>(select: (aggregateId: string) => boolean, read: (versions: ReadonlyArray<AggregateVersion>) => Promise<T>, signal?: AbortSignal): Promise<T>;
}

/** Most pairs one read carries (the health contracts cap `versions` at 50). */
export const MAX_VERSIONS_PER_READ = 50;

/** `versions` of a query: `<aggregateId>:<version>` pairs separated by commas (DEC-900). */
export const versionsParam = (versions: ReadonlyArray<AggregateVersion>): string => versions.map((v) => `${v.aggregateId}:${v.version}`).join(',');

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(new DOMException('aborted', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', stop);
      resolve();
    }, ms);
    if (signal?.aborted) stop();
    else signal?.addEventListener('abort', stop, { once: true });
  });

export function createReadYourWrites(delays: readonly number[] = PROJECTION_BEHIND_DELAYS_MS): ReadYourWrites {
  const written = new Map<string, number>();
  const forget = (aggregateId: string, version: number) => {
    // A command that wrote a newer version meanwhile keeps its own wait.
    if (written.get(aggregateId) === version) written.delete(aggregateId);
  };
  /** Asks `attempt` until it answers, waiting between the `projection-behind` answers; then the plain read (ADR-0078 §5). */
  const waiting = async <T>(attempt: () => Promise<T>, caughtUp: () => void, plain: () => Promise<T>, signal?: AbortSignal): Promise<T> => {
    for (let index = 0; ; index += 1) {
      try {
        const answer = await attempt();
        caughtUp();
        return answer;
      } catch (error) {
        if (!isProjectionBehind(error)) throw error;
        const delay = delays[index];
        if (delay === undefined) break;
        await wait(delay, signal);
      }
    }
    // Never hold the screen: after the last wait, whatever the projection has.
    caughtUp();
    return plain();
  };
  return {
    record(versions) {
      if (!versions || versions.length === 0) return false;
      for (const { aggregateId, version } of versions) {
        if (typeof aggregateId === 'string' && Number.isInteger(version) && version > (written.get(aggregateId) ?? 0)) {
          // Re-inserted, so the map keeps the newest writes last (`readMany` takes those).
          written.delete(aggregateId);
          written.set(aggregateId, version);
        }
      }
      return true;
    },
    minVersion: (aggregateId) => (aggregateId ? written.get(aggregateId) : undefined),
    async read(aggregateId, read, signal) {
      const version = aggregateId ? written.get(aggregateId) : undefined;
      if (!aggregateId || version === undefined) return read(undefined);
      return waiting(
        () => read(version),
        () => forget(aggregateId, version),
        () => read(undefined),
        signal,
      );
    },
    async readMany(select, read, signal) {
      // Map order is insertion order and `record` re-inserts a newer version, so the newest writes are the last ones.
      const pending = [...written].filter(([aggregateId]) => select(aggregateId)).slice(-MAX_VERSIONS_PER_READ).map(([aggregateId, version]) => ({ aggregateId, version }));
      if (pending.length === 0) return read([]);
      return waiting(
        () => read(pending),
        () => pending.forEach((v) => forget(v.aggregateId, v.version)),
        () => read([]),
        signal,
      );
    },
  };
}

const perClient = new WeakMap<HttpClient, ReadYourWrites>();

/** The versions of one API client: every module that talks to it through the same client shares them. */
export const readYourWritesOf = (client: HttpClient): ReadYourWrites => {
  let tracker = perClient.get(client);
  if (!tracker) {
    tracker = createReadYourWrites();
    perClient.set(client, tracker);
  }
  return tracker;
};
