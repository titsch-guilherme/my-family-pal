// A day of "Montar passo a passo" (prototype Cardapio, states montarDia, montarDiaPronto, montarTodas, montarCopiar and
// montarRepetir): the coverage while it is made, three suggestions for the open meal, "Ver todas", copying from the day
// before and repeating on other days. RF-ALI-CARDAPIO-016, RN-ALI-CARDAPIO-021.

import { ActionDock, Avatar, Badge, Banner, Button, Checkbox, Dialog, ListItem, ProgressBar, Screen, Sheet } from '@mfp/ui';
import type { UseQueryResult } from '@tanstack/react-query';
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { addDays, hasKcalTarget, isTargetMet, type Coverage, type Dish, type Meal, type MenuContext, type PreviewMeal, type WeeklyMenu } from '../../../domain/menu.ts';
import { accept, choiceOf, choose, copySource, copyWholeDay, isDayReady, openMeals, reopen, repeatConflicts, type PlanDraft } from '../../../domain/plan.ts';
import { DishNotice, DishSheet } from './dish-sheet.tsx';
import { commandErrorText } from './error-text.ts';
import { dayInText, dayLong, dishNotice, listText, macrosLine, mealInText, mealName, nameOf, plannedAmount, restrictionsOfAll, weekdayInText } from './format.ts';
import { CheckIcon, CopyIcon, PlusIcon } from './icons.tsx';
import { Loading } from './MenuBar.tsx';
import { MacroLine, toneOf, useMemberUnits } from './menu-view.tsx';
import { t } from './texts.ts';
import { useDayPreview, useRestrictions, useWeeklyMenu } from './use-menu.ts';

