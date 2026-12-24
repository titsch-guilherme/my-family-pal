import type { IdempotencyRecord } from '@mfp/service-kit';
import type { CapException, Pause } from '../../domain/team-controls.ts';
import type { SettingChange } from './settings-store.ts';

/** `previous` is what the change was made from; without it, there was nothing. */
export interface ControlChange<T> {
  readonly previous: T | undefined;
  /** Written together, so a command sent again never changes twice. */
  readonly idempotency: IdempotencyRecord;
}

/** The exceptions are in the history of the settings too (RF-BKO-USOIA-006, RN-BKO-USOIA-005), in the same transaction. */
export interface ExceptionChange extends ControlChange<CapException> {
  /** In time order. */
  readonly changeId: string;
  readonly entry: SettingChange;
}

/** A write gives `false` when someone changed the same record meanwhile: nothing was written. */
export interface ControlsStore {
  exceptions(): Promise<readonly CapException[]>;
  exceptionOf(familyId: string): Promise<CapException | undefined>;
  setException(exception: CapException, change: ExceptionChange): Promise<boolean>;
  removeException(change: ExceptionChange & { readonly previous: CapException }): Promise<boolean>;
  pauses(): Promise<readonly Pause[]>;
  /** One per person or family (RN-BKO-USOIA-009). */
  pauseOf(target: Pick<Pause, 'scope' | 'familyId' | 'userId'>): Promise<Pause | undefined>;
  setPause(pause: Pause, change: ControlChange<Pause>): Promise<boolean>;
  removePause(change: ControlChange<Pause> & { readonly previous: Pause }): Promise<boolean>;
}
