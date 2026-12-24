// The operators' mirrors of the family's commands (RN-BKO-API-003, ADR-0061 item 2): the same use case, with the same rules,
// recomputations and events. Only who authorizes and who is the author change. The management API (`@mfp/admin-kit`) has
// already checked the operator, the role, the reason and the confirmation.

import type { AuditChange, CommandCall, Session, TwoStepCommand } from '@mfp/admin-kit/core';
import type { Actor, CommandOutput } from '@mfp/service-kit';
import type { RecordKind } from '../domain/events.ts';
import type { Commit, StoredRecord, WriteStore } from '../ports/write-store.ts';
import type { CommandEnvelope, RunDeps } from './run.ts';

/** A record as the command found it and as it left it. */
export interface Change<T> {
  readonly before: T | undefined;
  readonly after: T | undefined;
}

/** The records of a kind the command read, for what the effect says of them. */
export type ReadOf = <T>(kind: RecordKind) => ReadonlyArray<T>;

export interface Described {
  /** What the operator reads before confirming. */
  readonly effect: string;
  /** What the trail keeps. */
  readonly changes: ReadonlyArray<AuditChange>;
}

const EFFECT_MAX = 500;

/** The store of one command, which remembers what it read and what it committed. A rehearsal commits nothing. */
const watch = (store: WriteStore, rehearsal: boolean) => {
  const read = new Map<string, StoredRecord>();
  const keyOf = ({ kind, id }: { readonly kind: RecordKind; readonly id: string }) => `${kind}/${id}`;
  let committed: Commit | undefined;
  /** What is read after the commit, by the follow-up commits, is no longer the record as the command found it. */
  const keep = (record: StoredRecord) => {
    if (!committed) read.set(keyOf(record), record);
  };
  const watched: WriteStore = {
    async get<T>(familyId: string, kind: RecordKind, id: string) {
      const found = await store.get<T>(familyId, kind, id);
      if (found) keep(found);
      return found;
    },
    async list<T>(familyId: string, kind: RecordKind, idPrefix?: string) {
      const found = await store.list<T>(familyId, kind, idPrefix);
      for (const record of found) keep(record);
      return found;
    },
    async commit(commit) {
      if (!rehearsal) await store.commit(commit);
      // The follow-up commits recompute other records: the change asked for is in the first one.
      committed ??= commit;
    },
  };
  return {
    watched,
    readOf: (<T>(kind: RecordKind) => [...read.values()].filter((record) => record.kind === kind).map((record) => record.data as T)) as ReadOf,
    changeOf<T>(kind: RecordKind): Change<T> {
      const after = committed?.puts.find(({ record }) => record.kind === kind)?.record;
      const target = after ?? committed?.deletes.find((d) => d.kind === kind);
      return { before: (target && read.get(keyOf(target))?.data) as T | undefined, after: after?.data as T | undefined };
    },
  };
};

const operatorActor = ({ operator }: Session): Actor => ({ userId: operator.operatorId, familyId: undefined, roles: [], memberships: {}, type: 'admin' });

/** A rehearsal answers nobody, so there is no answer to record. */
const REHEARSAL: CommandCall = {
  ctx: { correlationId: 'rehearsal', traceId: '', spanId: '', parentSpanId: undefined, traceparent: '', startedAt: 0 },
  idempotency: {
    key: 'rehearsal',
    scope: '',
    operation: '',
    fingerprint: '',
    recordFor: () => ({ scope: '', key: '', operation: '', fingerprint: '', status: 200, body: null, createdAt: '', expiresAt: 0 }),
  },
};

/**
 * The mirror of a command that changes one record of `kind`. The preview runs the whole command and writes nothing, so it
 * refuses what the app would refuse.
 */
export const mirrorOf = <TDeps extends RunDeps, TBody extends { readonly familyId: string }, TRecord>(
  deps: TDeps,
  kind: RecordKind,
  commandOf: (deps: TDeps) => (envelope: CommandEnvelope, body: TBody) => Promise<CommandOutput>,
  describe: (change: Change<TRecord>, readOf: ReadOf, body: TBody) => Described,
): TwoStepCommand<TBody> => {
  const run = async (body: TBody, session: Session, { ctx, idempotency }: CommandCall, rehearsal: boolean) => {
    const { watched, changeOf, readOf } = watch(deps.store, rehearsal);
    const envelope: CommandEnvelope = { actor: operatorActor(session), correlationId: ctx.correlationId, traceparent: ctx.traceparent, idempotency };
    const output = await commandOf({ ...deps, store: watched, actsAs: 'team' })(envelope, body);
    return { output, described: describe(changeOf<TRecord>(kind), readOf, body) };
  };
  return {
    async preview(body, session) {
      const { described } = await run(body, session, REHEARSAL, true);
      return { effect: described.effect.slice(0, EFFECT_MAX), target: { type: 'family', id: body.familyId } };
    },
    async execute(body, session, call) {
      const { output, described } = await run(body, session, call, false);
      return { ...output, changes: described.changes };
    },
  };
};
