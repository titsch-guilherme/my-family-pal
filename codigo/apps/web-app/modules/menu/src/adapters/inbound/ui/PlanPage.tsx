// "Montar passo a passo" (prototype Cardapio, states montarInicio, montarResumo and montarSubstituir): the week and the
// meals to plan, a step for each day (PlanDay) and the summary that creates the draft. RF-ALI-CARDAPIO-016.

import { ActionDock, Banner, BannerIcon, Button, Checkbox, Dialog, EmptyState, IconButton, Screen, StepProgress, useSnackbar } from '@mfp/ui';
import { pickedFoods, routes } from '@mfp/web-navigation';
import { useQueries } from '@tanstack/react-query';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useMenuGateway, useNow } from '../../../di/menu-dependencies.tsx';
import { addDays, isPastWeek, isTargetMet, MEALS, type Coverage, type Meal, type MenuContext } from '../../../domain/menu.ts';
import { choiceAt, choicesToSend, choose, FIRST_MEALS, isDayReady, isPlanned, missingCount, nextDay, planDays, withCatalog, withoutLost, type PlanDraft } from '../../../domain/plan.ts';
import { planStore } from '../../outbound/browser-plan-store.ts';
import { commandErrorText } from './error-text.ts';
import { dayInText, dayLong, listText, mealName, plateName, restrictionsOfAll, tableRestrictionsText, weekRange, weekRangeShort, weekTitle } from './format.ts';
import { GeneratingPanel } from './generating.tsx';
import { BackIcon, NextIcon, WARNING_PATH } from './icons.tsx';
import { Loading, MenuBar } from './MenuBar.tsx';
import { MemberShare } from './menu-view.tsx';
import { PlanDay } from './PlanDay.tsx';
import { t } from './texts.ts';
import { errorCode, menuKeys, useDishes, useMenuAction, useMenuContext, usePlanPreviews, useRestrictions, useWeeklyMenu, useWeekParams } from './use-menu.ts';

const SUMMARY = 'summary';

export function PlanPage() {
  const context = useMenuContext();
  const { today, weekStart, params } = useWeekParams();
  const title = t.menu.plan.title;
  if (context.isPending) {
    return (
      <Screen centered gap={4} topBar={<MenuBar title={title} overline={weekRange(weekStart)} back={routes.menu.week(weekStart)} />}>
        <Loading shape="day" />
      </Screen>
    );
  }
  if (context.isError || !context.data) {
    return (
      <Screen centered gap={4} topBar={<MenuBar title={title} overline={weekRange(weekStart)} back={routes.menu.week(weekStart)} />}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void context.refetch()}>{t.common.retry}</Button>} />
      </Screen>
    );
  }
  // C13: planning is up to the adults, and a week that is over is only for consulting.
  if (!context.data.canEdit || isPastWeek(weekStart, today)) return <Navigate to={routes.menu.week(weekStart)} replace />;
  return <Plan key={weekStart} context={context.data} weekStart={weekStart} today={today} step={params.get('step')} />;
}

