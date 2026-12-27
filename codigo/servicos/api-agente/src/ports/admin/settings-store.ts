import type { Channel, Reason } from '@mfp/admin-kit/core';
import type { IdempotencyRecord } from '@mfp/service-kit';
import type { LimitName, SettingName, UsageSettings } from '../../domain/usage-settings.ts';

export interface LastChange {
  /** UTC, ISO 8601. */
  readonly at: string;
  readonly by: string;
}

export interface SettingsInForce {
  readonly settings: UsageSettings;
  /** Without the ones nobody changed. */
  readonly lastChanges: Partial<Readonly<Record<SettingName, LastChange>>>;
  /** Of the record: a change only goes in over the version it was made from. */
  readonly version: number;
}

/** One value that changed. The fields of `QRY-AdminListAssistantSettingChanges`. */
export interface SettingChange extends LastChange {
  readonly setting: 'monthlyCap' | 'requestLimit' | 'familyException';
  readonly field: LimitName | null;
  /** Of an exception to the cap. */
  readonly familyId: string | null;
  /** `null` on either side: the family had, or has now, no exception. */
  readonly previous: number | null;
  readonly current: number | null;
  readonly channel: Channel;
  readonly reason: Reason['text'];
}

export interface SettingsUpdate {
  readonly settings: UsageSettings;
  readonly lastChanges: SettingsInForce['lastChanges'];
  /** The one the update was made from. */
  readonly version: number;
  /** In time order. */
  readonly changeId: string;
  readonly changes: readonly SettingChange[];
  /** Written together, so a command sent again never changes twice. */
  readonly idempotency: IdempotencyRecord;
}

export interface SettingsStore {
  inForce(): Promise<SettingsInForce>;
  /** `false`: someone changed the settings meanwhile, and nothing was written. */
  update(update: SettingsUpdate): Promise<boolean>;
  /** The newest first. */
  changes(limit: number, cursor?: string): Promise<{ readonly items: readonly SettingChange[]; readonly nextCursor: string | null }>;
}