export function PlanDay(props: {
  readonly context: MenuContext;
  readonly plan: PlanDraft;
  readonly days: ReadonlyArray<string>;
  readonly date: string;
  /** The menu the week already has: in the current week, the first day copies from its days before. */
  readonly menu: WeeklyMenu | null;
  readonly dishes: UseQueryResult<ReadonlyArray<Dish>>;
  readonly topBar: ReactNode;
  readonly progress: ReactNode;
  readonly failed: ReactNode;
  readonly next: { readonly label: string; readonly go: () => void };
  readonly onChange: (plan: PlanDraft) => void;
  readonly onComplete: () => void;
}) {
  const { context, plan, days, date, dishes, onChange } = props;
  useMemberUnits();
  const [picked, setPicked] = useState<Meal | null>(null);
  const [sheet, setSheet] = useState<'all' | 'copy' | null>(null);
  const [repeating, setRepeating] = useState<Meal | null>(null);
  const restrictions = useRestrictions(context, context.members.map((m) => m.memberId));
  const lastWeek = useWeeklyMenu(date === days[0] ? context : null, addDays(plan.weekStart, -7));

  const waitingFor = openMeals(plan, date);
  const open = picked && waitingFor.includes(picked) ? picked : (waitingFor[0] ?? null);
  const preview = useDayPreview(context, plan, days, { date, ...(open ? { suggestFor: open } : {}) });
  const data = preview.data;
  const suggestions = data && open && data.suggestedFor === open && !preview.isPlaceholderData ? data.suggestions : null;
  // Shown while the day is calculated again: the amounts of before stay until the new ones arrive.
  const planned = (meal: Meal): PreviewMeal | undefined => data?.meals.find((m) => m.meal === meal && m.recipeId === choiceOf(plan, date, meal));

  // C12: a dish that left the catalog in the middle of the plan opens its meal again.
  const lost = preview.isPlaceholderData ? [] : (data?.unavailable ?? []).filter((u) => typeof choiceOf(plan, u.date, u.meal) === 'string');
  const lostKey = lost.map((u) => `${u.date}:${u.meal}`).join();
  useEffect(() => {
    if (lostKey) onChange(reopen(plan, lost));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `lostKey` is the content of `lost`
  }, [lostKey]);

  const dishOf = (id: string) => dishes.data?.find((d) => d.recipeId === id);
  // Without everyone's, the notice says what the dish has and names nobody: the names would leave somebody out.
  const noticeOf = (dish: Dish, meal: Meal) => dishNotice(dish, meal, context.members, restrictionsOfAll(context.members, restrictions.data) ?? []);
  const pick = (meal: Meal, recipeId: string | null) => {
    setSheet(null);
    setPicked(null);
    onChange(choose(recipeId ? accept(plan, dishOf(recipeId)) : plan, [{ date, meal, recipeId }]));
  };
  const swap = (meal: Meal) => {
    setPicked(meal);
    onChange(reopen(plan, [{ date, meal }]));
  };

  const source = dishes.data ? copySource(plan, date, days, [...(lastWeek.data?.meals ?? []), ...(props.menu?.meals ?? [])], (id) => dishOf(id) !== undefined) : null;
  const sourceDay = source ? (source.fromMenu ? dayInText(source.date) : weekdayInText(source.date)) : '';
  const copyDay = () => {
    if (!source) return;
    setSheet(null);
    setPicked(null);
    onChange(source.meals.reduce((p, m) => accept(p, dishOf(m.recipeId)), copyWholeDay(plan, date, source)));
  };

  const slot = (meal: Meal) => {
    const choice = choiceOf(plan, date, meal);
    if (choice) {
      const amounts = planned(meal);
      return (
        <article className="mfp-card mfp-menu-plan__done">
          <div className="mfp-nutri-row">
            <div>
              <p className="mfp-meal-card__time">{mealName(meal)}</p>
              <h3 className="mfp-meal-card__name">{amounts?.recipeName ?? dishOf(choice)?.name}</h3>
            </div>
            <span className="mfp-menu-plan__check">
              <CheckIcon />
            </span>
          </div>
          {amounts ? (
            <ul className="mfp-menu-plan__people">
              {context.members.map((m) => (
                <li key={m.memberId}>
                  <Avatar name={m.displayName} size="sm" tone={toneOf(context, m.memberId)} />
                  <span className="mfp-visually-hidden">{nameOf(m, context.memberId)}: </span>
                  {plannedAmount(amounts, m.memberId)}
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mfp-menu-plan__actions">
            <Button variant="text" size="sm" aria-label={t.menu.plan.swapNamed(mealInText(meal))} onClick={() => swap(meal)}>
              {t.diary.swap}
            </Button>
            {days.length > 1 ? (
              <Button variant="text" size="sm" aria-label={t.menu.plan.repeatNamed(mealInText(meal))} onClick={() => setRepeating(meal)}>
                {t.menu.repeatOtherDays}
              </Button>
            ) : null}
          </div>
        </article>
      );
    }
    if (meal !== open) return <ListItem as="button" title={mealName(meal)} meta={choice === null ? t.menu.plan.skipped : t.menu.plan.toChoose} onClick={() => (choice === null ? swap(meal) : setPicked(meal))} />;
    return (
      <section className="mfp-nutri-panel" aria-label={mealName(meal)}>
        <h3>{mealName(meal)}</h3>
        {source ? (
          <Button variant="outline" size="sm" className="mfp-menu-plan__copy" onClick={() => setSheet('copy')}>
            <CopyIcon />
            {t.menu.plan.copyFrom(sourceDay)}
          </Button>
        ) : null}
        {suggestions ? <p className="mfp-nutri-note">{suggestions.length > 0 ? t.menu.plan.suggestions : t.menu.plan.noSuggestions}</p> : preview.isError ? null : <Loading shape="list" what={t.nav.recipes} />}
        {suggestions && suggestions.length > 0 ? (
          <ul className="mfp-list">
            {suggestions.map((s, i) => (
              <li key={s.recipeId}>
                <ListItem
                  as="button"
                  title={
                    <>
                      {i === 0 ? (
                        <Badge tone="success" className="mfp-menu-plan__best">
                          {t.menu.plan.best}
                        </Badge>
                      ) : null}
                      <span>{s.name}</span>
                    </>
                  }
                  meta={macrosLine(s.perServing)}
                  trailing={
                    <span className="mfp-menu-plan__add">
                      <PlusIcon />
                    </span>
                  }
                  onClick={() => pick(meal, s.recipeId)}
                />
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mfp-menu-plan__actions">
          <Button variant="text" size="sm" onClick={() => setSheet('all')}>
            {t.menu.plan.seeAll}
          </Button>
          <Button variant="text" size="sm" onClick={() => pick(meal, null)}>
            {t.menu.plan.skip}
          </Button>
        </div>
      </section>
    );
  };

  const ready = isDayReady(plan, date);
  return (
    <Screen
      centered
      gap={4}
      topBar={props.topBar}
      dock={
        <ActionDock>
          <div className="mfp-nutri-dock">
            <Button disabled={preview.isError} onClick={props.next.go}>
              {props.next.label}
            </Button>
          </div>
        </ActionDock>
      }
    >
      <div className="mfp-nutri-stack">
        {props.progress}
        <div className="mfp-nutri-row">
          <h2 className="mfp-menu-dish">{dayLong(date)}</h2>
          <Button variant="text" size="sm" onClick={props.onComplete}>
            {t.menu.plan.complete}
          </Button>
        </div>
        {props.failed}
        {preview.isError ? (
          <Banner tone="danger" role="alert" actions={<Button variant="text" onClick={() => void preview.refetch()}>{t.common.retry}</Button>}>
            {preview.code === 'network' ? t.menu.plan.offline : commandErrorText(preview.code)}
          </Banner>
        ) : null}
      </div>
      <div className="mfp-nutri-split">
        <div className="mfp-nutri-stack">
          {data && data.coverage.length > 0 ? <DayCoverage context={context} coverage={data.coverage} complete={ready && !data.partial} /> : null}
          {ready ? null : <p className="mfp-nutri-note">{t.menu.plan.partial}</p>}
        </div>
        <div className="mfp-nutri-stack">
          {plan.meals.map((meal) => (
            <Fragment key={meal}>{slot(meal)}</Fragment>
          ))}
        </div>
      </div>
      {open ? (
        <DishSheet
          open={sheet === 'all'}
          title={t.menu.plan.allTitle(mealName(open))}
          meal={open}
          dishes={dishes.data ?? []}
          loading={dishes.isPending}
          noticeOf={(d) => noticeOf(d, open)}
          onClose={() => setSheet(null)}
          onPick={(d) => pick(open, d.recipeId)}
        />
      ) : null}
      {open && source ? (
        <Sheet open={sheet === 'copy'} title={t.menu.plan.copyFrom(sourceDay)} onClose={() => setSheet(null)} closeLabel={t.common.close}>
          <div className="mfp-nutri-sheet-body mfp-menu-plan__sheet">
            {source.fromMenu ? (
              <p className="mfp-nutri-note">
                <strong>{source.date < plan.weekStart ? t.menu.plan.fromLastWeek : t.menu.plan.fromThisWeek}</strong>
              </p>
            ) : null}
            <p className="mfp-nutri-note">{t.menu.plan.copyFor(mealInText(open), weekdayInText(date))}</p>
            <ul className="mfp-list">
              {source.meals.map((m) => {
                const dish = dishOf(m.recipeId)!;
                // Bringing the dinner to the lunch is the point here: only a restriction is worth a warning.
                const notice = noticeOf({ ...dish, meals: [] }, open);
                return (
                  <li key={m.meal}>
                    <ListItem
                      as="button"
                      title={dish.name}
                      meta={
                        <>
                          {mealName(m.meal)}
                          {notice ? <DishNotice text={notice} /> : null}
                        </>
                      }
                      onClick={() => pick(open, m.recipeId)}
                    />
                  </li>
                );
              })}
            </ul>
            <Button variant="outline" onClick={copyDay}>
              {t.menu.plan.copyDay}
            </Button>
            <p className="mfp-nutri-note">{t.menu.plan.copyDayHint}</p>
          </div>
        </Sheet>
      ) : null}
      {repeating ? <RepeatSheet plan={plan} days={days} date={date} meal={repeating} name={dishOf(choiceOf(plan, date, repeating) ?? '')?.name ?? ''} onClose={() => setRepeating(null)} onChange={onChange} /> : null}
    </Screen>
  );
}

/** How much of each target the day covers; the macros only when the day is complete. */
function DayCoverage({ context, coverage, complete }: { readonly context: MenuContext; readonly coverage: ReadonlyArray<Coverage>; readonly complete: boolean }) {
  return (
    <section className="mfp-menu-impact" aria-label={t.menu.plan.dayCoverage}>
      {context.members.map((m) => {
        const c = coverage.find((x) => x.memberId === m.memberId);
        if (!c) return null;
        const percent = String(Math.round(c.percent.kcal));
        const name = nameOf(m, context.memberId);
        return (
          <div key={m.memberId} className="mfp-menu-plan__cover">
            <div className="mfp-nutri-row">
              <span>{name}</span>
              <span className="mfp-menu-seal">
                {complete && isTargetMet(c) ? <Badge tone="success">{t.menu.targetMet}</Badge> : null}
                {hasKcalTarget(c.percent) ? <span className="mfp-nutri-note">{t.menu.coveragePercent(percent)}</span> : null}
              </span>
            </div>
            {hasKcalTarget(c.percent) ? <ProgressBar value={Math.min(100, c.percent.kcal)} label={t.menu.memberCoverage(name, percent)} /> : null}
            {complete ? <MacroLine percent={c.percent} spaced /> : null}
          </div>
        );
      })}
    </section>
  );
}

/** C06: the days that receive the same dish; one with another choice asks before losing it. */
function RepeatSheet(props: { readonly plan: PlanDraft; readonly days: ReadonlyArray<string>; readonly date: string; readonly meal: Meal; readonly name: string; readonly onClose: () => void; readonly onChange: (plan: PlanDraft) => void }) {
  const { plan, date, meal } = props;
  const recipeId = choiceOf(plan, date, meal) ?? null;
  const [marked, setMarked] = useState<ReadonlyArray<string>>([]);
  const [asking, setAsking] = useState(false);
  const conflicts = recipeId ? repeatConflicts(plan, meal, recipeId, marked) : [];
  const repeat = (dates: ReadonlyArray<string>) => {
    props.onChange(choose(plan, dates.map((d) => ({ date: d, meal, recipeId }))));
    props.onClose();
  };
  return (
    <>
      <Sheet open={!asking} title={t.menu.plan.repeatTitle(mealInText(meal), weekdayInText(date))} onClose={props.onClose} closeLabel={t.common.close}>
        <div className="mfp-nutri-sheet-body">
          <p className="mfp-nutri-note">{t.menu.plan.repeatBody(props.name)}</p>
          {props.days
            .filter((d) => d !== date)
            .map((d) => (
              <Checkbox key={d} label={dayLong(d)} checked={marked.includes(d)} onChange={(e) => setMarked(e.target.checked ? [...marked, d].sort() : marked.filter((x) => x !== d))} />
            ))}
          <Button block disabled={marked.length === 0} onClick={() => (conflicts.length > 0 ? setAsking(true) : repeat(marked))}>
            {(marked.length <= 1 ? t.menu.repeatInDays : t.menu.repeatInDaysPlural)(String(Math.max(1, marked.length)))}
          </Button>
        </div>
      </Sheet>
      <Dialog
        open={asking}
        title={t.menu.plan.changeTitle}
        body={t.menu.plan.changeBody(mealInText(meal), listText(conflicts.map(weekdayInText)))}
        onClose={() => setAsking(false)}
        actions={
          <>
            <Button variant="text" onClick={() => repeat(marked.filter((d) => !conflicts.includes(d)))}>
              {t.menu.plan.keepChosen}
            </Button>
            <Button onClick={() => repeat(marked)}>{t.diary.swap}</Button>
          </>
        }
      />
    </>
  );
}
