import type { EventWhen } from '@mfp/servico-tarefas-e-calendario-shared';

/** One occurrence as the calendar outside has it. */
export interface SourceEvent {
  /** Always the same for the same occurrence in the same calendar. */
  readonly key: string;
  readonly title: string | null;
  readonly when: EventWhen;
  readonly location: string | null;
  readonly notes: string | null;
  readonly recurring: boolean;
}

export type Cursor = Readonly<Record<string, string>>;

export type SourceAnswer =
  /** Nothing changed since the cursor. */
  | { readonly kind: 'same'; readonly cursor: Cursor }
  | { readonly kind: 'all'; readonly events: ReadonlyArray<SourceEvent>; readonly cursor: Cursor }
  | { readonly kind: 'changes'; readonly changed: ReadonlyArray<SourceEvent>; readonly removed: ReadonlyArray<string>; readonly cursor: Cursor };

export interface SourceRequest {
  /** The link, or the token of the account. */
  readonly secret: string;
  /** Id of the calendar in the provider; `null` in a link. */
  readonly providerId: string | null;
  /** Where the last reading stopped; empty reads everything. */
  readonly cursor: Cursor;
  readonly from: string;
  readonly to: string;
}

/** Reads a calendar from outside the app, and only reads (ADR-0088). */
export interface CalendarSource {
  /** @throws SourceError */
  read(request: SourceRequest): Promise<SourceAnswer>;
  /** Gives the access back to the provider. */
  revoke(secret: string): Promise<void>;
}

/** A link of a published calendar, before it is saved. */
export interface CalendarLinks {
  /** @throws SourceError when the link cannot be used. */
  check(url: string): Promise<void>;
}

export type SourceProblem =
  /** Not HTTPS, not public or with a user in the address: it was not opened. */
  | 'not-allowed'
  | 'not-a-calendar'
  | 'too-large'
  | 'unreachable'
  /** The provider no longer accepts the token. */
  | 'access-removed';

/** The message never has the address nor the token. */
export class SourceError extends Error {
  readonly problem: SourceProblem;
  constructor(problem: SourceProblem) {
    super(`The calendar could not be read: ${problem}.`);
    this.name = 'SourceError';
    this.problem = problem;
  }
}

/** Asks for calendars to be read now. */
export interface SyncRequests {
  request(familyId: string, calendarIds: ReadonlyArray<string>, reason: 'asked' | 'due'): Promise<void>;
}
