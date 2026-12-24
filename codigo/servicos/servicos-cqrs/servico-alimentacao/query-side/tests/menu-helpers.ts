import type { MemoryReadModel } from '../src/adapters/outbound/memory/memory-read-model.ts';
import type { MenuRecord } from '../src/application/menu-queries.ts';
import { FAMILY, MEMBERS } from './helpers.ts';

export const WEEK = '2026-12-07';

const dish = (recipeId: string, name: string, kcal: number, proteinG: number) => ({ recipeId, name, perServing: { kcal, proteinG, carbsG: 50, fatG: 15 } });

/** Menu of 7 to 13 December as the command side stores it: Wednesday filled, coverage of the two adults. */
export const exampleMenu = (over: Partial<MenuRecord> = {}): MenuRecord & Record<string, unknown> => ({
  familyId: FAMILY,
  menuId: 'MENU-1',
  weekStart: WEEK,
  status: 'draft',
  includeLateSnack: false,
  meals: [
    { date: '2026-12-09', meal: 'breakfast', recipe: dish('R-OMELETE', 'Omelete de legumes', 205, 13.5), servings: [{ memberId: MEMBERS.guilherme, servings: 2, manual: false }, { memberId: MEMBERS.lia, servings: 1, manual: false }] },
    { date: '2026-12-09', meal: 'lunch', recipe: dish('R-CURRY', 'Frango ao curry com arroz integral', 620.04, 43), servings: [{ memberId: MEMBERS.guilherme, servings: 1.5, manual: true }, { memberId: MEMBERS.marina, servings: 1, manual: false }] },
  ],
  coverage: [
    { memberId: MEMBERS.marina, date: '2026-12-09', percent: { kcal: 92, protein: 98, carbs: 97, fat: 96 } },
    { memberId: MEMBERS.guilherme, date: '2026-12-09', percent: { kcal: 101 } },
  ],
  warnings: ['repeated-recipes', `coverage:${MEMBERS.marina}:2026-12-10:protein:70`],
  approvedAt: null,
  version: 1,
  ...over,
});

export const seedMenu = (views: MemoryReadModel, menu: MenuRecord = exampleMenu(), version = 1) =>
  views.putRecordIfNewer({ familyId: FAMILY, kind: 'menu', id: menu.weekStart, version, data: menu });
