// The family's weekly menu (prototype Cardapio, states semana, vazio, montarContinuar, gerar, gerando, rascunho, avisos, aprovar,
// aprovado, duplicarSemana, semanaPassada and guia): week navigation, day chips, the coverage of the day and its meals.
// RF-ALI-CARDAPIO-001, -002, -005, -006, -008, -009, -012, -013, -016, -018 to -020 and RF-ALI-RESTRICAO-004.

import { Banner, BannerIcon, BannerStack, Button, Checkbox, Chip, ChipGroup, Dialog, EmptyState, IconButton, ListItem, Screen, SetupGuide, Sheet, iconButtonClass, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { DestinationSectionNav, ShoppingListLink } from '@mfp/web-navigation/react';
import { useQueries } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useMenuGateway } from '../../../di/menu-dependencies.tsx';
import type { GenerateOptions } from '../../../domain/menu-gateway.ts';
import { addDays, isPastWeek, mealsOf, mondayOf, plannedMeals, weekDays, type MenuContext, type Meal, type Member, type MenuGuide, type WeeklyMenu } from '../../../domain/menu.ts';
import { isDayReady, nextDay, planDays, type PlanDraft } from '../../../domain/plan.ts';
import { planStore } from '../../outbound/browser-plan-store.ts';
import { commandErrorText } from './error-text.ts';
import { dayChip, dayInText, dayLong, mealInText, mealName, relativeDay, tableRestrictionsText, warningViews, weekRange, weekRangeShort, weekTitle, type WarningView } from './format.ts';
import { GeneratingPanel } from './generating.tsx';
import { CalendarIcon, CartIcon, CLOCK_PATH, MoreIcon, NextIcon, BackIcon, WARNING_PATH } from './icons.tsx';
import { Loading, MenuBar } from './MenuBar.tsx';
import { CoveragePanel, FamilyMealCard } from './menu-view.tsx';
import { t } from './texts.ts';
import { menuKeys, useMenuAction, useMenuContext, useMenuGuide, useRestrictions, useWeekParams, useWeeklyMenu } from './use-menu.ts';

/** Weeks offered by "Repetir uma semana" (RF-ALI-CARDAPIO-012): of the four before the one on screen, those already
 * over (prototype Cardapio, `duplicarSemana`). */
const PAST_WEEKS = 4;

type Sheet = 'generate' | 'repeat' | 'more' | null;

