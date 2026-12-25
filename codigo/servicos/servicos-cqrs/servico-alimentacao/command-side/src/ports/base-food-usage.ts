/** Where the items of the base catalog are used, in every family. */
export interface BaseFoodUsage {
  /** Families with a recipe or a composite food made directly with one of the items. */
  familiesUsing(foodIds: ReadonlySet<string>): Promise<ReadonlySet<string>>;
}
