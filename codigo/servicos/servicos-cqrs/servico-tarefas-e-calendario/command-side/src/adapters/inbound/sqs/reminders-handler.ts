import type { CloudEvent } from '@mfp/contracts';
import type { Reminders } from '../../../application/reminders.ts';
import { planIdOf } from '../../../domain/reminders.ts';
import { PLAN_REQUESTED } from '../../outbound/sqs/plan-message.ts';
import { createWorkerEntry, type EntrySettings } from './worker-entry.ts';

/** What each event means to the reminders. Everything here may be delivered twice, late or out of order. */
export const remindersOf =
  (reminders: Reminders) =>
  async ({ type, time, familyid: familyId, data }: CloudEvent): Promise<'planned' | 'ignored'> => {
    const fields = (data ?? {}) as Readonly<Record<string, string>>;
    const plan = async (...planIds: string[]) => {
      for (const planId of planIds) await reminders.plan({ familyId, planId });
      return 'planned' as const;
    };
    if (type === PLAN_REQUESTED) return plan(fields.planId as string);
    const name = type.replace(/^mfp\.|\.v\d+$/g, '');
    switch (name) {
      case 'planner.TaskCreated':
      case 'planner.TaskUpdated':
      case 'planner.TaskDeleted':
        return plan(...[fields.seriesId, fields.newSeriesId].flatMap((id) => (id ? [planIdOf('task', id)] : [])));
      case 'planner.TaskOccurrenceCompleted':
      case 'planner.TaskOccurrenceReopened':
      case 'planner.TaskOccurrenceSkipped':
      case 'planner.TaskOccurrenceUnskipped':
      case 'planner.TaskOccurrenceClaimed':
        return plan(planIdOf('task', (fields.occurrenceKey as string).split('~')[0] as string));
      case 'planner.CalendarEventCreated':
      case 'planner.CalendarEventUpdated':
      case 'planner.CalendarEventDeleted':
        return plan(planIdOf('event', fields.eventId as string));
      case 'family.MemberJoined':
      case 'family.MemberLeft':
      case 'family.MemberRemoved':
      case 'family.AccountLinkedToMember':
      case 'family.AccountUnlinkedFromMember':
      case 'family.DependentConvertedToAdult':
      case 'family.FamilyDeleted':
        await reminders.familyChanged(familyId, { name: name.slice('family.'.length), data: fields, at: time });
        return 'planned';
      default:
        return 'ignored';
    }
  };

export const createRemindersEntry = (reminders: Reminders, settings: EntrySettings) =>
  createWorkerEntry({ name: 'reminders', projection: 'reminders', handle: remindersOf(reminders), sweep: reminders.sweep }, settings);
