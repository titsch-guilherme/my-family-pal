import type { Member, Reminder } from '../domain/reminder.ts';

export interface ReminderStore {
  members(familyId: string): Promise<ReadonlyArray<Member>>;
  /** `order` grows with the events of the family: an older one changes nothing. */
  saveMember(familyId: string, member: Member, order: string): Promise<void>;
  /** Whether an operator blocked the family; `order` as in `saveMember`. */
  isBlocked(familyId: string): Promise<boolean>;
  setBlocked(familyId: string, blocked: boolean, order: string): Promise<void>;
  reminder(familyId: string, reminderId: string): Promise<Reminder | undefined>;
  /** Keeps the reminder unless a newer event did it before, and says which one it replaced. */
  save(reminder: Reminder): Promise<{ readonly saved: boolean; readonly before?: Reminder }>;
  /** Takes the right to send a reminder to a device; false when somebody already took it. */
  claim(reminder: Reminder, deviceId: string): Promise<boolean>;
  release(reminder: Reminder, deviceId: string): Promise<void>;
}
