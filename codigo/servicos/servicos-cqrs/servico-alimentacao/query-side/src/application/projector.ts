import type { CloudEvent } from '@mfp/contracts';
import { DirectoryConflictError, type MirroredKind, type ReadModel, type WriteModelSource } from '../ports/read-model.ts';
import { SERVICE_SLUG } from '../service-info.ts';
import { applyFamilyEvent } from './directory-projection.ts';

export type ProjectionOutcome = 'applied' | 'skipped' | 'ignored';

const NUTRITION = `mfp.${SERVICE_SLUG}.`;
const FAMILY = 'mfp.family.';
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
      return memberId ? [['targets', memberId], ['targetsversion', `${memberId}#`]] : [];
    case 'DietaryRestrictionsSet':
      return memberId ? [['restrictions', memberId]] : [];
    case 'FavoriteItemSet':
      return memberId ? [['favorite', `${memberId}#`]] : [];
    case 'RecipeCreated':
    case 'RecipeUpdated':
    case 'RecipeDeleted': {
      const recipeId = str(data, 'recipeId');
      return recipeId ? [['recipe', recipeId]] : [];
    }
    case 'WeeklyMenuGenerated':
    case 'WeeklyMenuUpdated':
    case 'WeeklyMenuApproved': {
      // One menu per family and week, id `<weekStart>` (RN-ALI-CARDAPIO-001).
      const weekStart = str(data, 'weekStart');
      return weekStart ? [['menu', weekStart]] : [];
    }
    default:
      return [];
  }
};

/**
 * Projector (SQS -> `-read`). The events are thin (ids only, RNF-PRIV-004), so it mirrors the CURRENT state of what
 * the event points to, which makes redelivery and out-of-order delivery safe:
 * - foods: present in the write table -> upsert if newer; absent -> delete;
 * - a member's data (diary day, targets, restrictions, favorites), the recipes and the weekly menus: the whole group is re-read; each record is copied
 *   if newer and a record gone from the write table leaves a tombstone with its last version;
 * - identity events (`mfp.family.*`): the family directory used to authorize (DEC-070 item 5).
 * Unknown types are acknowledged without error (no DLQ for irrelevant events).
 */
export const createProjector = (source: WriteModelSource, views: ReadModel) => {
  const projectFood = async (event: CloudEvent): Promise<ProjectionOutcome> => {
    const foodId = (event.data as { foodId?: unknown } | null)?.foodId;
    if (typeof foodId !== 'string') throw new Error(`Event ${event.id} has no foodId.`);
    const current = await source.getFamilyFood(event.familyid, foodId);
    if (!current) {
      await views.deleteFamilyFood(event.familyid, foodId);
      return 'applied';
    }
    return views.putFamilyFoodIfNewer(current);
  };

  const resync = async (familyId: string, kind: MirroredKind, idPrefix: string): Promise<boolean> => {
    const [current, stored] = await Promise.all([source.listRecords(familyId, kind, idPrefix), views.listStored(familyId, kind, idPrefix)]);
    let changed = false;
    for (const record of current) changed = (await views.putRecordIfNewer(record)) === 'applied' || changed;
    for (const copy of stored) {
      if (copy.deleted || current.some((r) => r.id === copy.id)) continue;
      await views.removeRecord(familyId, kind, copy.id, copy.version);
      changed = true;
    }
    return changed;
  };

  const projectFamily = async (event: CloudEvent): Promise<ProjectionOutcome> => {
    const name = nameOf(event.type);
    if (name === 'FamilyDeleted') {
      await views.deleteDirectory(event.familyid);
      return 'applied';
    }
    for (let attempt = 1; ; attempt += 1) {
      const stored = await views.getDirectory(event.familyid);
      const next = applyFamilyEvent(stored?.directory ?? { familyId: event.familyid, members: [] }, name, (event.data ?? {}) as Data, event.time ?? new Date(0).toISOString());
      if (next === 'unchanged') return 'ignored';
      try {
        await views.putDirectory(next, stored?.version);
        return 'applied';
      } catch (error) {
        if (!(error instanceof DirectoryConflictError) || attempt >= MAX_ATTEMPTS) throw error;
      }
    }
  };

  return async (event: CloudEvent): Promise<ProjectionOutcome> => {
    if (event.type.startsWith(FAMILY)) return projectFamily(event);
    if (!event.type.startsWith(NUTRITION)) return 'ignored';
    const name = nameOf(event.type);
    if (FOOD_EVENTS.has(name)) return projectFood(event);
    const groups = touched(name, (event.data ?? {}) as Data);
    if (groups.length === 0) return 'ignored';
    let changed = false;
    for (const [kind, prefix] of groups) changed = (await resync(event.familyid, kind, prefix)) || changed;
    return changed ? 'applied' : 'skipped';
  };
};

export type Projector = ReturnType<typeof createProjector>;
