import type { DomainEvent, WaitlistEntry } from '../../../domain/waitlist-entry.ts';
import { ConcurrentChangeError, type EntryCommit, type EntryRemoval, type TokenKind, type WaitlistRepository } from '../../../ports/waitlist.ts';

/** In-memory write table (tests and local runs): same lookups and outbox as the DynamoDB adapter. */
export class MemoryWaitlistRepository implements WaitlistRepository {
  readonly entries = new Map<string, WaitlistEntry>();
  readonly byEmail = new Map<string, string>();
  readonly byToken = new Map<string, { entryId: string; kind: TokenKind }>();
  readonly outbox: DomainEvent[] = [];

  findById(entryId: string): Promise<WaitlistEntry | undefined> {
    return Promise.resolve(this.entries.get(entryId));
  }

  findByEmailHash(emailHash: string): Promise<WaitlistEntry | undefined> {
    const id = this.byEmail.get(emailHash);
    return Promise.resolve(id ? this.entries.get(id) : undefined);
  }

  findByTokenHash(tokenHash: string): Promise<{ entry: WaitlistEntry; kind: TokenKind } | undefined> {
    const ref = this.byToken.get(tokenHash);
    const entry = ref ? this.entries.get(ref.entryId) : undefined;
    return Promise.resolve(ref && entry ? { entry, kind: ref.kind } : undefined);
  }

  save(commit: EntryCommit): Promise<void> {
    const { entry } = commit;
    const stored = this.entries.get(entry.entryId);
    if ((stored?.version ?? null) !== commit.expectedVersion) return Promise.reject(new ConcurrentChangeError());
    if (commit.expectedVersion === null && this.byEmail.has(entry.emailHash)) return Promise.reject(new ConcurrentChangeError());
    if (commit.replacedConfirmTokenHash) this.byToken.delete(commit.replacedConfirmTokenHash);
    this.entries.set(entry.entryId, entry);
    this.byEmail.set(entry.emailHash, entry.entryId);
    this.byToken.set(entry.confirmTokenHash, { entryId: entry.entryId, kind: 'confirm' });
    this.byToken.set(entry.leaveTokenHash, { entryId: entry.entryId, kind: 'leave' });
    this.outbox.push(...commit.events);
    return Promise.resolve();
  }

  remove(removal: EntryRemoval): Promise<void> {
    const { entry } = removal;
    this.entries.delete(entry.entryId);
    if (this.byEmail.get(entry.emailHash) === entry.entryId) this.byEmail.delete(entry.emailHash);
    this.byToken.delete(entry.confirmTokenHash);
    this.byToken.delete(entry.leaveTokenHash);
    this.outbox.push(...removal.events);
    return Promise.resolve();
  }
}
