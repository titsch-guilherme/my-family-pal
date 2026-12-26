import type { IdempotencyRecord } from '@mfp/service-kit';
import type { CapException, Pause } from '../../../domain/team-controls.ts';
import type { ControlChange, ControlsStore, ExceptionChange } from '../../../ports/admin/controls-store.ts';
import type { SettingChange } from '../../../ports/admin/settings-store.ts';
import type { TeamControls, TeamControlsReader } from '../../../ports/team-controls.ts';

const pauseKey = ({ scope, familyId, userId }: Pick<Pause, 'scope' | 'familyId' | 'userId'>): string => (scope === 'family' ? familyId : `user ${userId}`);

interface SameTable {
  /** The answer of the command. */
  readonly answered: (record: IdempotencyRecord) => void;
  /** The history of the settings. */
  readonly recorded: (changeId: string, change: SettingChange) => void;
}

/** Local runs and tests only (ADR-0067). `table` writes what the transaction writes in the table of the settings. */
export class MemoryControlsStore implements ControlsStore, TeamControlsReader {
  readonly #exceptions = new Map<string, CapException>();
  readonly #pauses = new Map<string, Pause>();
  readonly #table: SameTable;

  constructor(table: SameTable = { answered: () => undefined, recorded: () => undefined }) {
    this.#table = table;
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

  setException(exception: CapException, change: ExceptionChange): Promise<boolean> {
    return this.#recorded(change, this.#write(this.#exceptions, exception.familyId, exception, change));
  }

  removeException(change: ExceptionChange & { readonly previous: CapException }): Promise<boolean> {
    return this.#recorded(change, this.#write(this.#exceptions, change.previous.familyId, undefined, change));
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

  async #recorded({ changeId, entry }: ExceptionChange, written: Promise<boolean>): Promise<boolean> {
    if (await written) this.#table.recorded(changeId, entry);
    return written;
  }

  #write<T extends { readonly setAt: string }>(records: Map<string, T>, key: string, next: T | undefined, { previous, idempotency }: ControlChange<T>): Promise<boolean> {
    if (records.get(key)?.setAt !== previous?.setAt) return Promise.resolve(false);
    if (next) records.set(key, next);
    else records.delete(key);
    this.#table.answered(idempotency);
    return Promise.resolve(true);
  }
}
