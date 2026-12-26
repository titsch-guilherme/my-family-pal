// Domain events of the nutrition service. Thin: only references, never nutritional values, food names, targets
// or restrictions (health data, RNF-PRIV-004; contracts in codigo/contratos/nutrition/events). The projector
// reads the current state of the record the event points to (`kind` + `aggregateId`) from the write table.

/** Kind of a write-model record; also the `subject` prefix of the CloudEvent and the sort-key prefix. */
/**
 * `food` is an aggregate; `guard` is a uniqueness marker written in the same transaction as the record it protects
 * (`barcode:<code>`, `base:<baseFoodId>`), so two concurrent commands cannot both pass a list-then-put check.
 */
export type RecordKind =
  | 'food'
  /** Meals the family marked on a food, its own or of the base catalog, id `<foodId>` (RN-ALI-ALIMENTO-021). */
  | 'foodmeals'
  | 'guard'
  /** Diary entry, id `<memberId>#<date>#<entryId>` (a member's day is a prefix). */
  | 'entry'
  /** Pointer `entryId` -> member and day, for the commands that only carry the entry id. */
  | 'entryref'
  /** Current macro target of a member, id `<memberId>`. */
  | 'targets'
  /** One version of the target history, id `<memberId>#<changedAt>#<eventId>`. */
  | 'targetsversion'
  /** Foods a member eats every day outside the menu, id `<memberId>` (RN-ALI-MACRO-017). */
  | 'dailyfoods'
  /** Diet and allergies of a member, id `<memberId>`. */
  | 'restrictions'
  /** Favorite of the family, id `family#<itemKind>#<itemId>` (before DEC-1563, `<memberId>#<itemKind>#<itemId>`). */
  | 'favorite'
  | 'recipe'
  | 'menu'
  /** A setup guide a member dismissed, id `<memberId>#<guide>` (RN-ALI-CARDAPIO-014: `menu`). */
  | 'guide'
  /** Warnings of a week's menu a member dismissed, id `<memberId>#<weekStart>` (RN-ALI-CARDAPIO-015). */
  | 'menuwarnings'
  /** The family's shopping list, one record, id `list` (RN-ALI-COMPRAS-001). */
  | 'shopping';

/** `familyId` of an event of the base catalog, which belongs to no family (the envelope requires the attribute). */
export const NO_FAMILY = 'none';

export interface DomainEvent {
  /** Contract name, e.g. `FoodCreated` (`mfp.nutrition.FoodCreated.v1`). */
  readonly type: string;
  readonly major: 1;
  readonly eventId: string;
  /** `basefood` and `catalogbatch`: an item and a batch of the base catalog, which are not a family's records. */
  readonly kind: RecordKind | 'basefood' | 'catalogbatch';
  readonly aggregateId: string;
  /** `NO_FAMILY` for the base catalog. */
  readonly familyId: string;
  readonly occurredAt: string;
  readonly data: Readonly<Record<string, unknown>>;
}

export const event = (
  type: string,
  input: {
    readonly eventId: string;
    readonly kind: DomainEvent['kind'];
    readonly aggregateId: string;
    readonly familyId: string;
    readonly now: Date;
    readonly data: Readonly<Record<string, unknown>>;
  },
): DomainEvent => ({
  type,
  major: 1,
  eventId: input.eventId,
  kind: input.kind,
  aggregateId: input.aggregateId,
  familyId: input.familyId,
  occurredAt: input.now.toISOString(),
  data: input.data,
});
