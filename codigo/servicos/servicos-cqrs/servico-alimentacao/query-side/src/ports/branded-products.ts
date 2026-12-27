/** The branded products of Open Food Facts, apart from the items the operators manage. */
export interface BrandedProducts {
  /** Which of these ids are on sale: one that left the load does not count. */
  existing(foodIds: ReadonlyArray<string>): Promise<ReadonlySet<string>>;
}
