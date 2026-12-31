import type { CalendarEvent, FamilyDirectory, TaskMark, TaskSeries } from '../src/index.ts';

export const FAMILY = 'FAM1';
const at = '2026-01-01T00:00:00.000Z';
export const DIRECTORY: FamilyDirectory = {
  familyId: FAMILY,
  members: ['ana', 'bia', 'caio'].map((memberId) => ({ memberId, kind: 'adult', role: 'member', userId: `U-${memberId}`, status: 'active', updatedAt: at })),
};

export const series = (patch: Partial<TaskSeries>): TaskSeries => ({
  kind: 'TASK',
  id: 'S1',
  familyId: FAMILY,
  version: 1,
  type: 'chore',
  title: 'Tarefa',
  icon: null,
  description: null,
  assignment: { kind: 'members', memberIds: ['ana'] },
  date: '2026-12-01',
  time: null,
  dayParts: [],
  recurrence: null,
  endsBefore: null,
  follows: null,
  chain: null,
  reminder: false,
  stars: 0,
  durationMinutes: null,
  finished: false,
  deleted: false,
  memberEnds: {},
  exceptions: {},
  createdBy: 'ana',
  createdAt: at,
  updatedBy: 'ana',
  updatedAt: at,
  ...patch,
});

export const mark = (id: string, patch: Partial<TaskMark>): TaskMark => ({
  kind: 'MARK',
  id,
  familyId: FAMILY,
  version: 1,
  seriesId: id.split('~')[0] as string,
  completion: null,
  skip: null,
  claimedBy: null,
  previousLink: null,
  updatedBy: 'ana',
  updatedAt: at,
  ...patch,
});

export const doneOn = (date: string, countsFor = 'ana') => ({ completion: { countsFor, markedBy: countsFor, completedAt: `${date}T12:00:00Z`, date } });

export const calendarEvent = (patch: Partial<CalendarEvent>): CalendarEvent => ({
  kind: 'CALEVENT',
  id: 'E1',
  familyId: FAMILY,
  version: 1,
  title: 'Evento',
  when: { allDay: true, startDate: '2026-12-01', endDate: '2026-12-01' },
  memberIds: [],
  location: null,
  notes: null,
  recurrence: null,
  reminders: [],
  timeZone: null,
  exceptions: {},
  deleted: false,
  createdBy: 'ana',
  createdAt: at,
  updatedBy: 'ana',
  updatedAt: at,
  ...patch,
});
