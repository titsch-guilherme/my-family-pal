/** An item with reminders of a family (`planIdOf`). */
export interface PlanRef {
  readonly familyId: string;
  readonly planId: string;
}

/** Plans of reminders of every family, apart from the ones of a command. */
export interface ReminderPlans {
  /** Plans with a reminder that already went off, whose next one has to be asked for. */
  due(now: Date): Promise<PlanRef[]>;
  /** Items of a family with something waiting. */
  waiting(familyId: string): Promise<string[]>;
}

/** Asks for plans to be made again now. */
export interface PlanRequests {
  request(refs: ReadonlyArray<PlanRef>): Promise<void>;
}
