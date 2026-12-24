import type { AnyDomainEvent, EventDataMap, EventName } from './events.ts';
import { localNow, type LocalNow } from './local-date.ts';
import type { AnyDoc, DocKey, DocKind, DocMap } from './model.ts';

/** Clock, client time zone and id source of one command (injected; the domain does no I/O). */
export interface Ctx {
  readonly now: Date;
  /** IANA time zone of the client (`X-Time-Zone`, DEC-120): the reference of "today" and of the plan's local clock. */
  readonly timeZone: string;
  readonly newId: () => string;
}

/** Version a document had when read (`undefined`: it did not exist). */
export interface Expectation extends DocKey {
  readonly version: number | undefined;
}

/** What a command changed, ready for one atomic commit (documents + outbox + idempotency). */
export interface Change {
  readonly expected: ReadonlyArray<Expectation>;
  readonly puts: ReadonlyArray<AnyDoc>;
  readonly deletes: ReadonlyArray<DocKey>;
  readonly events: ReadonlyArray<AnyDomainEvent>;
}

const keyOf = (kind: DocKind, id: string) => `${kind}#${id}`;

/**
 * Unit of work of one command over the documents it read. Rules put and remove documents and emit events;
 * `change()` returns the documents that differ, with their versions bumped once, and the versions expected in the
 * table (optimistic concurrency).
 */
export class Work {
  readonly ctx: Ctx;
  readonly familyId: string;
  readonly #read = new Map<string, AnyDoc>();
  readonly #puts = new Map<string, AnyDoc>();
  readonly #deletes = new Map<string, DocKey>();
  readonly #events: AnyDomainEvent[] = [];

  constructor(ctx: Ctx, familyId: string, docs: Iterable<AnyDoc>) {
    this.ctx = ctx;
    this.familyId = familyId;
    for (const doc of docs) this.#read.set(keyOf(doc.kind, doc.id), doc);
  }

  get now(): string {
    return this.ctx.now.toISOString();
  }

  /** The client's local calendar now: date, weekday and clock in its time zone. */
  get local(): LocalNow {
    return localNow(this.ctx.now, this.ctx.timeZone);
  }

  /** Today's local date of the client (YYYY-MM-DD), the reference for "today" and "future date" (DEC-120). */
  get today(): string {
    return this.local.date;
  }

  get<K extends DocKind>(kind: K, id: string): DocMap[K] | undefined {
    const key = keyOf(kind, id);
    if (this.#deletes.has(key)) return undefined;
    return (this.#puts.get(key) ?? this.#read.get(key)) as DocMap[K] | undefined;
  }

  /** Documents of a kind currently known by the command (read and changed), optionally of one member. */
  all<K extends DocKind>(kind: K, memberId?: string | null): DocMap[K][] {
    const seen = new Map<string, AnyDoc>();
    for (const [key, doc] of [...this.#read, ...this.#puts]) if (doc.kind === kind) seen.set(key, doc);
    return [...seen.entries()]
      .filter(([key]) => !this.#deletes.has(key))
      .map(([, doc]) => doc as DocMap[K])
      .filter((doc) => memberId === undefined || doc.memberId === memberId);
  }

  /** Documents of a kind as they were read, before the rule changed them. */
  before<K extends DocKind>(kind: K): DocMap[K][] {
    return [...this.#read.values()].filter((doc): doc is DocMap[K] => doc.kind === kind);
  }

  put(doc: AnyDoc): void {
    const key = keyOf(doc.kind, doc.id);
    this.#deletes.delete(key);
    this.#puts.set(key, doc);
  }

  remove(kind: DocKind, id: string): void {
    const key = keyOf(kind, id);
    this.#puts.delete(key);
    if (this.#read.has(key)) this.#deletes.set(key, { kind, id });
  }

  emit<N extends EventName>(type: N, data: EventDataMap[N], memberId: string | null, aggregateId: string): void {
    this.#events.push({
      type,
      major: 1,
      eventId: this.ctx.newId(),
      subject: memberId ? `member/${memberId}` : `family/${this.familyId}`,
      aggregateId,
      familyId: this.familyId,
      occurredAt: this.now,
      data,
    } as AnyDomainEvent);
  }

  change(): Change {
    const expected: Expectation[] = [];
    const puts: AnyDoc[] = [];
    for (const [key, doc] of this.#puts) {
      const before = this.#read.get(key);
      expected.push({ kind: doc.kind, id: doc.id, version: before?.version });
      puts.push({ ...doc, version: (before?.version ?? 0) + 1 } as AnyDoc);
    }
    for (const [key, ref] of this.#deletes) expected.push({ ...ref, version: this.#read.get(key)?.version });
    return { expected, puts, deletes: [...this.#deletes.values()], events: [...this.#events] };
  }
}
