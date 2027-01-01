// What a person chooses to be reminded of (RF-TAR-LEMBRETE-005). It applies to every device of theirs; the permission of
// the system belongs to each device, and the browser has no notifications.
import type { Call } from './calendar-gateway.ts';

export interface ReminderChoices {
  readonly chores: boolean;
  readonly events: boolean;
  /** The notification says only that there is a reminder (RN-TAR-LEMBRETE-008). */
  readonly hideDetails: boolean;
}

/** Port of the reminders: servico-notificacoes, or the fake of the local build. The choices are always the caller's. */
export interface RemindersGateway {
  getReminders(input: { readonly familyId: string }, call?: Call): Promise<ReminderChoices>;
  /** Only what changed goes. */
  updateReminders(input: { readonly familyId: string } & Partial<ReminderChoices>): Promise<void>;
}
