import type { AnyDoc, DirectoryMember, DocKind, DocMap, FamilyDirectory, TaskMark, TaskSeries, Window } from '@mfp/servico-tarefas-e-calendario-shared';
import type { AnyDomainEvent, EventDataMap, EventName } from './events.ts';

/** A document to write, with the one it replaces (`undefined`: it is new). */
export interface Put {
  readonly doc: AnyDoc;
  readonly before: AnyDoc | undefined;
}

/** What a command changed, ready for one atomic commit (documents, outbox and idempotency). */
export interface Change {
  readonly puts: ReadonlyArray<Put>;
  readonly events: ReadonlyArray<AnyDomainEvent>;
}

/** Clock and id source of one command (injected: the domain does no I/O). */
export interface Ctx {
  readonly now: Date;
  readonly newId: () => string;
}

const keyOf = (kind: DocKind, id: string) => `${kind}#${id}`;
type Draft<D> = Omit<D, 'version' | 'familyId'>;

/**
 * Unit of work of one command: the documents it read, the ones it changed (each version goes up once) and its events.
 * The version read is the one expected in the table, so two marks of the same occurrence never both win.
 */
export class Work {
  readonly ctx: Ctx;
  readonly directory: FamilyDirectory;
  readonly actor: DirectoryMember;
  readonly #read = new Map<string, AnyDoc>();
  readonly #puts = new Map<string, AnyDoc>();
  readonly #events: AnyDomainEvent[] = [];

  constructor(ctx: Ctx, directory: FamilyDirectory, actor: DirectoryMember, docs: Iterable<AnyDoc>) {
    this.ctx = ctx;
    this.directory = directory;
    this.actor = actor;
    for (const doc of docs) this.#read.set(keyOf(doc.kind, doc.id), doc);
  }

  get now(): string {
    return this.ctx.now.toISOString();
  }

  get<K extends DocKind>(kind: K, id: string): DocMap[K] | undefined {
    const key = keyOf(kind, id);
    return (this.#puts.get(key) ?? this.#read.get(key)) as DocMap[K] | undefined;
  }

  put<K extends DocKind>(doc: Draft<DocMap[K]> & { readonly kind: K; readonly id: string }): void {
    const before = this.#read.get(keyOf(doc.kind, doc.id));
    this.#puts.set(keyOf(doc.kind, doc.id), { ...doc, familyId: this.directory.familyId, version: (before?.version ?? 0) + 1 } as unknown as AnyDoc);
  }

  /** The period a command read, with what it changed so far. */
  window(read: Window): Window {
    const tasks = new Map(read.tasks);
    const marks = new Map(read.marks);
    for (const doc of this.#puts.values()) {
      if (doc.kind === 'TASK') tasks.set(doc.id, doc as TaskSeries);
      if (doc.kind === 'MARK') marks.set(doc.id, doc as TaskMark);
    }
    return { ...read, tasks, marks };
  }

  emit<N extends EventName>(type: N, data: EventDataMap[N], aggregateId: string): void {
    const { familyId } = this.directory;
    this.#events.push({ type, major: 1, eventId: this.ctx.newId(), subject: `family/${familyId}`, aggregateId, familyId, occurredAt: this.now, data } as AnyDomainEvent);
  }

  change(): Change {
    return { puts: [...this.#puts].map(([key, doc]) => ({ doc, before: this.#read.get(key) })), events: [...this.#events] };
  }
}
