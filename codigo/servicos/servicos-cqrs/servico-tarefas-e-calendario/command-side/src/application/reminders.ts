// Asks the notifications service for the next reminder of each chore and event, and takes back the ones that no longer
// hold (ADR-0089). It runs after the commands, from their events: whatever the order they arrive in, it reads the item as
// it is now, so a message delivered twice or late changes nothing.
import { createHash } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import { isDeepStrictEqual } from 'node:util';
import { addDays, applyFamilyEvent, upcoming, type FamilyDirectory, type ReminderPlan, type TaskSeries } from '@mfp/servico-tarefas-e-calendario-shared';
import type { FieldCipher } from '@mfp/service-kit/crypto';
import { differences, itemOfPlan, planIdOf, remindersOfEvent, remindersOfTask, replan, type Reminder } from '../domain/reminders.ts';
import { Work } from '../domain/work.ts';
import type { PlanRef, PlanRequests, ReminderPlans } from '../ports/reminder-plans.ts';
import { ConcurrentUpdateError, type Clock, type IdGenerator, type MemberDirectory, type TaskRepository } from '../ports/task-repository.ts';
import { SYSTEM, systemMeta } from './system.ts';

export interface ReminderDeps {
  readonly repo: TaskRepository;
  readonly directory: MemberDirectory;
  readonly plans: ReminderPlans;
  /** Only the notifications service can read what it encrypts (RNF-PRIV-019). */
  readonly cipher: Pick<FieldCipher, 'encrypt'>;
  readonly clock: Clock;
  readonly ids: IdGenerator;
  readonly requests: PlanRequests;
  readonly wait?: (ms: number) => Promise<unknown>;
}

export interface FamilyChange {
  readonly name: string;
  readonly data: Readonly<Record<string, unknown>>;
  readonly at: string;
}

const MAX_ATTEMPTS = 3;
/** Between the looks at the projection of the members: it is usually less than a second behind. */
const WAITS = [250, 500, 1000];
/** Dates to look at for the next occurrence: more only when all of them are done, skipped or deleted. */
const DATES = [4, 40, 400];
/** Plans of a family made at the same time. */
const PARALLEL = 10;
/** After every date, with room for the days the search adds. */
const FAR = '9998-12-31';

/** The projection of the members does not have an event yet; the queue delivers it again. */
export class ProjectionBehindError extends Error {
  override readonly name = 'ProjectionBehindError';
}

/** What a title is bound to: the notifications service has to say the same to read it. */
export const reminderContext = (familyId: string, reminderId: string) => ({ family_id: familyId, reminder_id: reminderId });
const fingerprint = (reminder: Reminder): string => createHash('sha256').update(JSON.stringify(reminder)).digest('base64url').slice(0, 16);

export const createReminders = ({ repo, directory, plans, cipher, clock, ids, requests, wait = sleep }: ReminderDeps) => {
  const ofTask = async (series: TaskSeries, members: FamilyDirectory, now: Date): Promise<Reminder[]> => {
    if (series.deleted || series.type !== 'chore') return [];
    // The day of the device may be one before the UTC one.
    const today = addDays(now.toISOString().slice(0, 10), -1);
    for (const dates of DATES) {
      const occurrences = upcoming(series, members, today, dates);
      const marks = new Map((await repo.marks(members.familyId, occurrences.map((o) => o.key))).map((m) => [m.id, m]));
      const reminders = remindersOfTask(occurrences, marks, members, now);
      if (reminders.length > 0 || series.recurrence?.mode !== 'scheduled') return reminders;
    }
    return [];
  };

  const wantedOf = async (planId: string, members: FamilyDirectory, now: Date): Promise<Reminder[]> => {
    const { kind, id } = itemOfPlan(planId);
    if (kind === 'task') {
      const series = await repo.get(members.familyId, 'TASK', id);
      return series ? ofTask(series, members, now) : [];
    }
    const event = await repo.get(members.familyId, 'CALEVENT', id);
    return event ? remindersOfEvent(event, members, now) : [];
  };

  const membersOf = async (familyId: string): Promise<FamilyDirectory> => (await directory.get(familyId)) ?? { familyId, members: [] };

  /**
   * Reads the item and the members, writes the plan, and reads them again until nothing is left to change. Whatever
   * changed between the first reading and the write is seen by the last one, so two runs at the same time end with the
   * plan of how things are now, whichever writes last.
   */
  const plan = async ({ familyId, planId }: PlanRef): Promise<void> => {
    for (let attempt = 1; ; attempt += 1) {
      const now = clock.now();
      // The plan first: when another run changes it after this, the commit fails and everything is read again.
      const before: ReminderPlan | undefined = await repo.get(familyId, 'REMINDERS', planId);
      const members = await membersOf(familyId);
      const changes = differences(before, await wantedOf(planId, members, now), fingerprint, now);
      // In base64, as the contract says, whatever the cipher writes.
      const titles = await Promise.all(changes.ask.map(async ({ reminderId, title }) => [reminderId, Buffer.from(await cipher.encrypt(title, reminderContext(familyId, reminderId))).toString('base64')] as const));
      const work = new Work({ now, newId: () => ids.next() }, members, SYSTEM, before ? [before] : []);
      replan(work, planId, changes, new Map(titles));
      const change = work.change();
      if (change.puts.length === 0) return;
      // It keeps changing: the queue tries again later.
      if (attempt > MAX_ATTEMPTS) throw new ConcurrentUpdateError();
      try {
        await repo.commit({ familyId, change, meta: systemMeta(ids.next()) });
      } catch (error) {
        if (!(error instanceof ConcurrentUpdateError)) throw error;
      }
    }
  };

  /**
   * The projection of the members gets the same event and may still not have it. Planning without it would leave out who
   * just came, and nothing would ask again: it waits a little, and then the queue delivers the event again.
   */
  const projected = async (familyId: string, { name, data, at }: FamilyChange): Promise<void> => {
    for (const ms of [...WAITS, undefined]) {
      const known = await directory.get(familyId);
      // Without members there is nobody to remind: a new family has no items, and one that was deleted stays that way.
      if (!known) return;
      const applied = name === 'FamilyDeleted' ? undefined : applyFamilyEvent(known, name, data, at);
      if (applied === 'unchanged' || isDeepStrictEqual(applied, known)) return;
      if (ms !== undefined) await wait(ms);
    }
    throw new ProjectionBehindError();
  };

  return {
    plan,
    /** Somebody came, left or now has an account: who is reminded may be another person in any item. */
    familyChanged: async (familyId: string, change: FamilyChange): Promise<void> => {
      await projected(familyId, change);
      const [tasks, events, waiting] = await Promise.all([repo.activeTasks(familyId), repo.events(familyId, clock.now().toISOString().slice(0, 10), FAR), plans.waiting(familyId)]);
      const items = [
        ...new Set([...waiting, ...tasks.filter((t) => t.type === 'chore' && t.time !== null).map((t) => planIdOf('task', t.id)), ...events.map((e) => planIdOf('event', e.id))]),
      ];
      for (let i = 0; i < items.length; i += PARALLEL) await Promise.all(items.slice(i, i + PARALLEL).map((planId) => plan({ familyId, planId })));
    },
    /** Puts in the queue every item whose reminder went off, for the next one to be asked for. */
    sweep: async (): Promise<number> => {
      const due = await plans.due(clock.now());
      await requests.request(due);
      return due.length;
    },
  };
};

export type Reminders = ReturnType<typeof createReminders>;