function Plan({ context, weekStart, today, step }: { readonly context: MenuContext; readonly weekStart: string; readonly today: string; readonly step: string | null }) {
  const navigate = useNavigate();
  const gateway = useMenuGateway();
  const snackbar = useSnackbar();
  const now = useNow();
  const days = planDays(weekStart, today);
  const [plan, setPlan] = useState<PlanDraft | null>(() => planStore.readAlive(context.familyId, context.memberId, weekStart, today));
  const [resumed] = useState(plan !== null);
  const dishes = useDishes(context);
  const menu = useWeeklyMenu(context, weekStart);
  const completing = useMenuAction();
  const creating = useMenuAction();
  const [waiting, setWaiting] = useState<'running' | 'ready' | null>(null);
  const [replacing, setReplacing] = useState(false);

  const save = (next: PlanDraft) => {
    const kept = { ...next, savedAt: now().toISOString() };
    planStore.write(context.familyId, context.memberId, kept);
    setPlan(kept);
  };
  // C12: only on coming back. During the plan the service says which dish is gone (`unavailable`).
  const checked = useRef(!resumed);
  const { state } = useLocation();
  useEffect(() => {
    // What was just picked in the search goes in first (PlanDay).
    if (pickedFoods(state) || checked.current || !dishes.data || dishes.isFetching || !plan) return;
    checked.current = true;
    const valid = withCatalog(plan, dishes.data);
    if (valid !== plan) save(valid);
  });

  const to = (next?: string) => void navigate(routes.menu.plan(weekStart, next));
  const bar = (back: string) => <MenuBar title={t.menu.plan.title} overline={weekRange(weekStart)} back={back} />;
  const index = step === SUMMARY ? days.length : days.indexOf(step ?? '');

  if (!plan || index < 0) {
    return (
      <PlanStart
        context={context}
        weekStart={weekStart}
        today={today}
        plan={plan}
        topBar={bar(routes.menu.week(weekStart))}
        onBegin={(meals) => {
          const next = { weekStart, choices: [], savedAt: '', ...plan, meals };
          save(next);
          to(nextDay(next, days) ?? SUMMARY);
        }}
      />
    );
  }

  /** C07: keeps every choice, and brings the ones that are missing. */
  const complete = async () => {
    setWaiting('running');
    const input = { date: days[0]!, choices: choicesToSend(plan, days), includeLateSnack: plan.meals.includes('late_snack'), complete: true };
    const done = await completing.run(() => gateway.previewDay(context.familyId, input), { reads: true });
    if (!done.ok) {
      setWaiting(null);
      return;
    }
    const gone = withoutLost(plan, done.value.unavailable);
    save(choose(gone, (done.value.completed ?? []).filter((c) => c.recipeId !== null && plan.meals.includes(c.meal) && days.includes(c.date) && !choiceAt(gone, c.date, c.meal))));
    setWaiting('ready');
  };
  const create = async (replaceExisting: boolean) => {
    const options = { replaceExisting, includeLateSnack: plan.meals.includes('late_snack'), choices: choicesToSend(plan, days) };
    const done = await creating.run(async () => {
      try {
        return await gateway.generateMenu(context.familyId, weekStart, options);
      } catch (e) {
        // A dish that somebody else deleted meanwhile: its meals are to choose again, and the summary says how many.
        const code = errorCode(e) ?? 'network';
        if (code !== 'menu-exists' && code !== 'network') {
          const seen = await gateway.previewDay(context.familyId, { date: days[0]!, choices: options.choices, includeLateSnack: options.includeLateSnack }).catch(() => undefined);
          // The person may have chosen something else while the answer was on its way: that stays.
          const latest = planStore.read(context.familyId, context.memberId, weekStart) ?? plan;
          const kept = withoutLost(latest, seen?.unavailable ?? [], plan);
          if (kept !== latest) save(kept);
        }
        throw e;
      }
    });
    setReplacing(!done.ok && done.code === 'menu-exists');
    if (!done.ok) return;
    planStore.remove(context.familyId, context.memberId, weekStart);
    snackbar({ text: t.menu.plan.created(weekRangeShort(weekStart)) });
    void navigate(routes.menu.week(weekStart), { replace: true });
  };

  const previous = index === 0 ? undefined : days[index - 1];
  const topBar = bar(routes.menu.plan(weekStart, previous));
  if (waiting) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <GeneratingPanel
          ready={waiting === 'ready'}
          onDone={() => {
            setWaiting(null);
            to(SUMMARY);
          }}
        />
      </Screen>
    );
  }

  const label = (day: string, i: number) => (i === index ? t.menu.plan.currentDay(dayLong(day)) : isDayReady(plan, day) ? t.menu.plan.readyDay(dayLong(day)) : dayLong(day));
  const progress = (
    <StepProgress
      label={t.menu.plan.daysOfWeek}
      steps={[
        ...days.map((day, i) => ({ label: label(day, i), status: i === index ? ('current' as const) : isDayReady(plan, day) ? ('done' as const) : ('pending' as const) })),
        { label: t.menu.plan.weekSummary, status: index === days.length ? ('current' as const) : ('pending' as const), summary: true },
      ]}
      caption={index === days.length ? t.menu.plan.weekSummary : t.menu.plan.dayCount(String(index + 1), String(days.length))}
      onSelect={(i) => to(days[i] ?? SUMMARY)}
    />
  );
  const failed = completing.error ? (
    <Banner tone="danger" role="alert" actions={<Button variant="text" onClick={() => void complete()}>{t.common.retry}</Button>}>
      {completing.error === 'network' ? t.menu.plan.offline : commandErrorText(completing.error)}
    </Banner>
  ) : null;

  if (index < days.length) {
    const next = days[index + 1];
    return (
      <PlanDay
        key={days[index]}
        context={context}
        plan={plan}
        days={days}
        date={days[index]!}
        menu={menu.data ?? null}
        dishes={dishes}
        topBar={topBar}
        progress={progress}
        failed={failed}
        next={{ label: next ? t.diary.nextDay : t.menu.plan.toSummary, go: () => to(next ?? SUMMARY) }}
        onChange={save}
        onComplete={() => void complete()}
      />
    );
  }

  const missing = missingCount(plan, days);
  const nothing = !choicesToSend(plan, days).some(isPlanned);
  return (
    <Screen
      centered
      gap={4}
      topBar={topBar}
      dock={
        <ActionDock>
          <div className="mfp-nutri-dock">
            <Button busy={creating.busy} disabled={nothing || menu.isPending} onClick={() => (menu.data ? setReplacing(true) : void create(false))}>
              {t.menu.plan.create}
            </Button>
          </div>
        </ActionDock>
      }
    >
      <div className="mfp-nutri-stack">
        {progress}
        <div>
          <h2 className="mfp-menu-dish">{t.menu.plan.weekTitle}</h2>
          <p className="mfp-nutri-note">{t.menu.plan.weekHint(weekRange(weekStart))}</p>
        </div>
        {failed}
        {creating.error && creating.error !== 'menu-exists' ? (
          <Banner tone="danger" role="alert">
            {commandErrorText(creating.error)}
          </Banner>
        ) : null}
        {missing > 0 ? (
          <Banner tone="warning" icon={<BannerIcon path={WARNING_PATH} circle={false} />} actions={<Button variant="secondary" onClick={() => void complete()}>{t.menu.plan.complete}</Button>}>
            {missing === 1 ? t.menu.plan.missingOne : t.menu.plan.missing(String(missing))}
          </Banner>
        ) : null}
        <WeekSummary context={context} plan={plan} days={days} nameOf={(id) => dishes.data?.find((d) => d.recipeId === id)?.name ?? ''} />
      </div>
      <Dialog
        open={replacing}
        title={t.menu.plan.replaceTitle}
        body={t.menu.plan.replaceBody(weekRangeShort(weekStart))}
        onClose={() => setReplacing(false)}
        actions={
          <>
            <Button variant="text" onClick={() => setReplacing(false)}>
              {t.common.cancel}
            </Button>
            <Button busy={creating.busy} onClick={() => void create(true)}>
              {t.menu.replace}
            </Button>
          </>
        }
      />
    </Screen>
  );
}

