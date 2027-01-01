import { isDeepStrictEqual } from 'node:util';
import type { CloudEvent } from '@mfp/contracts';
import { hasLeft } from '@mfp/service-kit/family-members';
import { DirectoryConflictError, FamilyDeletedError, REMOVED_FOR_GOOD, type MirroredKind, type ReadModel, type WriteModelSource } from '../ports/read-model.ts';
import { SERVICE_SLUG } from '../service-info.ts';
import { applyFamilyEvent } from './directory-projection.ts';
import { revealOf } from '../domain/reveal.ts';
import { applyHealthEvent, emptyHealth } from '../domain/member-health.ts';

export type ProjectionOutcome = 'applied' | 'skipped' | 'ignored';

const NUTRITION = `mfp.${SERVICE_SLUG}.`;
const FAMILY = 'mfp.family.';
const HEALTH = 'mfp.health.';
const FOOD_EVENTS = new Set(['FoodCreated', 'FoodUpdated', 'FoodDeleted']);
const MAX_ATTEMPTS = 3;

type Data = Readonly<Record<string, unknown>>;

const nameOf = (type: string): string => type.replace(/^mfp\.[a-z-]+\./, '').replace(/\.v\d+$/, '');
const str = (data: Data, key: string): string | undefined => (typeof data[key] === 'string' ? (data[key] as string) : undefined);

/** Groups of records an event touched: each is re-read from the write table in full (kind + id prefix). */
const touched = (name: string, data: Data): Array<readonly [MirroredKind, string]> => {
  const memberId = str(data, 'memberId');
  switch (name) {
    case 'DiaryEntriesLogged':
    case 'DiaryEntryUpdated':
    case 'DiaryEntryDeleted': {
      const date = str(data, 'date');
      return memberId && date ? [['entry', `${memberId}#${date}#`]] : [];
    }
    case 'MacroTargetsSet':
    case 'MacroTargetsDeleted':
      // The history first: `versions` answers only the target, so once it is here its history is too (DEC-317). The drafts
      // got the coverage of the new target in the same transaction (RN-ALI-MACRO-009).
      return memberId ? [['targetsversion', `${memberId}#`], ['menu', ''], ['targets', memberId]] : [];
    case 'DietaryRestrictionsSet':
      return memberId ? [['restrictions', memberId]] : [];
    case 'DailyFoodSet':
      return memberId ? [['dailyfoods', memberId]] : [];
    case 'FavoriteItemSet':
      // The family's (DEC-1563), and the member's own from before it, for an event still on its way.
      return memberId ? [['favorite', 'family#'], ['favorite', `${memberId}#`]] : [];
    case 'MenuSetupGuideDismissed':
      return memberId ? [['guide', `${memberId}#`]] : [];
    case 'MenuWarningsDismissed': {
      const weekStart = str(data, 'weekStart');
      return memberId && weekStart ? [['menuwarnings', `${memberId}#${weekStart}`]] : [];
    }
    case 'FoodMenuMealsSet': {
      const foodId = str(data, 'foodId');
      return foodId ? [['foodmeals', foodId]] : [];
    }
    case 'RecipeCreated':
    case 'RecipeUpdated':
    case 'RecipeDeleted': {
      const recipeId = str(data, 'recipeId');
      return recipeId ? [['recipe', recipeId]] : [];
    }
    case 'WeeklyMenuGenerated':
    case 'WeeklyMenuUpdated':
    case 'WeeklyMenuApproved':
    case 'WeeklyMenuDiscarded': {
      // One menu per family and week, id `<weekStart>` (RN-ALI-CARDAPIO-001).
      const weekStart = str(data, 'weekStart');
      // The shopping list changes with an approved menu, in the same transaction (RN-ALI-COMPRAS-007).
      return weekStart ? [['menu', weekStart], ...(name === 'WeeklyMenuGenerated' ? [] : [['shopping', 'list'] as const])] : [];
    }
    case 'ShoppingListUpdated':
      return [['shopping', 'list']];
    default:
      return [];
  }
};

/** The document a removal event names. Its id is never reused, so the tombstone can be left even with no copy to remove. */
const removed = (name: string, data: Data): readonly [MirroredKind, string] | undefined => {
  if (name === 'RecipeDeleted') {
    const recipeId = str(data, 'recipeId');
    return recipeId ? ['recipe', recipeId] : undefined;
  }
  if (name === 'DiaryEntryDeleted') {
    const [memberId, date, entryId] = [str(data, 'memberId'), str(data, 'date'), str(data, 'entryId')];
    return memberId && date && entryId ? ['entry', `${memberId}#${date}#${entryId}`] : undefined;
  }
  return undefined;
};

/**
 * Projector (SQS -> `-read`). The events are thin (ids only, RNF-PRIV-004), so it mirrors the CURRENT state of what
 * the event points to, which makes redelivery and out-of-order delivery safe:
 * - foods: present in the write table -> upsert if newer; absent -> tombstone;
 * - a member's data (diary day, targets, restrictions, favorites), the recipes, the weekly menus and the shopping list: the whole group is re-read; each record is copied
 *   if newer and a record gone from the write table leaves a tombstone with its last version. The one a removal event
 *   names leaves it even when no copy ever got here, or who waits for the removal would wait in vain (ADR-0078);
 * - identity events (`mfp.family.*`): the family directory used to authorize (DEC-070 item 5);
 * - of the same events, the reveals of the operators, so the management queries know what to show (RN-BKO-VISAO-005);
 * - health events (`mfp.health.*`): the minimal copy of a member's profile, body weights and weight goals that the
 *   suggested target reads (DEC-744). A member who leaves takes their copy along.
 * Unknown types are acknowledged without error (no DLQ for irrelevant events).
 */
