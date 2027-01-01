import { describe, expect, it } from 'vitest';
import { withoutMember } from '../src/application/member-erasure.ts';
import type { WeeklyMenu } from '../src/domain/menu.ts';

const PK = 'FAMILY#F1';
const item = (SK: string, data: object = {}) => ({ PK, SK, version: 1, data });
const serving = (memberId: string) => ({ memberId, servings: 1, manual: false });
const macros = { kcal: 100, protein: 1, carbs: 1, fat: 1 };

const menu = {
  familyId: 'F1',
  menuId: 'C1',
  weekStart: '2026-12-28',
  status: 'approved',
  includeLateSnack: false,
  meals: [
    { date: '2026-12-28', meal: 'lunch', recipe: { name: 'Arroz' }, servings: [serving('M1'), serving('M2')] },
    { date: '2026-12-28', meal: 'dinner', recipe: { name: 'Sopa' }, servings: [serving('M1')], items: [{ itemId: 'I1', servings: [{ memberId: 'M1', quantity: 2 }, { memberId: 'M2', quantity: 1 }] }] },
  ],
  coverage: [{ memberId: 'M1', date: '2026-12-28', percent: { kcal: 50 } }, { memberId: 'M2', date: '2026-12-28', percent: { kcal: 90 } }],
  dailyTotals: { M1: macros, M2: macros },
  warnings: ['coverage:M1:2026-12-28:kcal:50', 'targets-changed:M1', 'targets-changed:M2', 'repeated-recipes'],
  approvedTargets: { M1: macros, M2: macros },
  approvedDailyFoods: { M1: [] },
  approvedAt: '2026-12-27T10:00:00.000Z',
  approvedBy: 'M1',
  changes: [],
  createdBy: 'M1',
  createdAt: '2026-12-27T10:00:00.000Z',
  updatedAt: '2026-12-27T10:00:00.000Z',
  version: 7,
} as unknown as WeeklyMenu;
const stored = { PK, SK: 'MENU#2026-12-28', version: 7, data: menu };

describe('[RNF-PRIV-006] what is left of the family without a member (RN-IDF-FAMILIA-008, RN-IDF-AUTH-010)', () => {
  it.each(['ENTRY#M1#2026-12-28#E1', 'TARGETS#M1', 'TARGETSVERSION#M1#2026-12-28T10:00:00.000Z#E2', 'DAILYFOODS#M1', 'RESTRICTIONS#M1', 'GUIDE#M1#menu', 'MENUWARNINGS#M1#2026-12-28', 'HEALTH#M1', 'REVEAL#M1#O1'])('%s goes, and the one of somebody else stays', (SK) => {
    expect(withoutMember(item(SK), 'M1')).toBeUndefined();
    const other = item(SK.replace('#M1', '#M2'));
    expect(withoutMember(other, 'M1')).toBe(other);
  });

  it('the pointer to a diary entry of theirs goes', () => {
    expect(withoutMember(item('ENTRYREF#E1', { memberId: 'M1', date: '2026-12-28' }), 'M1')).toBeUndefined();
  });

  it.each([item('RECIPE#R1', { createdBy: 'M1' }), item('FOOD#A1', { createdBy: 'M1' }), item('FAVORITE#family#recipe#R1'), item('FAVORITE#M1#recipe#R1'), item('SHOPPING#list'), item('DIRECTORY')])('what is of the family stays (PQ-215): $SK', (shared) => {
    expect(withoutMember(shared, 'M1')).toBe(shared);
  });

  it('a menu stays without their portions, targets, daily foods and warnings, in a new version', () => {
    const left = withoutMember(stored, 'M1') as unknown as typeof stored;
    expect(left.version).toBe(8);
    expect(left.data).toEqual({
      ...menu,
      meals: [
        { ...menu.meals[0], servings: [serving('M2')] },
        { ...menu.meals[1], servings: [], items: [{ itemId: 'I1', servings: [{ memberId: 'M2', quantity: 1 }] }] },
      ],
      coverage: [menu.coverage[1]],
      dailyTotals: { M2: macros },
      warnings: ['targets-changed:M2', 'repeated-recipes'],
      approvedTargets: { M2: macros },
      approvedDailyFoods: {},
      version: 8,
    });
    expect(withoutMember(left, 'M1')).toBe(left);
  });

  it('a menu they are not in, one the family discarded and a deleted copy are not written again', () => {
    expect(withoutMember(stored, 'M3')).toBe(stored);
    const discarded = item('MENU#2026-12-21', { familyId: 'F1', menuId: 'C0', discarded: true });
    expect(withoutMember(discarded, 'M1')).toBe(discarded);
    const tombstone = { PK, SK: 'MENU#2026-12-14', version: 2, deleted: true };
    expect(withoutMember(tombstone, 'M1')).toBe(tombstone);
  });
});