function PlanStart(props: { readonly context: MenuContext; readonly weekStart: string; readonly today: string; readonly plan: PlanDraft | null; readonly topBar: ReactNode; readonly onBegin: (meals: Meal[]) => void }) {
  const { context, weekStart, today } = props;
  const gateway = useMenuGateway();
  const [meals, setMeals] = useState<ReadonlyArray<Meal>>(props.plan?.meals ?? FIRST_MEALS);
  const restrictions = useRestrictions(context, context.members.map((m) => m.memberId));
  const targets = useQueries({
    queries: context.members.map((m) => ({ queryKey: menuKeys.targets(context.familyId, m.memberId), queryFn: ({ signal }: { signal: AbortSignal }) => gateway.getTargets(context.familyId, m.memberId, { signal }), staleTime: 60_000 })),
  });
  const withTarget = context.members.filter((_, i) => targets[i]?.data);
  const known = restrictionsOfAll(context.members, restrictions.data) ?? [];
  const restricted = known.some((r) => r.diet || r.excludedAllergens.length > 0);
  const respected = tableRestrictionsText(context.members, known);
  const considered = [...(withTarget.length > 0 ? [t.menu.plan.targetsOf(listText(withTarget.map((m) => m.displayName)))] : []), ...(restricted ? [`${respected.charAt(0).toLocaleUpperCase()}${respected.slice(1)}.`] : [])];
  const before = addDays(weekStart, -7);
  const navigate = useNavigate();
  const go = (week: string) => void navigate(routes.menu.plan(week), { replace: true });
  return (
    <Screen
      centered
      gap={4}
      topBar={props.topBar}
      dock={
        <ActionDock>
          <div className="mfp-nutri-dock">
            <Button disabled={meals.length === 0} onClick={() => props.onBegin(MEALS.filter((m) => meals.includes(m)))}>
              {t.menu.plan.begin}
            </Button>
          </div>
        </ActionDock>
      }
    >
      <div className="mfp-nutri-stack">
        <div className="mfp-nutri-day">
          <IconButton label={t.menu.previousWeek} disabled={isPastWeek(before, today)} onClick={() => go(before)}>
            <BackIcon />
          </IconButton>
          <p className="mfp-nutri-day__label">
            {weekTitle(weekStart, today)}
            <small>{weekRange(weekStart)}</small>
          </p>
          <IconButton label={t.menu.nextWeek} onClick={() => go(addDays(weekStart, 7))}>
            <NextIcon />
          </IconButton>
        </div>
        <p className="mfp-nutri-note">{t.menu.plan.intro}</p>
        <section className="mfp-nutri-panel">
          <fieldset className="mfp-nutri-fieldset">
            <legend>
              <h2>{t.menu.plan.mealsToPlan}</h2>
            </legend>
            {MEALS.map((m) => (
              <Checkbox key={m} label={mealName(m)} checked={meals.includes(m)} onChange={(e) => setMeals(e.target.checked ? [...meals, m] : meals.filter((x) => x !== m))} />
            ))}
          </fieldset>
        </section>
        {considered.length > 0 ? (
          <section className="mfp-nutri-panel">
            <h2>{t.menu.plan.considered}</h2>
            <p className="mfp-nutri-note">{considered.join(' ')}</p>
          </section>
        ) : null}
      </div>
    </Screen>
  );
}

