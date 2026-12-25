import { Button } from '@mfp/ui';
import type { ReactNode } from 'react';
import type { CountAndLast, FamilyNutrition, Health, Measured, NutritionHealth } from '../../../domain/member-data.ts';
import type { Reason } from '../../../domain/reason.ts';
import { ALLERGENS, DIETS, MEASURES, RESTRICTION_ALLERGENS, RESTRICTIONS, type Names } from '../../../domain/reference-names.generated.ts';
import type { RevealTarget } from '../../../domain/reveal.ts';
import { calendarDate } from './dates.ts';
import { t } from './texts.ts';
import { useMemberData } from './use-member-data.ts';

const language = () => (document.documentElement.lang === 'en-US' ? 'en-US' : 'pt-BR');
const number = (value: number): string => value.toLocaleString(language(), { maximumFractionDigits: 1 });
/** An id newer than this version of the dashboard still shows. */
const nameIn = (names: Names, id: string): string => names[id]?.[language()] ?? id;

type Row = readonly [label: string, value: string];
/** Label of each row, and its value once there is one to show. */
type RowOf<T> = readonly [label: () => string, value: (data: T) => string];

const menuValue = ({ status, plannedDays, days }: FamilyNutrition['menu']): string =>
  status ? `${t.opsFamily.weeklyMenuDays(String(plannedDays), String(days))} · ${status === 'approved' ? t.opsFamily.menuApproved : t.opsFamily.menuDraft}` : t.opsFamily.menuNone;

const familyRows = ({ menu, recipes, foods }: FamilyNutrition): readonly Row[] => [
  [t.opsFamily.weeklyMenu, menuValue(menu)],
  [t.opsFamily.previousMenus, number(menu.previousWeeks)],
  [t.opsFamily.recipes, recipes === 1 ? t.opsFamily.recipesOne : t.opsFamily.recipesCount(number(recipes))],
  [t.opsFamily.familyFoods, number(foods)],
];

const restrictionNames = ({ diet, restrictions, excludedAllergens }: NutritionHealth['restrictions']): string => {
  const implied = new Set(restrictions.flatMap((id) => RESTRICTION_ALLERGENS[id] ?? []));
  const names = [
    ...(diet ? [nameIn(DIETS, diet)] : []),
    ...restrictions.map((id) => nameIn(RESTRICTIONS, id)),
    ...excludedAllergens.filter((id) => !implied.has(id)).map((id) => nameIn(ALLERGENS, id)),
  ];
  return names.join(', ') || t.opsFamily.restrictionsNone;
};
const target = (value: number | null | undefined, unit: string): string => (value === null || value === undefined ? t.opsFamily.targetNone : `${number(value)} ${unit}`);

const NUTRITION_HEALTH: readonly RowOf<NutritionHealth>[] = [
  [() => t.opsFamily.energyTarget, ({ targets }) => target(targets?.kcal, 'kcal')],
  [() => t.opsFamily.proteinTarget, ({ targets }) => target(targets?.proteinG, 'g')],
  [() => t.opsFamily.restrictions, ({ restrictions }) => restrictionNames(restrictions)],
  [() => t.opsFamily.todayDiary, ({ today }) => (today.entries === 1 ? t.opsFamily.todayDiaryOne(number(today.kcal)) : t.opsFamily.todayDiaryValue(number(today.entries), number(today.kcal)))],
];

const measured = ({ measureId, performanceName, unit }: Measured, value: number): string => {
  const name = measureId ? nameIn(MEASURES, measureId) : performanceName;
  const amount = `${number(value)} ${unit === 'percent' ? '%' : unit}`;
  return name ? t.opsFamily.measureOf(name, amount) : amount;
};
const countAndLast = ({ count, lastDate }: CountAndLast): string => (lastDate ? t.opsFamily.countAndLast(number(count), calendarDate(lastDate)) : number(count));
const planValue = (plan: Health['plan']): string =>
  plan ? (plan.model === 'weekly' ? t.opsFamily.planWeekly : t.opsFamily.planCycle)(plan.name, number(plan.workouts)) : t.opsFamily.planNone;

const HEALTH: readonly RowOf<Health>[] = [
  [() => t.opsFamily.workoutPlan, ({ plan }) => planValue(plan)],
  [() => t.opsFamily.workouts, ({ workouts }) => number(workouts)],
  [() => t.opsFamily.recentSessions('30'), ({ recentSessions }) => countAndLast(recentSessions)],
  [() => t.opsFamily.goal, ({ goals }) => goals.map((g) => g.title ?? measured(g, g.targetValue)).join('; ') || t.opsFamily.goalNone],
  [() => t.opsFamily.lastMeasure, ({ lastMeasure }) => (lastMeasure ? t.opsFamily.measureOn(measured(lastMeasure, lastMeasure.value), calendarDate(lastMeasure.date)) : '—')],
  [() => t.opsFamily.assessments, ({ assessments }) => countAndLast(assessments)],
];

const Hidden = () => (
  <span className="admin-hidden">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M3 3l18 18M10.6 6.1A9.7 9.7 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-3.2 3.7M6.6 6.6C4.3 8.1 3 12 3 12s4 6 9 6c1.6 0 3-.4 4.3-1.1" />
    </svg>
    {t.opsFamily.hidden}
  </span>
);

const line = (module: string, label: string, value: ReactNode) => (
  <tr key={label}>
    <td>{module}</td>
    <td>{label}</td>
    <td>{value}</td>
  </tr>
);
/** Without `data` the operator sees that the data exist, not what they are. */
const sensitive = <T,>(module: string, rows: readonly RowOf<T>[], data: T | undefined) => rows.map(([label, value]) => line(module, label(), data ? value(data) : <Hidden />));

/** RF-BKO-VISAO-004. Read only: a change goes through the management API. */
export function MemberDataTable({ target: owner, reason, until }: { readonly target: RevealTarget; readonly reason: Reason; readonly until: Date | null }) {
  const { family, nutrition, health } = useMemberData(owner, reason, until);
  const asked = until ? [family, nutrition, health] : [family];
  const failed = asked.filter((query) => query.isError);
  const waiting = until !== null && (nutrition.isPending || health.isPending);
  return (
    <>
      <div className="mfp-data-table__wrap">
        <table className="mfp-data-table mfp-data-table--compact" aria-busy={asked.some((query) => query.isPending)}>
          <thead>
            <tr>
              <th scope="col">{t.opsFamily.module}</th>
              <th scope="col">{t.opsFamily.data}</th>
              <th scope="col">{t.opsFamily.value}</th>
            </tr>
          </thead>
          <tbody>
            {family.data ? familyRows(family.data).map(([label, value]) => line(t.opsFamily.moduleNutrition, label, value)) : null}
            {sensitive(t.opsFamily.moduleNutrition, NUTRITION_HEALTH, until ? nutrition.data : undefined)}
            {sensitive(t.opsFamily.moduleHealth, HEALTH, until ? health.data : undefined)}
          </tbody>
        </table>
      </div>
      {waiting ? (
        <p role="status" className="mfp-text-body-sm mfp-text-secondary">
          {t.opsFamily.revealing}
        </p>
      ) : null}
      {failed.length > 0 ? (
        <div role="alert" className="admin-row">
          <span>{t.ops.loadError}</span>
          <Button variant="text" busy={failed.some((query) => query.isFetching)} onClick={() => failed.forEach((query) => void query.refetch())}>
            {t.ops.retry}
          </Button>
        </div>
      ) : null}
    </>
  );
}
