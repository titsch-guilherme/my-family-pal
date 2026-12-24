import type { IdempotencyRecord } from '@mfp/service-kit';
import type { CapException, Pause } from '../../../domain/team-controls.ts';
import type { ControlChange, ControlsStore } from '../../../ports/admin/controls-store.ts';
import type { TeamControls, TeamControlsReader } from '../../../ports/team-controls.ts';

const pauseKey = ({ scope, familyId, userId }: Pick<Pause, 'scope' | 'familyId' | 'userId'>): string => (scope === 'family' ? familyId : `user ${userId}`);

/** Local runs and tests only (ADR-0067). `answered` keeps the answer of the command, as the transaction does in the table. */
export class MemoryControlsStore implements ControlsStore, TeamControlsReader {
  readonly #exceptions = new Map<string, CapException>();
  readonly #pauses = new Map<string, Pause>();
  readonly #answered: (record: IdempotencyRecord) => void;

  constructor(answered: (record: IdempotencyRecord) => void = () => undefined) {
    this.#answered = answered;
  }

  controlsOf(familyId: string, userId: string): Promise<TeamControls> {
    const pauses = [this.#pauses.get(familyId), this.#pauses.get(`user ${userId}`)].filter((pause) => pause !== undefined);
    return Promise.resolve({ exception: this.#exceptions.get(familyId), pauses });
  }

  exceptions(): Promise<readonly CapException[]> {
    return Promise.resolve([...this.#exceptions.values()]);
  }

  exceptionOf(familyId: string): Promise<CapException | undefined> {
    return Promise.resolve(this.#exceptions.get(familyId));
  }

  setException(exception: CapException, change: ControlChange<CapException>): Promise<boolean> {
    return this.#write(this.#exceptions, exception.familyId, exception, change);
  }

  removeException(change: ControlChange<CapException> & { readonly previous: CapException }): Promise<boolean> {
    return this.#write(this.#exceptions, change.previous.familyId, undefined, change);
  }

  pauses(): Promise<readonly Pause[]> {
    return Promise.resolve([...this.#pauses.values()]);
  }

  pauseOf(target: Pick<Pause, 'scope' | 'familyId' | 'userId'>): Promise<Pause | undefined> {
    return Promise.resolve(this.#pauses.get(pauseKey(target)));
  }

  setPause(pause: Pause, change: ControlChange<Pause>): Promise<boolean> {
    return this.#write(this.#pauses, pauseKey(pause), pause, change);
  }

  removePause(change: ControlChange<Pause> & { readonly previous: Pause }): Promise<boolean> {
    return this.#write(this.#pauses, pauseKey(change.previous), undefined, change);
  }

  #write<T extends { readonly setAt: string }>(records: Map<string, T>, key: string, next: T | undefined, { previous, idempotency }: ControlChange<T>): Promise<boolean> {
    if (records.get(key)?.setAt !== previous?.setAt) return Promise.resolve(false);
    if (next) records.set(key, next);
    else records.delete(key);
    this.#answered(idempotency);
    return Promise.resolve(true);
  }
}
