/** Read projection of an item (`-read` table, ADR-0020). Derived from events; never written by commands. */
export interface ItemView {
  readonly itemId: string;
  readonly familyId: string;
  readonly name: string;
  readonly quantity: number;
  readonly createdAt: string;
  /** Aggregate version already reflected: basis of the projector's idempotency/order and of `asOfVersion`. */
  readonly version: number;
  readonly lastEventId: string;
}

export interface ItemPage {
  readonly items: ReadonlyArray<ItemView>;
  readonly nextToken?: string;
}
