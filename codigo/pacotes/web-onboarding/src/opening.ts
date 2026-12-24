// Whether the tour opens in this opening of the app (RN-ONB-MODULOS-002, ADR-0091 item 6). Pure, like `tour.ts`.

/** `waiting`: not decided yet; `open`: on the screen; `done`: nothing more in this opening, whatever happens. */
export type Opening = 'waiting' | 'open' | 'done';

export interface OpeningSituation {
  /** Signed in and at the Home; a link that leads elsewhere keeps the tour waiting. */
  readonly atHome: boolean;
  /** Nothing else is asking the person for an answer over the app. */
  readonly free: boolean;
  /** `null` while it is not known. */
  readonly workoutInProgress: boolean | null;
  readonly hasPages: () => boolean;
}

export function nextOpening(current: Opening, situation: OpeningSituation): Opening {
  if (current !== 'waiting' || !situation.atHome || !situation.free || situation.workoutInProgress === null) return current;
  return !situation.workoutInProgress && situation.hasPages() ? 'open' : 'done';
}
