// The operators' mirrors of the family's commands (RN-BKO-API-003, ADR-0061 item 2): the same use case, with the same rules and
// events. Only who authorizes and who is the author change. The management API (`@mfp/admin-kit`) has already checked the
// operator, the role, the reason and the confirmation.

import type { AuditChange, CommandCall, Session, TwoStepCommand } from '@mfp/admin-kit/core';
import type { Actor, CommandOutput } from '@mfp/service-kit';
import { DEFAULT_TIME_ZONE } from '../domain/local-date.ts';
import type { AnyDoc, DocKey, DocKind, DocMap } from '../domain/model.ts';
import type { HealthRepository } from '../ports/health-repository.ts';
import { createCommandHandlers, type CommandDeps, type CommandEnvelope, type CommandHandlers } from './commands.ts';

/** A document as the command found it and as it left it. */
export interface Change<K extends DocKind> {
  readonly before: DocMap[K] | undefined;
  readonly after: DocMap[K] | undefined;
}

/** The documents of a kind the command changed. */
export type ChangesOf = <K extends DocKind>(kind: K) => ReadonlyArray<Change<K>>;

export interface Described {
  /** What the operator reads before confirming. */
  readonly effect: string;
  /** What the trail keeps. */
  readonly changes: ReadonlyArray<AuditChange>;
}

const keyOf = ({ kind, id }: DocKey) => `${kind}#${id}`;

/** The repository of one command, which remembers what it read and what it committed. A rehearsal commits nothing. */
const watch = (repo: HealthRepository, rehearsal: boolean) => {
  const read = new Map<string, AnyDoc>();
  const changed = new Map<string, { readonly kind: DocKind; readonly after: AnyDoc | undefined }>();
  const seen = <T extends AnyDoc>(docs: ReadonlyArray<T>) => {
    for (const doc of docs) read.set(keyOf(doc), doc);
  };
  const watched: HealthRepository = {
    async get(familyId, kind, id) {
      const doc = await repo.get(familyId, kind, id);
      if (doc) seen([doc]);
      return doc;
    },
    async list(familyId, kind, memberId) {
      const docs = await repo.list(familyId, kind, memberId);
      seen(docs);
      return docs;
    },
    async commit(commit) {
      if (!rehearsal) await repo.commit(commit);
      for (const doc of commit.change.puts) changed.set(keyOf(doc), { kind: doc.kind, after: doc });
      for (const ref of commit.change.deletes) changed.set(keyOf(ref), { kind: ref.kind, after: undefined });
    },
  };
  const changesOf = ((kind: DocKind) =>
    [...changed].filter(([, change]) => change.kind === kind).map(([key, { after }]) => ({ before: read.get(key), after }))) as ChangesOf;
  return { watched, changesOf };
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
 * The mirror of a command of the family. The preview runs the whole command and writes nothing, so it refuses what the app
 * would refuse.
 */
export const mirrorOf = <TBody extends { readonly familyId: string }>(
  deps: CommandDeps,
  commandOf: (handlers: CommandHandlers) => (envelope: CommandEnvelope, body: TBody) => Promise<CommandOutput>,
  describe: (changesOf: ChangesOf) => Described,
): TwoStepCommand<TBody> => {
  const run = async (body: TBody, session: Session, { ctx, idempotency }: CommandCall, rehearsal: boolean) => {
    const { watched, changesOf } = watch(deps.repo, rehearsal);
    const envelope: CommandEnvelope = {
      actor: operatorActor(session),
      correlationId: ctx.correlationId,
      traceparent: ctx.traceparent,
      idempotency,
      locale: 'pt-BR',
      // The family has no time zone of its own: "today" is the default one's.
      timeZone: DEFAULT_TIME_ZONE,
    };
    const output = await commandOf(createCommandHandlers({ ...deps, repo: watched, actsAs: 'team' }))(envelope, body);
    return { output, described: describe(changesOf) };
  };
  return {
    async preview(body, session) {
      const { described } = await run(body, session, REHEARSAL, true);
      return { effect: described.effect, target: { type: 'family', id: body.familyId } };
    },
    async execute(body, session, call) {
      const { output, described } = await run(body, session, call, false);
      return { ...output, changes: described.changes };
    },
  };
};
