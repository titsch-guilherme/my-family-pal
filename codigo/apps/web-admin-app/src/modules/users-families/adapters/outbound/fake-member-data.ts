// Fake adapter (local dev and audit captures): the data of the approved prototypes. The screen hides what was not revealed.
import type { Health, MemberData, Nutrition } from '../../domain/member-data.ts';

const FAMILY = { recipes: 14, foods: 9 };

const MARINA: { readonly nutrition: Nutrition; readonly health: Health } = {
  nutrition: {
    family: { menu: { status: 'approved', plannedDays: 6, days: 7, previousWeeks: 2 }, ...FAMILY },
    health: { targets: { kcal: 1800, proteinG: 110 }, restrictions: { diet: null, restrictions: [], excludedAllergens: [] }, today: { entries: 3, kcal: 1240 } },
  },
  health: {
    plan: { name: 'Força A/B', model: 'weekly', workouts: 3 },
    workouts: 2,
    recentSessions: { days: 30, count: 9, lastDate: '2026-12-12' },
    goals: [{ title: 'Correr 10 km até março', measureId: null, performanceName: 'Corrida', targetValue: 10, unit: 'km' }],
    lastMeasure: { measureId: 'body-weight', performanceName: null, value: 64.2, unit: 'kg', date: '2026-12-10' },
    assessments: { count: 1, lastDate: '2026-12-10' },
  },
};

const LIA: typeof MARINA = {
  nutrition: {
    family: MARINA.nutrition.family,
    health: { targets: { kcal: 1600, proteinG: null }, restrictions: { diet: null, restrictions: ['lactose-intolerance'], excludedAllergens: ['milk'] }, today: { entries: 2, kcal: 620 } },
  },
  health: { plan: { name: 'Natação', model: 'weekly', workouts: 2 }, workouts: 1, recentSessions: { days: 30, count: 8, lastDate: '2026-12-11' }, goals: [], lastMeasure: null, assessments: { count: 0, lastDate: null } },
};

const of = (memberId: string) => (memberId === 'mbr_lia' ? LIA : MARINA);

export const createFakeMemberData = (): MemberData => ({
  nutrition: async ({ memberId }) => of(memberId).nutrition,
  health: async ({ memberId }) => of(memberId).health,
});