/** A card for each day: its dishes and how much of each target it covers. */
function WeekSummary({ context, plan, days, nameOf }: { readonly context: MenuContext; readonly plan: PlanDraft; readonly days: ReadonlyArray<string>; readonly nameOf: (recipeId: string) => string }) {
  const previews = usePlanPreviews(context, plan, days);
  const chosen = (date: string, meal: Meal) => {
    const choice = choiceAt(plan, date, meal);
    if (!choice) return t.menu.plan.noChoice;
    if (choice.items) return plateName(choice.items.map((i) => i.name ?? nameOf(i.itemId)));
    return choice.recipeId ? nameOf(choice.recipeId) : t.menu.plan.skipped;
  };
  const coverageOf = (i: number, memberId: string): Coverage | undefined => previews[i]?.data?.coverage.find((c) => c.memberId === memberId);
  const failed = previews.find((p) => p.isError);
  const seal = days.some((_, i) => context.members.some((m) => coverageOf(i, m.memberId)));
  return (
    <>
      {failed ? (
        <Banner tone="danger" role="alert" actions={<Button variant="text" onClick={() => previews.forEach((p) => p.isError && void p.refetch())}>{t.common.retry}</Button>}>
          {t.menu.plan.offline}
        </Banner>
      ) : null}
      <div className="mfp-nutri-grid">
        {days.map((date, i) => (
          <Link key={date} className="mfp-card mfp-menu-plan__day" to={routes.menu.plan(plan.weekStart, date)} aria-label={t.menu.plan.changeDay(dayInText(date))}>
            <span className="mfp-menu-plan__day-title">{dayLong(date)}</span>
            {plan.meals.map((meal) => (
              <span key={meal} className="mfp-menu-plan__day-meal">
                {chosen(date, meal)}
              </span>
            ))}
            <span className="mfp-menu-plan__day-cover">
              {context.members.map((m) => {
                const c = coverageOf(i, m.memberId);
                return c ? <MemberShare key={m.memberId} context={context} member={m} percent={c.percent.kcal} met={isTargetMet(c)} /> : null;
              })}
            </span>
          </Link>
        ))}
      </div>
      {seal ? <p className="mfp-nutri-note">{t.menu.plan.legend}</p> : null}
    </>
  );
}
