/** The branded products of Open Food Facts, apart from the items the operators manage. */
export interface BrandedProducts {
  /** Which of these ids there are. */
  existing(foodIds: ReadonlyArray<string>): Promise<ReadonlySet<string>>;
}
