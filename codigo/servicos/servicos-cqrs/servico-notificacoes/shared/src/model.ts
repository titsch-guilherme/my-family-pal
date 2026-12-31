/** What a person chose about reminders; it holds on every device of theirs (RN-TAR-LEMBRETE-010). */
export interface ReminderChoices {
  /** Reminders of chores. */
  readonly chores: boolean;
  /** Reminders of events. */
  readonly events: boolean;
  /** The notification says only that there is a reminder (RN-TAR-LEMBRETE-008). */
  readonly hideDetails: boolean;
}

/** Of somebody who never touched them. */
export const DEFAULT_CHOICES: ReminderChoices = { chores: true, events: true, hideDetails: false };

/** Limit of the contract: of more than these, the oldest one leaves. */
export const MAX_DEVICES = 20;

/** A device as the person sees it: the token never leaves the command side. */
export interface DeviceSummary {
  readonly deviceId: string;
  readonly platform: 'android' | 'ios';
}
