// The Home of a dependent with an account (RF-IDF-MEMBRO-005, approved prototype identidade-e-familia/InicioDependente):
// own targets, the family menu of today, own goals and workouts. Each card loads, fails and is empty on its own
// (IDF-P-36), and nothing of another member shows here.
import { Badge, Button, FirstLoad, listItemClass, ListItem, ListItemContent, SkeletonList } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useId, type ReactNode } from 'react';
import { Link } from 'react-router';
import { todayMenu } from '../../../domain/panel.ts';
import { nextOwnWorkout, type OwnPlan, type OwnTargets } from '../../../domain/own-home.ts';
import { dayMonth, MEAL_LABEL, whole, workoutWhen } from './format.ts';
import type { HomeData, HomeLaunched } from './home-state.ts';
import { t } from './texts.ts';

const Card = ({ title, badge, children }: { readonly title: string; readonly badge?: ReactNode; readonly children: ReactNode }) => {
  const id = useId();
  return (
    <section className="mfp-card" aria-labelledby={id}>
      <h2 className="mfp-card__title mfp-card__title--display" id={id}>
        {title}
      </h2>
      {badge}
      {children}
    </section>
  );
};

const Note = ({ children }: { readonly children: ReactNode }) => <p className="mfp-text-body-sm mfp-text-secondary ini-own-note">{children}</p>;
const Loading = () => <FirstLoad loading skeleton={<SkeletonList className="ini-own-list" label={t.home.loading} rows={2} leading={false} chip={false} />} />;
const Action = ({ to, children }: { readonly to: string; readonly children: ReactNode }) => (
  <Link className="mfp-button mfp-button--outline mfp-button--sm" to={to}>
    {children}
  </Link>
);
const CardError = ({ text, onRetry }: { readonly text: string; readonly onRetry: () => void }) => (
  <div role="alert">
    <Note>{text}</Note>
    <Button variant="text" size="sm" onClick={onRetry}>
      {t.common.retry}
    </Button>
  </div>
);

function Targets({ data, names }: { readonly data: OwnTargets; readonly names: ReadonlyMap<string, string> }) {
  if (!data.targets) {
    return (
      <>
        <Note>{t.targets.emptyTitle}</Note>
        <div className="ini-own-actions">
          <Action to={routes.diary.targets()}>{t.home.ownTargetsSet}</Action>
        </div>
      </>
    );
  }
  const { kcal, carbsG, proteinG, fatG } = data.targets;
  const grams = (g: number | null) => (g === null ? '—' : `${whole(g)} g`);
  const last = data.history?.[0];
  const author = last && names.get(last.changedBy);
  return (
    <>
      <dl className="ini-macros">
        {(
          [
            ['kcal', kcal == null ? '—' : whole(kcal)],
            [t.nutrition.carbs, grams(carbsG)],
            [t.nutrition.protein, grams(proteinG)],
            [t.nutrition.fat, grams(fatG)],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="ini-macro">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {last && author ? <p className="mfp-text-caption mfp-text-secondary ini-own-last">{t.targets.lastChange(dayMonth(last.changedAt), author)}</p> : null}
      <div className="ini-own-actions">
        <Action to={routes.diary.targets()}>{t.home.ownTargetsAdjust}</Action>
      </div>
    </>
  );
}

const Row = ({ to, title, meta }: { readonly to: string; readonly title: string; readonly meta: string }) => (
  <li>
    <Link className={listItemClass(true)} to={to}>
      <ListItemContent title={title} meta={meta} chevron />
    </Link>
  </li>
);

const planMeta = (plan: OwnPlan, now: Date): string => {
  const next = nextOwnWorkout(plan, now);
  return next ? t.workouts.nextWorkout('name' in next ? next.name : workoutWhen(next.inDays, now)) : t.home.ownCanAdjust;
};

/** The cards of the modules launched in this environment (DEC-330). */
export function DependentHome({ data, launched, now }: { readonly data: HomeData; readonly launched: HomeLaunched; readonly now: Date }) {
  const { members, menus, ownTargets, ownGoals, ownPlan } = data.queries;
  const names = new Map((members.data ?? []).map((m) => [m.memberId, m.displayName]));
  const menu = menus.data && todayMenu(menus.data, now);
  const goals = ownGoals.data ?? [];
  const plan = ownPlan.data?.active;
  const failed = [ownGoals, ownPlan].filter((q) => q.isLoadingError);
  const loading = (launched.goals && ownGoals.isPending) || (launched.workouts && ownPlan.isPending);
  const noGoal = ownGoals.data?.length === 0;
  const noPlan = ownPlan.data !== undefined && !plan;
  return (
    <div className="ini-own-grid">
      {launched.diary ? (
        <Card title={t.home.ownTargets}>
          {ownTargets.isLoadingError ? (
            <CardError text={t.home.ownTargetsLoadError} onRetry={() => void ownTargets.refetch()} />
          ) : ownTargets.data ? (
            <Targets data={ownTargets.data} names={names} />
          ) : (
            <Loading />
          )}
        </Card>
      ) : null}
      {launched.menu ? (
        <Card title={t.home.widgetMenuToday} badge={menu?.draft ? <Badge tone="warning">{t.menu.statusDraft}</Badge> : null}>
          {menus.isLoadingError ? (
            <CardError text={t.home.menuTodayLoadError} onRetry={() => void menus.refetch()} />
          ) : menu === undefined ? (
            <Loading />
          ) : menu === null ? (
            <Note>{t.home.menuEmpty}</Note>
          ) : menu.meals.length ? (
            <ul className="mfp-list mfp-list--divided ini-own-list">
              {menu.meals.map((m) => (
                <li key={m.meal}>
                  <ListItem compact title={MEAL_LABEL[m.meal]()} meta={m.recipeName} />
                </li>
              ))}
            </ul>
          ) : menu.next ? (
            <Note>{t.home.menuNext(menu.next.tomorrow ? `${MEAL_LABEL[menu.next.meal.meal]()} · ${t.nutrition.tomorrow}` : MEAL_LABEL[menu.next.meal.meal](), menu.next.meal.recipeName)}</Note>
          ) : null}
        </Card>
      ) : null}
      {launched.goals || launched.workouts ? (
        <Card title={t.home.ownGoals}>
          {loading ? (
            <Loading />
          ) : (
            <>
              {goals.length || plan ? (
                <ul className="mfp-list mfp-list--divided ini-own-list">
                  {goals.map((g) => (
                    <Row key={g.goalId} to={routes.goals.root()} title={t.home.ownGoal(g.title)} meta={t.home.ownCanAdjust} />
                  ))}
                  {plan ? <Row to={routes.workouts.root()} title={t.home.ownPlan(plan.name)} meta={planMeta(ownPlan.data!, now)} /> : null}
                </ul>
              ) : null}
              {failed.length ? (
                <CardError text={ownGoals.isLoadingError ? t.home.goalsLoadError : t.home.workoutsLoadError} onRetry={() => failed.forEach((q) => void q.refetch())} />
              ) : null}
              {noGoal ? <Note>{t.home.goalsEmpty}</Note> : null}
              {noPlan ? <Note>{t.home.workoutNoPlan}</Note> : null}
              {noGoal || noPlan ? (
                <div className="ini-own-actions">
                  {noGoal ? <Action to={routes.goals.create()}>{t.home.goalsCreate}</Action> : null}
                  {noPlan ? <Action to={routes.workouts.root()}>{t.home.workoutCreatePlan}</Action> : null}
                </div>
              ) : null}
            </>
          )}
        </Card>
      ) : null}
    </div>
  );
}
