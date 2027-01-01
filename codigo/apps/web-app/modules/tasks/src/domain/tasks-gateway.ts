import type { BoardContext, BoardDay, Occurrence } from './board.ts';
import type { HabitProgress } from './habit.ts';
import type { FoundTask } from './search.ts';
import type { RewardContent, Rewards, Stars } from './stars.ts';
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

/** Moving stars twice is a loss: whoever tries again after an answer that did not arrive sends the same key. */
interface Once {
  readonly attempt: string;
}

export type RewardRefusal = 'tooManyRewards' | 'costChanged' | 'membersChanged' | 'notEnoughStars' | 'alreadyAsked' | 'alreadyAnswered';

/** Why the service refused a change to a task; the adapters translate their own errors to it. */
export type TaskRefusal = 'gone' | 'changed' | 'dateOutsideCycle' | 'tooMany' | 'tooManyChanges' | 'marked' | 'templateExists' | 'boxFull' | RewardRefusal;
export class TaskRefusedError extends Error {
  readonly reason: TaskRefusal;
  /** With `notEnoughStars`: what the member can use now, which a read may still not have. */
  readonly balance: number | undefined;
  constructor(reason: TaskRefusal, cause?: unknown, balance?: number) {
    super(reason, { cause });
    this.name = 'TaskRefusedError';
    this.reason = reason;
    this.balance = balance;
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
  getHabit(input: InFamily & { readonly seriesId: string; readonly memberId: string; readonly month: string; readonly today: string }, call?: Call): Promise<HabitProgress>;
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
  /** The balances the person may see and, with `memberId`, a page of the history of that member. */
  getStars(input: InFamily & { readonly memberId?: string; readonly nextToken?: string }, call?: Call): Promise<Stars>;
  adjustStars(input: InFamily & Once & { readonly memberId: string; readonly amount: number; readonly reason: string }): Promise<void>;
  /** By cost, with the requests that wait and, for whoever asked, the ones declined not long ago. */
  listRewards(input: InFamily, call?: Call): Promise<Rewards>;
  saveReward(input: InFamily & { readonly reward: RewardContent; readonly existing?: { readonly rewardId: string; readonly expectedVersion: number } }): Promise<void>;
  deleteReward(input: InFamily & { readonly rewardId: string }): Promise<void>;
  /** Redeems it or, when a dependent does it, asks for it. `expectedCost`: the one on screen. */
  redeemReward(input: InFamily & Once & { readonly rewardId: string; readonly memberId: string; readonly expectedCost: number }): Promise<{ readonly balance: number }>;
  decideRequest(input: InFamily & { readonly requestId: string; readonly decision: 'accept' | 'decline' }): Promise<void>;
  /** `completedBy`: who it counts for. On an open chore already done, it changes who did it. */
  complete(input: MarkInput & { readonly completedBy?: string }): Promise<void>;
  reopen(input: OccurrenceInput): Promise<void>;
  skip(input: OccurrenceInput): Promise<void>;
  unskip(input: OccurrenceInput): Promise<void>;
  /** Takes an open chore only this time, or gives it back. The answer says whose it is: somebody may have taken it before. */
  claim(input: OccurrenceInput & { readonly release: boolean }): Promise<Occurrence>;
}
