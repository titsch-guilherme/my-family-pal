import type { DeviceSummary, ReminderChoices } from '@mfp/servico-notificacoes-shared';

export interface PreferenceReader {
  /** What the person chose, or the defaults, and the devices that get reminders. */
  read(userId: string): Promise<ReminderChoices & { readonly devices: ReadonlyArray<DeviceSummary> }>;
  /** Whether the account belongs to somebody who is in the family now, and an operator blocked neither of them. */
  access(familyId: string, userId: string): Promise<'open' | 'blocked' | 'not-a-member'>;
}