export const createProjector = (source: WriteModelSource, views: ReadModel) => {
  const projectFood = async (event: CloudEvent): Promise<ProjectionOutcome> => {
    const foodId = (event.data as { foodId?: unknown } | null)?.foodId;
    if (typeof foodId !== 'string') throw new Error(`Event ${event.id} has no foodId.`);
    const current = await source.getFamilyFood(event.familyid, foodId);
    if (!current) {
      await views.deleteFamilyFood(event.familyid, foodId);
      // The meals marked on the food go with it, in the same transaction (RF-ALI-ALIMENTO-019).
      await views.removeRecord(event.familyid, 'foodmeals', foodId, REMOVED_FOR_GOOD);
      return 'applied';
    }
    return views.putFamilyFoodIfNewer(current);
  };

  const resync = async (familyId: string, kind: MirroredKind, idPrefix: string): Promise<boolean> => {
    // The copies first: one made by another delivery between the two reads would look like a record that is gone, and the
    // tombstone would refuse it for good.
    const stored = await views.listStored(familyId, kind, idPrefix);
    const current = await source.listRecords(familyId, kind, idPrefix);
    let changed = false;
    for (const record of current) changed = (await views.putRecordIfNewer(record)) === 'applied' || changed;
    for (const copy of stored) {
      if (copy.deleted || current.some((r) => r.id === copy.id)) continue;
      await views.removeRecord(familyId, kind, copy.id, copy.version);
      changed = true;
    }
    return changed;
  };

  const projectHealth = async (event: CloudEvent): Promise<ProjectionOutcome> => {
    const data = (event.data ?? {}) as Data;
    const memberId = str(data, 'memberId');
    if (!memberId) return 'ignored';
    // A member who left takes their copy along: a late health event does not bring it back. One who is still to join keeps it.
    const directory = await views.getDirectory(event.familyid);
    if (directory?.directory.members.some((m) => m.memberId === memberId && hasLeft(m))) return 'ignored';
    for (let attempt = 1; ; attempt += 1) {
      const stored = await views.getHealth(event.familyid, memberId);
      const next = applyHealthEvent(stored?.health ?? emptyHealth(event.familyid, memberId), nameOf(event.type), data, event.time ?? new Date(0).toISOString());
      if (next === 'unchanged') return 'ignored';
      try {
        await views.putHealth(next, stored?.version);
        return 'applied';
      } catch (error) {
        if (error instanceof FamilyDeletedError) return 'skipped';
        if (!(error instanceof DirectoryConflictError) || attempt >= MAX_ATTEMPTS) throw error;
      }
    }
  };

  const projectFamily = async (event: CloudEvent): Promise<ProjectionOutcome> => {
    const name = nameOf(event.type);
    if (name === 'SensitiveDataRevealed') {
      const reveal = revealOf(event.familyid, (event.data ?? {}) as Data);
      if (!reveal) return 'ignored';
      await views.putReveal(reveal);
      return 'applied';
    }
    if (name === 'FamilyDeleted') {
      const stored = await views.getDirectory(event.familyid);
      const forget = async () => {
        for (const m of stored?.directory.members ?? []) await views.deleteHealth(event.familyid, m.memberId);
      };
      await forget();
      await views.deleteDirectory(event.familyid);
      // Again: a health event may have written a copy just before the family was marked as deleted.
      await forget();
      return 'applied';
    }
    const data = (event.data ?? {}) as Data;
    // The events of an account belong to no family; the ones that matter here say which one it is in.
    const familyId = str(data, 'familyId') ?? event.familyid;
    const leaving = str(data, 'memberId');
    if ((name === 'MemberRemoved' || name === 'MemberLeft') && leaving) await views.deleteHealth(event.familyid, leaving);
    for (let attempt = 1; ; attempt += 1) {
      const stored = await views.getDirectory(familyId);
      const next = applyFamilyEvent(stored?.directory ?? { familyId, members: [] }, name, data, event.time ?? new Date(0).toISOString());
      if (next === 'unchanged') return 'ignored';
      const isKnown = isDeepStrictEqual(next, stored?.directory);
      try {
        if (!isKnown) await views.putDirectory(next, stored?.version);
        return isKnown ? 'skipped' : 'applied';
      } catch (error) {
        if (error instanceof FamilyDeletedError) return 'skipped';
        if (!(error instanceof DirectoryConflictError) || attempt >= MAX_ATTEMPTS) throw error;
      }
    }
  };

  return async (event: CloudEvent): Promise<ProjectionOutcome> => {
    if (event.type.startsWith(FAMILY)) return projectFamily(event);
    if (event.type.startsWith(HEALTH)) return projectHealth(event);
    if (!event.type.startsWith(NUTRITION)) return 'ignored';
    const name = nameOf(event.type);
    if (FOOD_EVENTS.has(name)) return projectFood(event);
    const groups = touched(name, (event.data ?? {}) as Data);
    if (groups.length === 0) return 'ignored';
    let changed = false;
    for (const [kind, prefix] of groups) changed = (await resync(event.familyid, kind, prefix)) || changed;
    const gone = removed(name, (event.data ?? {}) as Data);
    if (gone) {
      const stored = await views.progressOf(event.familyid, ...gone);
      // Always above any version: a copy read before the removal and written after it must not bring the document back.
      await views.removeRecord(event.familyid, ...gone, REMOVED_FOR_GOOD);
      changed = changed || stored === undefined;
    }
    return changed ? 'applied' : 'skipped';
  };
};

export type Projector = ReturnType<typeof createProjector>;
