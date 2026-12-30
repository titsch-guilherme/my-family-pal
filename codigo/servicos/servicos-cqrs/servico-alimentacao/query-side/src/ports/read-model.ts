import type { BaseRecipeView } from '../domain/base-recipe-view.ts';
import type { BaseFoodView, FamilyFoodView } from '../domain/food-view.ts';
import type { MemberHealth } from '../domain/member-health.ts';
import type { FamilyDirectory } from '../domain/members.ts';
import type { Reveal } from '../domain/reveal.ts';

/**
 * Read model (table `-read`): family foods, projected from the write table. Every read REQUIRES the family id
 * (ADR-0020). Writes are done only by the projector and only move forward (`IfNewer`).
 */
export interface FoodReadModel {
  getFamilyFood(familyId: string, foodId: string): Promise<FamilyFoodView | undefined>;
  listFamilyFoods(familyId: string): Promise<FamilyFoodView[]>;
  putFamilyFoodIfNewer(view: FamilyFoodView): Promise<'applied' | 'skipped'>;
  /** Removes the food and leaves a tombstone: a late copy never comes back, and who waits for the removal knows it (ADR-0078). */
  deleteFamilyFood(familyId: string, foodId: string): Promise<void>;
}

/** A page of the base catalog search: active items only, by relevance when there is text and by name when browsing (RN-ALI-ALIMENTO-007, ADR-0075). */
export interface BaseSearch {
  /** Normalized text (`normalize`); empty browses the whole catalog (DEC-071). */
  readonly needle: string;
  readonly category?: string | undefined;
  /** Base items the family already copied: they show as the family's copy instead. */
  readonly exclude: ReadonlySet<string>;
  readonly offset: number;
  readonly limit: number;
  /** pt-BR searches the pt-BR names first, with the en-US ones as synonyms; en-US (or absent) only the en-US names. */
  readonly locale?: 'pt-BR' | 'en-US' | undefined;
}

/**
 * Base catalog (ADR-0046, ADR-0074): operator-kept reference data, the service's own versioned copy. Read only. The
 * catalog has thousands of items, so it is never read whole: the search pages through an index and the barcode is a
 * direct read.
 */
export interface BaseCatalogSource {
  search(q: BaseSearch): Promise<{ items: BaseFoodView[]; total: number }>;
  get(foodId: string): Promise<BaseFoodView | undefined>;
  /** The items found, by id. */
  getMany(foodIds: ReadonlyArray<string>): Promise<ReadonlyMap<string, BaseFoodView>>;
  byBarcode(barcode: string): Promise<BaseFoodView | undefined>;
}

/** The recipes of the app (base recipe catalog, RN-ALI-RECEITA-011), a few dozen, so they are read whole. */
export interface BaseRecipeSource {
  /** Active and inactive ones. */
  list(): Promise<ReadonlyArray<BaseRecipeView>>;
}

/** Kinds of the command side's records mirrored as they are (a member's data). */
export type MirroredKind = 'entry' | 'targets' | 'targetsversion' | 'restrictions' | 'favorite' | 'recipe' | 'menu' | 'guide' | 'foodmeals' | 'dailyfoods' | 'menuwarnings' | 'shopping';

/**
 * Version of the tombstone of an id that never comes back (a food, a recipe or a diary entry removed): above any
 * version, so no late copy passes it.
 */
export const REMOVED_FOR_GOOD = Number.MAX_SAFE_INTEGER;

/** How far the projection got with one document: its version, `removed` when it left a tombstone, `undefined` when not seen yet. */
export type DocProgress = { readonly version: number } | 'removed' | undefined;

/** The progress of the projection by document (ADR-0078). */
export interface ProgressSource {
  progressOf(familyId: string, kind: 'food' | MirroredKind, id: string): Promise<DocProgress>;
}

/** A record of the write table: what the command side stores, with its optimistic version. */
export interface MirroredRecord<T = unknown> {
  readonly familyId: string;
  readonly kind: MirroredKind;
  readonly id: string;
  readonly version: number;
  readonly data: T;
}

/**
 * Copies of the command side's records (the diary of each member, targets, restrictions, favorites), written only
 * when newer; a removal leaves a tombstone with the removed version, so a late copy of that version never comes back.
 */
export interface RecordMirror {
  getRecord<T>(familyId: string, kind: MirroredKind, id: string): Promise<T | undefined>;
  /** Live records of a kind whose id starts with `idPrefix`, in id order. */
  listRecords<T>(familyId: string, kind: MirroredKind, idPrefix: string): Promise<T[]>;
  /** Live records and tombstones (the projector compares them with the write table). */
  listStored(familyId: string, kind: MirroredKind, idPrefix: string): Promise<Array<{ id: string; version: number; deleted: boolean }>>;
  putRecordIfNewer(record: MirroredRecord): Promise<'applied' | 'skipped'>;
  removeRecord(familyId: string, kind: MirroredKind, id: string, version: number): Promise<void>;
}

export class DirectoryConflictError extends Error {
  constructor() {
    super('The family directory changed meanwhile.');
    this.name = 'DirectoryConflictError';
  }
}

export class FamilyDeletedError extends Error {
  constructor() {
    super('The family was deleted.');
    this.name = 'FamilyDeletedError';
  }
}

/** The family directory the projector keeps from the identity events (DEC-070 item 5), with an optimistic version. */
export interface DirectoryStore {
  getDirectory(familyId: string): Promise<{ directory: FamilyDirectory; version: number } | undefined>;
  /** Throws DirectoryConflictError when the stored version is not `expectedVersion` (undefined: must not exist). FamilyDeletedError: the family is gone. */
  putDirectory(directory: FamilyDirectory, expectedVersion: number | undefined): Promise<void>;
  /** For good: a late event of the family never brings its members back. */
  deleteDirectory(familyId: string): Promise<void>;
}

/** The minimal copy of each member's health data (DEC-744), with an optimistic version like the directory. */
export interface HealthStore {
  getHealth(familyId: string, memberId: string): Promise<{ health: MemberHealth; version: number } | undefined>;
  /** Throws DirectoryConflictError when the stored version is not `expectedVersion` (undefined: must not exist). FamilyDeletedError: the family is gone. */
  putHealth(health: MemberHealth, expectedVersion: number | undefined): Promise<void>;
  deleteHealth(familyId: string, memberId: string): Promise<void>;
}

/** The operators' reveals still open, copied from the identity events (RN-BKO-VISAO-005). */
export interface RevealCopies {
  /** Never shortens one already stored: events may arrive twice or out of order. */
  putReveal(reveal: Reveal): Promise<void>;
  /** May answer one that is over: who reads it compares the deadline. */
  getReveal(familyId: string, memberId: string, operatorId: string): Promise<Reveal | undefined>;
}

/** Current state an event points to, read from the service's own write table (the events stay thin, RNF-PRIV-004). */
export interface WriteModelSource {
  getFamilyFood(familyId: string, foodId: string): Promise<FamilyFoodView | undefined>;
  /** Records of a kind whose id starts with `idPrefix` (a member's day, a member's history). */
  listRecords(familyId: string, kind: MirroredKind, idPrefix: string): Promise<MirroredRecord[]>;
}

/** Everything the query side keeps in its `-read` table. */
export type ReadModel = FoodReadModel & RecordMirror & ProgressSource & DirectoryStore & HealthStore & RevealCopies;
