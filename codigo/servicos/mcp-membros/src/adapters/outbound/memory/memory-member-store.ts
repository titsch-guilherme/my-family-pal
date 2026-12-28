import { periodsAt, secondsUntil } from '../../../domain/call-limit.ts';
import { FREE_CHANGES, recentChanges } from '../../../domain/confirmation.ts';
import type { Confirmation, MemberStore } from '../../../ports/member-store.ts';

/** Only local runs and tests (ADR-0067). */
export class MemoryMemberStore implements MemberStore {
  readonly #calls = new Map<string, number>();
  readonly #changes = new Map<string, number[]>();
  readonly #confirmations = new Map<string, { readonly confirmation: Confirmation; readonly expiresAt: Date }>();

  takeCall(personId: string, now: Date): Promise<number | undefined> {
    for (const { id, max, endsAt } of periodsAt(now)) {
      const key = `${personId}#${id}`;
      const calls = (this.#calls.get(key) ?? 0) + 1;
      this.#calls.set(key, calls);
      if (calls > max) return Promise.resolve(secondsUntil(endsAt, now));
    }
    return Promise.resolve(undefined);
  }

  takeFreeChange(personId: string, now: Date): Promise<boolean> {
    const recent = recentChanges(this.#changes.get(personId) ?? [], now);
    if (recent.length >= FREE_CHANGES) return Promise.resolve(false);
    this.#changes.set(personId, [...recent, now.getTime()]);
    return Promise.resolve(true);
  }

  countChange(personId: string, now: Date): Promise<void> {
    this.#changes.set(personId, [...recentChanges(this.#changes.get(personId) ?? [], now), now.getTime()]);
    return Promise.resolve();
  }

  keep(confirmation: Confirmation, expiresAt: Date): Promise<void> {
    this.#confirmations.set(confirmation.id, { confirmation, expiresAt });
    return Promise.resolve();
  }

  use(asked: Confirmation, now: Date): Promise<boolean> {
    const kept = this.#confirmations.get(asked.id);
    const isSame = kept !== undefined && (['personId', 'connectionId', 'fingerprint'] as const).every((field) => kept.confirmation[field] === asked[field]);
    if (!isSame || kept.expiresAt <= now) return Promise.resolve(false);
    return Promise.resolve(this.#confirmations.delete(asked.id));
  }
}
