import type { CalendarConnection } from '@mfp/servico-tarefas-e-calendario-shared';

/**
 * Kinds that never go in the copy of the data of a person: `OPEN` and `SHOWN` are copies of a task or a mark that is
 * already there, and so is `REMINDERS`; `PENDING` and `CREDENTIAL` are secrets (RNF-SEG-021).
 */
export const IGNORED_KINDS = ['OPEN', 'SHOWN', 'REMINDERS', 'PENDING', 'CREDENTIAL'] as const;

/**
 * What a person may have of a connection of the family. Who connected has it whole. The others have only the calendars
 * that are on in their name, without the account nor its ids, which are e-mails of someone else.
 */
export const connectionFor = (record: Readonly<Record<string, unknown>>, memberId: string): Readonly<Record<string, unknown>> | undefined => {
  const { id, provider, connectedBy, calendars } = record as unknown as CalendarConnection;
  if (connectedBy === memberId) return record;
  const own = calendars.filter(({ enabled, ownerMemberId }) => enabled && ownerMemberId === memberId);
  return own.length === 0 ? undefined : { id, provider, calendars: own.map(({ calendarId, name, enabled, detail, ownerMemberId }) => ({ calendarId, name, enabled, detail, ownerMemberId })) };
};
