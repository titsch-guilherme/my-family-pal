import type { BoardContext, BoardDay, Occurrence } from './board.ts';
import type { FoundTask } from './search.ts';
import type { TaskTemplate, TemplateChanges, TemplateContent } from './template.ts';
import type { NewChore, NewRoutine, TaskDeletion, TaskDetail, TaskUpdate } from './task.ts';

export interface Call {
  readonly signal?: AbortSignal;
}

export interface BoardPeriod {
  readonly familyId: string;
  readonly from: string;
  readonly days: number;
  readonly today: string;
}

export interface MarkInput {
  readonly familyId: string;
  readonly occurrenceKey: string;
  /** The day the mark counts on. */
  readonly date: string;
  readonly today: string;
}

export type OccurrenceInput = Omit<MarkInput, 'date'>;

interface InFamily {
  readonly familyId: string;
}

/** Why the service refused a change to a task; the adapters translate their own errors to it. */
export type TaskRefusal = 'gone' | 'changed' | 'dateOutsideCycle' | 'tooMany' | 'templateExists' | 'boxFull';
export class TaskRefusedError extends Error {
  readonly reason: TaskRefusal;
  constructor(reason: TaskRefusal, cause?: unknown) {
    super(reason, { cause });
    this.name = 'TaskRefusedError';
    this.reason = reason;
  }
}

/** Port of the tasks: servico-tarefas-e-calendario over HTTP, or the fake of the local build. */
export interface TasksGateway {
  /** `null` while the person has no family. */
  getContext(call?: Call): Promise<BoardContext | null>;
  getBoard(period: BoardPeriod, call?: Call): Promise<ReadonlyArray<BoardDay>>;
  getTask(input: Omit<OccurrenceInput, 'occurrenceKey'> & { readonly seriesId: string; readonly occurrenceKey?: string }, call?: Call): Promise<TaskDetail>;
  search(input: { readonly familyId: string; readonly text: string; readonly today: string }, call?: Call): Promise<ReadonlyArray<FoundTask>>;
  /** A month of a routine of one member. */
  createRoutine(input: NewRoutine & InFamily): Promise<void>;
  createChore(input: NewChore & InFamily): Promise<void>;
  updateTask(input: TaskUpdate & InFamily): Promise<void>;
  deleteTask(input: TaskDeletion & InFamily): Promise<void>;
  /** The task box, by title. */
  listTemplates(input: InFamily, call?: Call): Promise<ReadonlyArray<TaskTemplate>>;
  /** Refuses a second one of the same type and title, unless it replaces the first or is allowed. */
  saveTemplate(input: InFamily & { readonly template: TemplateContent; readonly replaceTemplateId?: string; readonly allowDuplicate?: boolean }): Promise<void>;
  updateTemplate(input: InFamily & { readonly templateId: string; readonly changes: TemplateChanges; readonly expectedVersion: number }): Promise<void>;
  deleteTemplate(input: InFamily & { readonly templateId: string }): Promise<void>;
  /** `completedBy`: who it counts for. On an open chore already done, it changes who did it. */
  complete(input: MarkInput & { readonly completedBy?: string }): Promise<void>;
  reopen(input: OccurrenceInput): Promise<void>;
  skip(input: OccurrenceInput): Promise<void>;
  unskip(input: OccurrenceInput): Promise<void>;
  /** Takes an open chore only this time, or gives it back. The answer says whose it is: somebody may have taken it before. */
  claim(input: OccurrenceInput & { readonly release: boolean }): Promise<Occurrence>;
}
