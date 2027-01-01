// Read your own write by aggregate version (ADR-0078, DEC-801). A command of a service that adopted it answers with
// `versions`: each aggregate it changed and the version it reached. The next read of that aggregate sends the version
// as `minVersion`; while the projection is behind, the service answers 409 `projection-behind` and the read is asked
// again after 1, 2, 4 and 8 s. After the last wait it is asked without `minVersion` and shows what comes: a delay never
// becomes an error on screen. Without `versions` (a service that has not adopted it) nothing changes.
//
// The other services learn of the family from its events, and no `minVersion` of theirs speaks of it: right after "Criar
// família" or an accepted invite they may still answer 403 `not-a-family-member`. For `JOINING_MS` after this session
// wrote an account or a family, that refusal is waited for in the same way (DIV-2761); at any other time it stands at once.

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

/** How long after joining a family the other services may not know it yet. */
export const JOINING_MS = 60_000;

const isNotAMember = (error: unknown): boolean => isHttpError(error) && error.status === 403 && error.problem?.code === 'not-a-family-member';

/** When the session last wrote an account or a family, whose ids have no `<kind>/` before them. Shared by the trackers of a client. */
export interface Joining {
  at: number | null;
}

export interface ReadYourWrites {
  /** Keeps the highest version of each aggregate a command of this session wrote; true when the answer had any. */
  record(versions: ReadonlyArray<AggregateVersion> | undefined): boolean;
  /** The version a read of the aggregate waits for, if a command of this session wrote it and no read has caught up. */
  minVersion(aggregateId: string | undefined): number | undefined;
  /**
   * Reads the aggregate with its `minVersion` until the projection has it. The version is forgotten on the first read
   * that answers (the read model only moves forward) and when the waits run out. Each new read asks for the newest
   * version: a command sent while this read waits or travels makes its answer old, so it is asked again.
   */
  read<T>(aggregateId: string | undefined, read: (minVersion: number | undefined) => Promise<T>, signal?: AbortSignal): Promise<T>;
  /**
   * The same for a read that learns only from its answer which aggregate it is about (GetMyContext: the own account).
   * The first read goes out plain; when `idOf` its answer is an aggregate this session wrote and that answer may be from
   * before the write, it is read again with the version. That includes a version another read waited for and forgot, or a
   * command that landed, while the first one travelled.
   */
  readOwn<T>(idOf: (answer: T) => string | undefined, read: (minVersion: number | undefined) => Promise<T>, signal?: AbortSignal): Promise<T>;
  /**
   * The same for a read of many aggregates (a list), for services whose aggregate is the document (health, DEC-900): the
   * versions this session wrote of the aggregates `select` takes (at most 50, the newest writes) go in the read, and are
   * forgotten on the first read that answers or when the waits run out. With none, one plain read. A write that lands
   * meanwhile is asked for too, as in `read`.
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

export function createReadYourWrites(delays: readonly number[] = PROJECTION_BEHIND_DELAYS_MS, joining: Joining = { at: null }): ReadYourWrites {
  const written = new Map<string, number>();
  // The highest version ever written, never forgotten: when it moves while a read travels, that answer is old, even if
  // another read has already waited for the new version and forgotten it.
  const latest = new Map<string, number>();
  const forget = (aggregateId: string, version: number) => {
    // A command that wrote a newer version meanwhile keeps its own wait.
    if (written.get(aggregateId) === version) written.delete(aggregateId);
  };
  const joinedJustNow = () => joining.at !== null && Date.now() - joining.at < JOINING_MS;
  /** Asks `attempt` until it answers, waiting between the answers of a projection that is behind; then the plain read (ADR-0078 §5). */
  const waiting = async <T>(attempt: () => Promise<T>, caughtUp: () => void, plain: () => Promise<T>, signal?: AbortSignal, behind: (error: unknown) => boolean = isProjectionBehind): Promise<T> => {
    for (let index = 0; ; index += 1) {
      try {
        const answer = await attempt();
        caughtUp();
        return answer;
      } catch (error) {
        if (!behind(error)) throw error;
        const delay = delays[index];
        if (delay === undefined) break;
        await wait(delay, signal);
      }
    }
    // Never hold the screen: after the last wait, whatever the projection has.
    caughtUp();
    return plain();
  };
  const readOne = <T>(aggregateId: string | undefined, read: (minVersion: number | undefined) => Promise<T>, signal?: AbortSignal): Promise<T> => {
    if (!aggregateId) return read(undefined);
    let asked: number | undefined;
    const attempt = async () => {
      for (;;) {
        const before = latest.get(aggregateId);
        asked = written.get(aggregateId);
        const answer = await read(asked);
        if (latest.get(aggregateId) === before) return answer;
      }
    };
    return waiting(
      attempt,
      () => asked !== undefined && forget(aggregateId, asked),
      () => read(undefined),
      signal,
    );
  };
  return {
    record(versions) {
      if (!versions || versions.length === 0) return false;
      if (versions.some((v) => typeof v.aggregateId === 'string' && !v.aggregateId.includes('/'))) joining.at = Date.now();
      for (const { aggregateId, version } of versions) {
        if (typeof aggregateId === 'string' && Number.isInteger(version) && version > (written.get(aggregateId) ?? 0)) {
          // Re-inserted, so the map keeps the newest writes last (`readMany` takes those).
          written.delete(aggregateId);
          written.set(aggregateId, version);
          latest.set(aggregateId, Math.max(version, latest.get(aggregateId) ?? 0));
        }
      }
      return true;
    },
    minVersion: (aggregateId) => (aggregateId ? written.get(aggregateId) : undefined),
    read: readOne,
    async readOwn(idOf, read, signal) {
      const waited = new Set(written.keys());
      const before = new Map(latest);
      const first = await read(undefined);
      const id = idOf(first);
      const mayBeOld = id !== undefined && (waited.has(id) || latest.get(id) !== before.get(id));
      return mayBeOld ? readOne(id, read, signal) : first;
    },
    async readMany(select, read, signal) {
      // Map order is insertion order and `record` re-inserts a newer version, so the newest writes are the last ones.
      const newest = () => [...written].filter(([aggregateId]) => select(aggregateId)).slice(-MAX_VERSIONS_PER_READ).map(([aggregateId, version]) => ({ aggregateId, version }));
      let asked: AggregateVersion[] = [];
      const since = joining.at;
      const attempt = async () => {
        for (;;) {
          const before = new Map(latest);
          asked = newest();
          const answer = await read(asked);
          if ([...latest].every(([aggregateId, version]) => !select(aggregateId) || before.get(aggregateId) === version)) return answer;
        }
      };
      return waiting(
        attempt,
        () => asked.forEach((v) => forget(v.aggregateId, v.version)),
        () =>
          read([]).catch((error: unknown) => {
            // The refusal outlived the waits: it stands, and who asks again (`retryLateMember`) does not wait for it all over.
            if (isNotAMember(error) && joining.at === since) joining.at = null;
            throw error;
          }),
        signal,
        (error) => isProjectionBehind(error) || (isNotAMember(error) && joinedJustNow()),
      );
    },
  };
}

const perClient = new WeakMap<HttpClient, Map<string, ReadYourWrites>>();
const joiningOf = new WeakMap<HttpClient, Joining>();

/**
 * The versions of one API client: every module that talks to it through the same client shares them. Nutrition keeps its
 * own (`'nutrition'`): `entry/` names a diary record there and a progress record in health, and a read that sends the
 * version of the other service's document waits for one that never comes (DIV-2112).
 */
export const readYourWritesOf = (client: HttpClient, of: 'nutrition' | 'others' = 'others'): ReadYourWrites => {
  const trackers = perClient.get(client) ?? new Map<string, ReadYourWrites>();
  perClient.set(client, trackers);
  const joining = joiningOf.get(client) ?? { at: null };
  joiningOf.set(client, joining);
  const tracker = trackers.get(of) ?? createReadYourWrites(undefined, joining);
  trackers.set(of, tracker);
  return tracker;
};