export function WeekPage() {
  const navigate = useNavigate();
  const gateway = useMenuGateway();
  const snackbar = useSnackbar();
  const context = useMenuContext();
  const { today, weekStart, day } = useWeekParams();
  const menu = useWeeklyMenu(context.data, weekStart);
  const action = useMenuAction();
  const dismissal = useMenuAction();
  /** Warnings just closed, hidden while the service saves it. */
  const [closing, setClosing] = useState<ReadonlyArray<string>>([]);
  const title = useRef<HTMLParagraphElement>(null);
  const noMenu = !!context.data && menu.isSuccess && !menu.data && !isPastWeek(weekStart, today);
  const guide = useMenuGuide(context.data, noMenu);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [approveOpen, setApproveOpen] = useState(false);
  /** What is about to be taken out, and waits for the confirmation. */
  const [removing, setRemoving] = useState<'day' | 'week' | null>(null);
  const [replace, setReplace] = useState<{ readonly source: string } | null>(null);
  /** The menu being generated, on screen until its phrases are over (RN-ALI-CARDAPIO-023); `failed` keeps what to try again. */
  const [generation, setGeneration] = useState<{ readonly weekStart: string; readonly options: GenerateOptions; readonly phase: 'running' | 'ready' | 'failed' } | null>(null);
  /** Weeks whose plan was just discarded: the storage does not tell the screen. */
  const [discarded, setDiscarded] = useState<ReadonlyArray<string>>([]);
  const shownWeek = useRef(weekStart);
  shownWeek.current = weekStart;
  // The shopping list opens from the menu for every member, whatever the week shows (RF-ALI-COMPRAS-001, -008).
  const topBar = (actions?: React.ReactNode) => (
    <MenuBar
      title={t.nav.menuSection}
      actions={
        <>
          <ShoppingListLink label={t.shopping.title} className={iconButtonClass()}>
            <CartIcon />
          </ShoppingListLink>
          {actions}
        </>
      }
    />
  );

  const current = menu.data ?? null;
  const go = (week: string, d?: string) => {
    if (generation && generation.phase !== 'running') setGeneration(null);
    void navigate(routes.menu.week(week, d), { replace: true });
  };
  const header = (
    <div className="mfp-nutri-day">
      <IconButton label={t.menu.previousWeek} onClick={() => go(addDays(weekStart, -7))}>
        <BackIcon />
      </IconButton>
      <p ref={title} tabIndex={-1} className="mfp-nutri-day__label">
        {weekTitle(weekStart, today)}
        <small>{current ? t.menu.weekLine(weekRange(weekStart), (current.status === 'approved' ? t.menu.statusApproved : t.menu.statusDraft).toLocaleLowerCase()) : weekRange(weekStart)}</small>
      </p>
      <IconButton label={t.menu.nextWeek} onClick={() => go(addDays(weekStart, 7))}>
        <NextIcon />
      </IconButton>
    </div>
  );

  if (context.isPending || (menu.isPending && !!context.data) || (noMenu && guide.isPending && !!context.data?.canEdit)) {
    return (
      <Screen centered gap={4} className="mfp-pane--floating" topBar={topBar()}>
        <DestinationSectionNav className="mfp-nutri-sections" />
        {header}
        <Loading shape="week" />
      </Screen>
    );
  }
  if (context.isError || menu.isError || !context.data) {
    return (
      <Screen centered gap={4} topBar={topBar()}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void (context.isError || !context.data ? context.refetch() : menu.refetch())}>{t.common.retry}</Button>} />
      </Screen>
    );
  }

  const ctx = context.data;
  const past = isPastWeek(weekStart, today);
  const canEdit = ctx.canEdit && !past;
  const ofWeek = generation?.weekStart === weekStart ? generation : null;
  const generating = ofWeek !== null && ofWeek.phase !== 'failed';
  /** Repeating a week or dismissing the guide: the week on screen is about to change. */
  const changing = action.busy && !generation && sheet === null && !approveOpen && !replace && !removing;

  const generated = (week: string) => {
    setGeneration(null);
    snackbar({ text: t.menu.generated(weekRangeShort(week)) });
  };
  const generate = async (options: GenerateOptions) => {
    setSheet(null);
    setGeneration({ weekStart, options, phase: 'running' });
    const done = await action.run(() => gateway.generateMenu(ctx.familyId, weekStart, options));
    if (!done.ok) setGeneration({ weekStart, options, phase: 'failed' });
    // Looking at another week, there is no scene to finish.
    else if (shownWeek.current === weekStart) setGeneration({ weekStart, options, phase: 'ready' });
    else generated(weekStart);
  };
  const approve = async () => {
    if (!current) return;
    const done = await action.run(() => gateway.approveMenu(ctx.familyId, current.menuId));
    setApproveOpen(false);
    // RF-ALI-COMPRAS-002 C01: approving fills the shopping list.
    if (done.ok) snackbar({ text: t.menu.approved(weekRangeShort(weekStart)), action: { label: t.shopping.viewList, onAction: () => void navigate(routes.menu.shopping()) } });
  };
  /** RF-ALI-CARDAPIO-019: every meal of the open day. */
  const clearDay = async () => {
    if (!current) return;
    const done = await action.run(() => gateway.clearDay(ctx.familyId, current.menuId, day));
    setRemoving(null);
    if (done.ok) snackbar({ text: t.menu.dayCleared(dayLong(day)) });
  };
  /** RF-ALI-CARDAPIO-020: the menu of the open week, for the whole family. */
  const discard = async () => {
    if (!current) return;
    const done = await action.run(() => gateway.discardMenu(ctx.familyId, current.menuId));
    setRemoving(null);
    if (done.ok) snackbar({ text: t.menu.discarded(weekRangeShort(weekStart)) });
  };
  /** Copies a week into `target` (RF-ALI-CARDAPIO-012); a week with a menu asks first (DEC-104 item 1). */
  const repeatWeek = async (source: string, target: string, replaceExisting: boolean) => {
    setSheet(null);
    const done = await action.run(() => gateway.duplicateWeek(ctx.familyId, source, target, replaceExisting));
    if (done.ok) {
      setReplace(null);
      snackbar({ text: t.menu.weekRepeated(weekRangeShort(target)) });
      go(target);
    } else if (done.code === 'menu-exists') {
      setReplace({ source });
    }
  };
  // "Repetir esta semana" on a past week copies it into the week of today, or the next one if this already has a menu.
  const repeatTarget = past ? mondayOf(today) : weekStart;

  // A dependent with an account sees only that their own target changed (RN-ALI-MACRO-009); planning the week is up to the adults.
  const views = warningViews((current?.warnings ?? []).filter((w) => !closing.includes(w)), ctx.members, ctx.memberId).filter((v) => ctx.canEdit || v.generate);
  /** "Fechar aviso" (RF-ALI-CARDAPIO-009 C05): it leaves at once and comes back if the service refuses. */
  const dismiss = async (menuId: string, codes: ReadonlyArray<string>) => {
    setClosing((now) => [...now, ...codes]);
    await dismissal.run(() => gateway.dismissWarnings(ctx.familyId, menuId, codes));
    setClosing((now) => now.filter((c) => !codes.includes(c)));
  };
  const dayMeals = mealsOf(current, day);
  const emptyMeals = plannedMeals(current).filter((meal) => !dayMeals.some((m) => m.meal === meal));
  const mealPath = (meal: Meal) => `${routes.menu.root()}/meal?week=${weekStart}&date=${day}&meal=${meal}`;
  const relative = relativeDay(day, today);
  const dayLabel = day === today ? t.menu.dayIsToday(dayLong(day)) : dayLong(day);

  let body: React.ReactNode;
  if (generating) {
    body = <GeneratingPanel ready={ofWeek.phase === 'ready'} onDone={() => generated(weekStart)} />;
  } else if (changing) {
    body = <Loading shape="week" />;
  } else if (!current && canEdit && guide.data?.visible) {
    body = (
      <MenuSetupGuide
        guide={guide.data}
        context={ctx}
        busy={action.busy}
        onDismiss={() => void action.run(() => gateway.dismissSetupGuide(ctx.familyId))}
        onGenerate={() => setSheet('generate')}
        planTo={routes.menu.plan(weekStart)}
      />
    );
  } else if (!current) {
    body = (
      <EmptyState
        tone="alimentacao"
        illustration={<CalendarIcon />}
        title={past ? t.menu.empty : t.menu.emptyTitle}
        body={canEdit ? t.menu.plan.emptyBody : undefined}
        actions={
          canEdit ? (
            <>
              <Link className="mfp-button mfp-button--primary" to={routes.menu.plan(weekStart)}>
                {t.menu.plan.start}
              </Link>
              <Button variant="outline" onClick={() => setSheet('generate')}>
                {t.menu.generate}
              </Button>
              <Button variant="text" onClick={() => setSheet('repeat')}>
                {t.menu.repeatWeek}
              </Button>
            </>
          ) : undefined
        }
      />
    );
  } else {
    body = (
      <>
        <ChipGroup label={t.menu.day} single className="mfp-nutri-chips">
          {weekDays(weekStart).map((d) => (
            <Chip key={d} mode="radio" selected={d === day} onClick={() => go(weekStart, d)}>
              {dayChip(d)}
            </Chip>
          ))}
        </ChipGroup>
        {past ? (
          // A past week is for consulting what was served: the day chips and the meals, without the coverage or adjusting
          // (prototype Cardapio, `semanaPassada`, r11 / DEC-337).
          <div className="mfp-nutri-stack">
            {dayMeals.length === 0 ? <p className="mfp-nutri-note">{t.menu.noMealsDay}</p> : null}
            {dayMeals.map((m) => (
              <FamilyMealCard key={`${m.date}:${m.meal}`} meal={m} context={ctx} />
            ))}
          </div>
        ) : (
        <div className="mfp-nutri-split">
          <div className="mfp-nutri-stack">
            <CoveragePanel context={ctx} coverage={current.coverage} date={day} title={day === today ? t.menu.coverageToday : dayLabel} />
          </div>
          <div className="mfp-nutri-stack">
            <p className="mfp-nutri-group">{relative && day !== today ? t.menu.dayGroup(relative, dayLong(day)) : dayLabel}</p>
            {dayMeals.length === 0 && !canEdit ? <p className="mfp-nutri-note">{t.menu.noMealsDay}</p> : null}
            {dayMeals.map((m) => (
              <FamilyMealCard key={`${m.date}:${m.meal}`} meal={m} context={ctx} adjustTo={canEdit ? mealPath(m.meal) : undefined} />
            ))}
            {canEdit && emptyMeals.length > 0 ? (
              // RN-ALI-CARDAPIO-024: a meal without a dish can be chosen again, whatever emptied it.
              <ul className="mfp-list">
                {emptyMeals.map((m) => (
                  <li key={m}>
                    <ListItem
                      title={mealName(m)}
                      meta={t.menu.noMeal}
                      trailing={
                        <Link className="mfp-button mfp-button--text" to={mealPath(m)} aria-label={t.menu.chooseMealNamed(mealInText(m))}>
                          {t.menu.chooseMeal}
                        </Link>
                      }
                    />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
        )}
      </>
    );
  }

  // RN-ALI-CARDAPIO-022: what whoever is using the app left in the middle, on this device.
  const kept = canEdit && !discarded.includes(weekStart) ? planStore.readAlive(ctx.familyId, ctx.memberId, weekStart, today) : null;
  const plan = kept && kept.choices.length > 0 ? kept : null;
  const discardPlan = () => {
    planStore.remove(ctx.familyId, ctx.memberId, weekStart);
    setDiscarded((weeks) => [...weeks, weekStart]);
  };
  const confirmRemoval = (what: 'day' | 'week') => {
    setSheet(null);
    setRemoving(what);
  };
  const more =
    ctx.canEdit && current && !past ? (
      <IconButton label={t.nutrition.moreActions} onClick={() => setSheet('more')}>
        <MoreIcon />
      </IconButton>
    ) : undefined;

  return (
    <Screen centered gap={4} className="mfp-pane--floating" topBar={topBar(more)}>
      <DestinationSectionNav className="mfp-nutri-sections" />
      {header}
      {action.error === 'no-recipes' && !generating ? (
        // RF-ALI-CARDAPIO-002 C03: without recipes the menu cannot be generated; the banner leads to "Nova receita".
        <Banner tone="warning" role="alert" icon={<BannerIcon path={WARNING_PATH} circle={false} />} title={t.menu.noRecipesTitle} actions={<Link className="mfp-button mfp-button--text" to={`${routes.recipes.root()}/new`}>{t.menu.newRecipe}</Link>}>
          {t.menu.noRecipesBody}
        </Banner>
      ) : action.error && !generating ? (
        <Banner tone="danger" role="alert" actions={ofWeek ? <Button variant="text" onClick={() => void generate(ofWeek.options)}>{t.common.retry}</Button> : undefined}>
          {commandErrorText(action.error)}
        </Banner>
      ) : null}
      {plan && canEdit && !generating ? <StoppedPlan plan={plan} days={planDays(weekStart, today)} onDiscard={discardPlan} /> : null}
      {past && current ? (
        <Banner tone="info" icon={<BannerIcon path={CLOCK_PATH} circle={false} />} actions={ctx.canEdit ? <Button variant="text" onClick={() => void repeatWeek(weekStart, repeatTarget, false)}>{t.menu.repeatThisWeek}</Button> : undefined}>
          {t.menu.pastWeekBanner}
        </Banner>
      ) : null}
      {current?.status === 'draft' && !generating ? (
        <Banner tone="info" actions={canEdit ? <Button variant="secondary" onClick={() => setApproveOpen(true)}>{t.menu.approve}</Button> : undefined}>
          {t.menu.draftBanner}
        </Banner>
      ) : null}
      {dismissal.error && !generating ? (
        <Banner tone="danger" role="alert">
          {commandErrorText(dismissal.error)}
        </Banner>
      ) : null}
      {!generating && current && !past ? (
        <BannerStack
          key={current.menuId}
          items={views.map((v) => ({
            key: v.key,
            className: 'mfp-menu-warning',
            icon: <BannerIcon path={WARNING_PATH} circle={false} />,
            title: v.title,
            children: v.body,
            actions: <WarningActions view={v} members={ctx.members} onGenerate={canEdit ? () => setSheet('generate') : undefined} />,
          }))}
          closeLabel={t.menu.closeWarning}
          moreLabel={(n) => (n === 1 ? t.menu.oneMoreWarning : t.menu.moreWarnings(String(n)))}
          lessLabel={t.menu.fewerWarnings}
          onClose={(key) => void dismiss(current.menuId, views.find((v) => v.key === key)?.codes ?? [])}
          onEmptied={() => title.current?.focus()}
        />
      ) : null}
      {body}
      {sheet === 'generate' ? <GenerateSheet context={ctx} weekStart={weekStart} menu={current} onClose={() => setSheet(null)} onGenerate={(o) => void generate(o)} /> : null}
      <RepeatWeekSheet open={sheet === 'repeat'} context={ctx} weekStart={weekStart} today={today} onClose={() => setSheet(null)} onPick={(source) => void repeatWeek(source, weekStart, false)} />
      <Sheet open={sheet === 'more'} title={t.nutrition.moreActions} onClose={() => setSheet(null)} closeLabel={t.common.close}>
        <ul className="mfp-list">
          <li>
            <ListItem as="button" title={t.menu.generate} onClick={() => setSheet('generate')} />
          </li>
          <li>
            <ListItem as="button" title={t.menu.repeatWeek} onClick={() => setSheet('repeat')} />
          </li>
          {dayMeals.length > 0 ? (
            <li>
              <ListItem
                as="button"
                title={t.menu.clearNamedDay(dayInText(day))}
                meta={dayMeals.length === 1 ? t.menu.clearDayHintOne : t.menu.clearDayHint(String(dayMeals.length))}
                onClick={() => confirmRemoval('day')}
              />
            </li>
          ) : null}
          <li>
            <ListItem as="button" title={t.menu.discardMenu} meta={t.menu.discardMenuHint(weekRangeShort(weekStart))} style={{ color: 'var(--mfp-danger-fg)' }} onClick={() => confirmRemoval('week')} />
          </li>
        </ul>
      </Sheet>
      <Dialog
        open={removing !== null}
        title={removing === 'day' ? t.menu.clearDayTitle(dayInText(day)) : t.menu.discardTitle(weekRangeShort(weekStart))}
        body={removing === 'week' ? t.menu.discardBody : dayMeals.length === 1 ? t.menu.clearDayBodyOne : t.menu.clearDayBody(String(dayMeals.length))}
        onClose={() => setRemoving(null)}
        actions={
          <>
            <Button variant="text" onClick={() => setRemoving(null)}>
              {t.common.cancel}
            </Button>
            <Button variant="danger" busy={action.busy} onClick={() => void (removing === 'day' ? clearDay() : discard())}>
              {removing === 'day' ? t.menu.clearDay : t.menu.discard}
            </Button>
          </>
        }
      />
      <Dialog
        open={approveOpen}
        title={t.menu.approveTitle(weekRangeShort(weekStart))}
        body={t.menu.approveBody}
        onClose={() => setApproveOpen(false)}
        actions={
          <>
            <Button variant="text" onClick={() => setApproveOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button busy={action.busy} onClick={() => void approve()}>
              {t.menu.approve}
            </Button>
          </>
        }
      />
      <Dialog
        open={replace !== null}
        title={t.menu.replaceWeekTitle(weekRangeShort(past ? repeatTarget : weekStart))}
        body={t.menu.replaceWeekBody}
        onClose={() => setReplace(null)}
        actions={
          <>
            <Button variant="text" onClick={() => setReplace(null)}>
              {t.common.cancel}
            </Button>
            <Button busy={action.busy} onClick={() => replace && void repeatWeek(replace.source, past ? repeatTarget : weekStart, true)}>
              {t.menu.replace}
            </Button>
          </>
        }
      />
    </Screen>
  );
}

/** RF-ALI-CARDAPIO-016 C11: "Você começou a montar esta semana. 2 de 7 dias prontos." */
function StoppedPlan({ plan, days, onDiscard }: { readonly plan: PlanDraft; readonly days: ReadonlyArray<string>; readonly onDiscard: () => void }) {
  const ready = days.filter((d) => isDayReady(plan, d)).length;
  return (
    <Banner
      tone="info"
      actions={
        <>
          <Link className="mfp-button mfp-button--secondary" to={routes.menu.plan(plan.weekStart, nextDay(plan, days) ?? 'summary')}>
            {t.menu.plan.continue}
          </Link>
          <Button variant="text" onClick={onDiscard}>
            {t.menu.discard}
          </Button>
        </>
      }
    >
      {t.menu.plan.stopped(String(ready), String(days.length))}
    </Banner>
  );
}

/** What a warning leads to: the recipes, the member's target or everyone's targets. */
function WarningActions({ view, members, onGenerate }: { readonly view: WarningView; readonly members: ReadonlyArray<Member>; readonly onGenerate?: (() => void) | undefined }) {
  return (
    <>
      {view.generate && onGenerate ? (
        <Button variant="text" onClick={onGenerate}>
          {t.menu.generate}
        </Button>
      ) : null}
      {view.recipes ? (
        <Link className="mfp-button mfp-button--text" to={routes.recipes.root()}>
          {t.menu.viewRecipes}
        </Link>
      ) : null}
      {view.targetOf ? (
        <Link className="mfp-button mfp-button--text" to={routes.diary.targets(view.targetOf)}>
          {t.menu.viewTargetOf(members.find((m) => m.memberId === view.targetOf)?.displayName ?? '')}
        </Link>
      ) : null}
      {view.key === 'no-targets' ? (
        <Link className="mfp-button mfp-button--text" to={routes.diary.targets()}>
          {t.menu.setTargets}
        </Link>
      ) : null}
    </>
  );
}

/** Mounted only while open: what was chosen and discarded does not come back (RN-APP-TELA-006). */
function GenerateSheet(props: {
  readonly context: MenuContext;
  readonly weekStart: string;
  readonly menu: WeeklyMenu | null;
  readonly onClose: () => void;
  readonly onGenerate: (options: { readonly replaceExisting: boolean; readonly includeLateSnack: boolean }) => void;
}) {
  const { context, menu } = props;
  const [lateSnack, setLateSnack] = useState(menu?.includeLateSnack ?? false);
  const [replaceIt, setReplaceIt] = useState(true);
  const restrictions = useRestrictions(context, context.members.map((m) => m.memberId));
  // RN-ALI-RESTRICAO-004: the note names, per member, the restrictions the generator respects. It only says that there are
  // none at the table after reading everyone's (DIV-2580): a read still on its way, or that failed, is not "none".
  const known = restrictions.data ?? [];
  const noted = known.some((r) => r.diet || r.excludedAllergens.length > 0) || (context.members.length > 0 && known.length === context.members.length);
  const exists = menu !== null;
  return (
    <Sheet open title={`${t.menu.generate} · ${weekRangeShort(props.weekStart)}`} onClose={props.onClose} closeLabel={t.common.close}>
      {noted ? <p className="mfp-nutri-note">{t.menu.generateBody(tableRestrictionsText(context.members, known))}</p> : null}
      <div className="mfp-nutri-sheet-body">
        <Checkbox label={t.menu.includeLateSnack} checked={lateSnack} onChange={(e) => setLateSnack(e.target.checked)} />
        {exists ? (
          <Checkbox
            label={menu.status === 'draft' ? t.menu.replaceDraft : t.menu.replaceApproved}
            description={menu.status === 'draft' ? t.menu.replaceDraftHint : t.menu.replaceApprovedHint}
            checked={replaceIt}
            onChange={(e) => setReplaceIt(e.target.checked)}
          />
        ) : null}
        <Button block disabled={exists && !replaceIt} onClick={() => props.onGenerate({ replaceExisting: exists && replaceIt, includeLateSnack: lateSnack })}>
          {t.menu.generateAction}
        </Button>
        <Link className="mfp-button mfp-button--text" to={routes.menu.plan(props.weekStart)}>
          {t.menu.plan.start}
        </Link>
      </div>
    </Sheet>
  );
}

function RepeatWeekSheet(props: { readonly open: boolean; readonly context: MenuContext; readonly weekStart: string; readonly today: string; readonly onClose: () => void; readonly onPick: (weekStart: string) => void }) {
  const gateway = useMenuGateway();
  // The weeks before the one on screen, the current week included: next week repeats this one (DIV-206).
  const weeks = Array.from({ length: PAST_WEEKS }, (_, i) => addDays(props.weekStart, -7 * (i + 1)));
  const results = useQueries({
    queries: weeks.map((w) => ({
      queryKey: menuKeys.week(props.context.familyId, w),
      queryFn: ({ signal }: { signal: AbortSignal }) => gateway.getWeeklyMenu(props.context.familyId, w, { signal }),
      enabled: props.open,
    })),
  });
  const found = weeks.map((w, i) => ({ weekStart: w, menu: results[i]?.data ?? null })).filter((x): x is { weekStart: string; menu: WeeklyMenu } => x.menu !== null);
  const loading = results.some((r) => r.isPending && r.fetchStatus !== 'idle');
  return (
    <Sheet open={props.open} title={t.menu.repeatWhichWeek} onClose={props.onClose} closeLabel={t.common.close}>
      {loading ? <Loading shape="list" /> : null}
      {!loading && found.length === 0 ? <p className="mfp-nutri-note">{t.menu.noPastWeeks}</p> : null}
      <ul className="mfp-list">
        {found.map(({ weekStart, menu }) => (
          <li key={weekStart}>
            <ListItem
              as="button"
              title={weekRangeShort(weekStart)}
              meta={`${(menu.status === 'approved' ? t.menu.statusApproved : t.menu.statusDraft).toLocaleLowerCase()} · ${t.menu.mealsCount(String(menu.meals.length))}`}
              onClick={() => props.onPick(weekStart)}
            />
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

const GUIDE_STEP = {
  targets: { title: () => t.menu.guide.stepTargets, add: () => '' },
  breakfast: { title: () => t.menu.guide.stepBreakfast, add: () => t.menu.guide.addBreakfast, group: 'breakfast' },
  lunch_dinner: { title: () => t.menu.guide.stepLunchDinner, add: () => t.menu.guide.addLunchDinner, group: 'lunchAndDinner' },
  snack: { title: () => t.menu.guide.stepSnack, add: () => t.menu.guide.addSnack, group: 'snacks' },
} as const;

/**
 * The menu's first-use guide (RF-ALI-CARDAPIO-013, RN-ALI-CARDAPIO-014; prototype Cardapio, `guia`): the steps that
 * make the first menu consistent, each with its count. "Gerar cardápio" stays available with steps to do (C04).
 */
function MenuSetupGuide({ guide, context, busy, onDismiss, onGenerate, planTo }: { readonly guide: MenuGuide; readonly context: MenuContext; readonly busy: boolean; readonly onDismiss: () => void; readonly onGenerate: () => void; readonly planTo: string }) {
  const navigate = useNavigate();
  const nameOf = (memberId: string | null) => context.members.find((m) => m.memberId === memberId)?.displayName ?? '';
  return (
    <SetupGuide
      id="menu-guide"
      overline={t.menu.guide.overline}
      title={t.menu.guide.title}
      body={t.menu.guide.body}
      progressLabel={t.menu.guide.progressLabel}
      progressText={(d, n) => t.menu.guide.progress(String(d), String(n))}
      doneText={t.menu.guide.doneStep}
      dismiss={
        <Button variant="text" size="sm" disabled={busy} onClick={onDismiss}>
          {t.menu.guide.dismiss}
        </Button>
      }
      steps={guide.steps.map((s) => {
        const meta = s.step === 'targets' ? t.menu.guide.adults(String(s.count), String(s.required)) : t.menu.guide.recipes(String(s.count), String(s.required));
        const step = GUIDE_STEP[s.step];
        const action =
          s.step === 'targets' ? (
            <Button variant="secondary" size="sm" className="mfp-setup-guide__action" aria-label={t.menu.guide.calculateFor(nameOf(s.memberId))} onClick={() => void navigate(routes.diary.targets(s.memberId ?? undefined))}>
              {t.menu.guide.calculate}
            </Button>
          ) : (
            <Button variant="secondary" size="sm" className="mfp-setup-guide__action" aria-label={step.add()} onClick={() => void navigate(routes.recipes.root('group' in step ? step.group : undefined))}>
              {t.menu.guide.add}
            </Button>
          );
        return { key: s.step, title: step.title(), meta, done: s.done, action };
      })}
      footer={
        <>
          <Link className="mfp-button mfp-button--primary" to={planTo}>
            {t.menu.plan.start}
          </Link>
          <Button variant="outline" disabled={busy} onClick={onGenerate}>
            {t.menu.generate}
          </Button>
        </>
      }
    />
  );
}
