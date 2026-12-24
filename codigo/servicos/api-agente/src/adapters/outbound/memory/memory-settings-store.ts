import type { IdempotencyRecord, IdempotencyStore } from '@mfp/service-kit';
import { settingsOf, type StoredSettings, type UsageSettings } from '../../../domain/usage-settings.ts';
import type { SettingChange, SettingsInForce, SettingsStore, SettingsUpdate } from '../../../ports/admin/settings-store.ts';
import type { UsageSettingsReader } from '../../../ports/usage-settings.ts';

/** Local runs and tests only (ADR-0067). */
export class MemorySettingsStore implements SettingsStore, UsageSettingsReader, IdempotencyStore {
  readonly mode = 'transactional';
  #inForce: SettingsInForce;
  #changes: ReadonlyArray<SettingChange & { readonly id: string }> = [];
  readonly #answers = new Map<string, IdempotencyRecord>();

  constructor(stored: StoredSettings = {}) {
    this.#inForce = { settings: settingsOf(stored), lastChanges: {}, version: 0 };
  }

  read(): Promise<UsageSettings> {
    return Promise.resolve(this.#inForce.settings);
  }

  inForce(): Promise<SettingsInForce> {
    return Promise.resolve(this.#inForce);
  }

  update({ settings, lastChanges, version, changeId, changes, idempotency }: SettingsUpdate): Promise<boolean> {
    if (version !== this.#inForce.version) return Promise.resolve(false);
    this.#inForce = { settings, lastChanges, version: version + 1 };
    for (const change of changes) this.recorded(changeId, change);
    this.answered(idempotency);
    return Promise.resolve(true);
  }

  /** Of the other stores of the same table. */
  readonly recorded = (changeId: string, change: SettingChange): void => {
    this.#changes = [{ ...change, id: `${changeId}#${change.field ?? change.setting}` }, ...this.#changes];
  };

  readonly answered = (record: IdempotencyRecord): void => void this.#answers.set(`${record.scope} ${record.key}`, record);

  changes(limit: number, cursor?: string): Promise<{ items: SettingChange[]; nextCursor: string | null }> {
    const start = cursor === undefined ? 0 : this.#changes.findIndex(({ id }) => id === cursor) + 1;
    const page = this.#changes.slice(start, start + limit);
    return Promise.resolve({ items: page.map(({ id: _id, ...change }) => change), nextCursor: start + limit < this.#changes.length ? (page.at(-1)?.id ?? null) : null });
  }

  find(scope: string, key: string): Promise<IdempotencyRecord | undefined> {
    return Promise.resolve(this.#answers.get(`${scope} ${key}`));
  }

  save(): Promise<void> {
    return Promise.reject(new Error('The record goes with the change, in `update`.'));
  }
}
