// A task found by its name or description (SearchTasks): each one shows once, with its next date (RN-TAR-QUADRO-008).
export type Assignment =
  | { readonly kind: 'members' | 'rotation'; readonly memberIds: ReadonlyArray<string> }
  | { readonly kind: 'open' };

export interface FoundTask {
  readonly seriesId: string;
  readonly occurrenceKey: string | null;
  readonly type: 'routine' | 'chore';
  readonly title: string;
  readonly icon: string | null;
  readonly assignment: Assignment;
  readonly nextDate: string | null;
}

/** The search starts at 2 characters and goes up to 100 (contract SearchTasks.v1). */
export const SEARCH_MIN = 2;
export const SEARCH_MAX = 100;
