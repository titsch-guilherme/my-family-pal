import type { MemoryReadModel } from '../src/adapters/outbound/memory/memory-read-model.ts';
import type { DiaryEntryRecord, Targets } from '../src/domain/diary-view.ts';
import type { MirroredKind } from '../src/ports/read-model.ts';
import { FAMILY, MEMBERS } from './helpers.ts';

export const TODAY = '2026-12-08';
let seq = 0;

/** A diary entry as the command side stores it (values already frozen). */
export const entry = (over: Partial<DiaryEntryRecord> = {}): DiaryEntryRecord => ({
  entryId: `E${String(++seq).padStart(5, '0')}`,
  familyId: FAMILY,
  memberId: MEMBERS.marina,
  date: TODAY,
  meal: 'breakfast',
  kind: 'food',
  sourceId: 'alimento-arroz-branco-cozido',
  name: 'Arroz branco cozido',
  quantity: 1,
  measureId: 'medida-escumadeira',
  measureName: 'escumadeira',
  baseAmount: 90,
  baseUnit: 'g',
  values: { kcal: 115.2, proteinG: 2.3, carbsG: 25.2, fatG: 0.2 },
  nutrients: {},
  allergens: [],
  notForDiets: [],
  recordedBy: MEMBERS.marina,
  recordedAt: `${over.date ?? TODAY}T08:00:00.000Z`,
  ...over,
});

const put = (views: MemoryReadModel, kind: MirroredKind, id: string, data: unknown, version = 1) =>
  views.putRecordIfNewer({ familyId: FAMILY, kind, id, version, data });

export const seedEntries = async (views: MemoryReadModel, ...entries: DiaryEntryRecord[]) => {
  for (const e of entries) await put(views, 'entry', `${e.memberId}#${e.date}#${e.entryId}`, e);
};

export const grams = (proteinG: number | null, carbsG: number | null, fatG: number | null): Targets => ({ kcal: null, proteinG, carbsG, fatG, mode: 'grams', percent: null, origin: 'manual' });
export const kcalTarget = (kcal: number): Targets => ({
  kcal,
  carbsG: Math.round((kcal * 0.5) / 4),
  proteinG: Math.round((kcal * 0.2) / 4),
  fatG: Math.round((kcal * 0.3) / 9),
  mode: 'percent',
  percent: { carbs: 50, protein: 20, fat: 30 },
  origin: 'manual',
});

export const seedTargets = (views: MemoryReadModel, memberId: string, targets: Targets | null, version = 1) =>
  put(views, 'targets', memberId, { familyId: FAMILY, memberId, targets, changedBy: MEMBERS.guilherme, changedAt: '2026-12-07T10:00:00.000Z', version }, version);

export const seedVersion = (views: MemoryReadModel, memberId: string, targets: Targets | null, changedAt: string, changedBy: string = MEMBERS.guilherme) =>
  put(views, 'targetsversion', `${memberId}#${changedAt}#V`, { familyId: FAMILY, memberId, targets, changedBy, changedAt });

export const seedRestrictions = (views: MemoryReadModel, memberId: string, restrictions: string[], excludedAllergens: string[], diet: string | null = null) =>
  put(views, 'restrictions', memberId, { familyId: FAMILY, memberId, diet, restrictions, excludedAllergens, changedBy: MEMBERS.guilherme, changedAt: '2026-12-07T10:00:00.000Z', version: 1 });

export const seedFavorite = (views: MemoryReadModel, memberId: string, itemId: string, favorite = true, at = '2026-12-07T10:00:00.000Z') =>
  put(views, 'favorite', `family#food#${itemId}`, { scope: 'family', memberId, itemKind: 'food', itemId, favorite, at });

/** A favorite as each member had it before DEC-1563. */
export const seedMemberFavorite = (views: MemoryReadModel, memberId: string, itemId: string, favorite = true, at = '2026-12-07T10:00:00.000Z') =>
  put(views, 'favorite', `${memberId}#food#${itemId}`, { memberId, itemKind: 'food', itemId, favorite, at });
