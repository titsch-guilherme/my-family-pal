// Diário (RF-ALI-DIARIO-001, -002, -008, -010, -011, -013, -014, -015): one member and one day — summary, the five
// meals, day navigation, member chips, the Fab with the meal choice, item actions (edit, favorite, remove with undo)
// and copying a meal from another day. Prototype 05-design/telas/3-aprovado/alimentacao/Diario.

import {
  Badge,
  Banner,
  BannerIcon,
  Button,
  EmptyState,
  EnergySummary,
  Fab,
  IconButton,
  ListItem,
  MealLog,
  Screen,
  Sheet,
  energySummaryActionClass,
  useOnlineStatus,
  useSnackbar,
  iconButtonClass,
} from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { DestinationSectionNav, ShoppingListLink } from '@mfp/web-navigation/react';
import { useMutationState } from '@tanstack/react-query';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import { MEALS, addDays, type DiaryEntry, type FoodDiary, type LogItem, type Meal, type PlannedMeal, plannedLines } from '../../../../domain/diary.ts';
import { authorName } from '../../../../domain/food.ts';
import { commandErrorText } from '../error-text.ts';
import { FoodBar, Loading } from '../FoodBar.tsx';
import { BackIcon, CartIcon, MoreIcon } from '../icons.tsx';
import { isChanged } from '../../../../domain/dish.ts';
import { FoodsError } from '../../../../domain/foods-gateway.ts';
import { t } from '../texts.ts';
import { useFoodAction } from '../use-foods.ts';
import { CopyMealSheet } from './CopyMealSheet.tsx';
import { PlannedMealSheet } from './PlannedMealSheet.tsx';
import { plateName } from '../format.ts';
import { dayTitle, entryIngredients, entryMeta, kcal, macroLines, macroPercent, mealName, plannedPortion, summaryNumbers, timeOf, warningNote } from './diary-format.ts';
import { MemberChips } from './MemberChips.tsx';

/** Calendar of the plan notice (prototype Diario `futuro`). */
const CALENDAR_PATH = 'M5 5h14v15H5zM5 9h14M9 3v4M15 3v4';
import { diaryKeys, useDiaryParams, useFoodDiary, useQuickItems, type DiaryParams } from './use-diary.ts';
import { useFoodUnits } from '../food-units.ts';

const NextIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 6l6 6-6 6" />
  </svg>
);

/** The entry as RF-ALI-DIARIO-008 "Desfazer" logs it again (values recomputed from the source, DEC-102), with what was changed in the ingredients. */
export function relogItem(e: DiaryEntry): LogItem | null {
  if (e.kind === 'quick') return { kind: 'quick', quickName: e.name, quick: e.values };
  if (!e.sourceId) return null;
  const changed = (e.ingredients ?? []).filter(isChanged).map((i) => ({ foodId: i.foodId, amount: i.amount }));
  const ingredients = changed.length > 0 ? { ingredientAmounts: changed } : {};
  if (e.kind === 'food') return { kind: 'food', foodId: e.sourceId, ...(e.measureId ? { measureId: e.measureId } : {}), ...(e.quantity !== undefined ? { quantity: e.quantity } : {}), ...ingredients };
  return { kind: 'recipe', recipeId: e.sourceId, quantity: e.quantity ?? 1, ...ingredients };
}

export function DaySummary({ diary, params }: { readonly diary: FoodDiary; readonly params: DiaryParams }) {
  const n = summaryNumbers(diary);
  const lines = macroLines(diary.targets, diary.totals);
  const targetsLink = `${routes.diary.targets()}${params.query()}`.replace(/[?&]date=[^&]*/, '');
  const macros = lines.map((m) => ({
    kind: m.kind,
    label: m.label,
    text: `${kcal(m.consumed)} / ${kcal(m.target)} g`,
    percent: macroPercent(m),
    ariaLabel: t.diary.macroOf(m.label, kcal(m.consumed), kcal(m.target)),
  }));
  // A target with some macros and no calories (grams without all three): what is left per macro, no calorie ring
  // (RN-ALI-DIARIO-003; the meal ranges need calories, RN-ALI-DIARIO-004). DIV-214.
  if (n.target === null && lines.length > 0) {
    return (
      <EnergySummary
        label={t.diary.daySummary}
        progress={0}
        centerLabel={diary.estimated ? t.diary.estimated : t.diary.consumed}
        centerValue={kcal(n.consumed)}
        centerUnit={params.date === params.today ? t.diary.kcalToday : 'kcal'}
        macros={macros}
        action={
          <Link to={targetsLink} className={energySummaryActionClass('text')}>
            <ButtonIcon d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
            {t.diary.adjustTarget}
          </Link>
        }
      />
    );
  }
  if (n.target === null) {
    return (
      <EnergySummary
        label={t.diary.daySummary}
        progress={0}
        centerLabel={diary.estimated ? t.diary.estimated : t.diary.consumed}
        centerValue={kcal(n.consumed)}
        centerUnit={params.date === params.today ? t.diary.kcalToday : 'kcal'}
        hint={t.diary.setTargetHint}
        action={
          <Link to={targetsLink} className={energySummaryActionClass('secondary')}>
            {t.diary.setTarget}
          </Link>
        }
      />
    );
  }
  return (
    <EnergySummary
      label={t.diary.daySummary}
      progress={n.consumed / n.target}
      over={n.over}
      ringLabel={t.diary.consumedOf(kcal(n.consumed), kcal(n.target))}
      centerLabel={n.over ? t.diary.above : t.diary.remaining}
      centerValue={n.over ? `+${kcal(-n.remaining!)}` : kcal(n.remaining!)}
      centerUnit="kcal"
      sides={{ start: { label: diary.estimated ? t.diary.estimated : t.diary.consumed, value: kcal(n.consumed) }, end: { label: t.diary.target, value: kcal(n.target) } }}
      macros={macros}
      action={
        <Link to={targetsLink} className={energySummaryActionClass('text')}>
          <ButtonIcon d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
          {t.diary.adjustTarget}
        </Link>
      }
    />
  );
}

/** Leading icon of a text button (prototype Diario: "Adicionar" and "Copiar de outro dia" of each meal). */
const ButtonIcon = ({ d }: { readonly d: string }) => (
  <svg className="mfp-button__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function DiaryPage() {
  const [addOpen, setAddOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [itemOpen, setItemOpen] = useState<DiaryEntry | null>(null);
  const [copyTo, setCopyTo] = useState<Meal | null>(null);
  const [plannedOpen, setPlannedOpen] = useState<Meal | null>(null);
  const action = useFoodAction();
  // With a sheet open or a change on its way, the day stays the one in which the person started (RN-ALI-CARDAPIO-028).
  const params = useDiaryParams(!addOpen && !moreOpen && !itemOpen && !copyTo && !plannedOpen && !action.busy);
  const { context, memberId, date, today, contextQuery } = params;
  // RN-ALI-DIARIO-024: a planned meal still being logged, also from a sheet already closed, is not offered again.
  const onTheirWay = useMutationState({ filters: { status: 'pending', mutationKey: diaryKeys.planned(context?.familyId ?? '', memberId, date) }, select: (m) => m.options.mutationKey?.at(-1) });
  const navigate = useNavigate();
  const gateway = useFoodsGateway();
  useFoodUnits();
  const snackbar = useSnackbar();
  const diary = useFoodDiary(context?.familyId, memberId, date);
  const quick = useQuickItems(context?.familyId, memberId);
  // Who left the family with a sheet open gave place to the user: it would change the wrong person's data (DIV-2148).
  useEffect(() => {
    setAddOpen(false);
    setMoreOpen(false);
    setItemOpen(null);
    setCopyTo(null);
    setPlannedOpen(null);
  }, [params.gone]);
  const dateInput = useRef<HTMLInputElement>(null);
  // RN-ALI-DIARIO-019: offline the diary is read only, with the days already on this device; changing it says so and
  // nothing is queued.
  const online = useOnlineStatus();
  const offlineNotice = () => snackbar({ text: t.data.offlineAction });
  const whenOnline = (run: () => void) => () => (online ? run() : offlineNotice());

  const go = (next: { date?: string; member?: string }) => {
    const q = new URLSearchParams();
    const m = next.member ?? memberId;
    const d = next.date ?? date;
    if (m && m !== context?.memberId) q.set('member', m);
    if (d !== today) q.set('date', d);
    const s = q.toString();
    void navigate(`${routes.diary.root()}${s ? `?${s}` : ''}`);
  };
  const topBar = (
    <FoodBar
      title={t.nav.diary}
      // Prototype Diario `marina` and `lia`: another member's diary names them in the overline.
      {...(!params.self && params.member ? { overline: `${t.nav.nutrition} · ${params.member.displayName}` } : {})}
      actions={
        <>
          <ShoppingListLink label={t.shopping.title} className={iconButtonClass()}>
            <CartIcon />
          </ShoppingListLink>
          <IconButton label={t.nutrition.moreActions} onClick={() => setMoreOpen(true)}>
            <MoreIcon />
          </IconButton>
        </>
      }
    />
  );

  const day = dayTitle(date, today);
  // The key keeps the same buttons, and the keyboard focus on them, when the day being loaded gives way to its data.
  const dayNav = (
    <div key="day" className="mfp-nutri-day">
      <IconButton label={t.diary.previousDay} onClick={() => go({ date: addDays(date, -1) })}>
        <BackIcon />
      </IconButton>
      <button type="button" className="mfp-nutri-day__label" aria-label={`${day.title}, ${day.subtitle}. ${t.diary.pickAnotherDate}`} onClick={() => dateInput.current?.showPicker?.()}>
        {day.title}
        <small>{day.subtitle}</small>
      </button>
      <input
        ref={dateInput}
        type="date"
        aria-label={t.diary.pickAnotherDate}
        className="mfp-visually-hidden"
        value={date}
        onChange={(e) => e.target.value && go({ date: e.target.value })}
      />
      <IconButton label={t.diary.nextDay} onClick={() => go({ date: addDays(date, 1) })}>
        <NextIcon />
      </IconButton>
    </div>
  );

  if (!online && (contextQuery.isPending || (diary.isPending && !!context))) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="status" title={t.diary.offlineBanner} />
      </Screen>
    );
  }

  if (contextQuery.isPending || (diary.isPending && !!context)) {
    // The day and whose diary it is are known before the data: they stay at hand while it loads.
    return (
      <Screen centered gap={4} className="mfp-pane--floating" topBar={topBar}>
        <DestinationSectionNav className="mfp-nutri-sections" />
        {context ? <MemberChips context={context} memberId={memberId} onPick={(m) => go({ member: m })} /> : null}
        {dayNav}
        <Loading shape="day" what={t.nav.diary} />
      </Screen>
    );
  }
  if ((contextQuery.isError && !context) || (diary.isError && !diary.data) || !context || !diary.data) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void (contextQuery.isError || !context ? contextQuery.refetch() : diary.refetch())}>{t.common.retry}</Button>} />
      </Screen>
    );
  }

  const d = diary.data;
  const memberName = params.self ? t.nutrition.you : (params.member?.displayName ?? '');
  const future = date > today;
  const canLog = !future && date <= addDays(today, 1);
  const addLink = (meal: Meal) => `${routes.diary.root()}/add${params.onward({ meal })}`;
  const favorites = new Set((quick.data?.favorites ?? []).map((f) => `${f.itemKind}#${f.itemId}`));
  const memberLabel = params.member?.displayName ?? context.memberNames[memberId] ?? '';

  const remove = async (entry: DiaryEntry) => {
    setItemOpen(null);
    const done = await action.run(async () => {
      await gateway.deleteDiaryEntry(context.familyId, entry.entryId);
      return true;
    });
    if (!done) return;
    const again = relogItem(entry);
    const log = (item: LogItem) => gateway.logFood(context.familyId, { memberId, date, meal: entry.meal, items: [item] });
    const restore = (item: LogItem) =>
      log(item).catch((e: unknown) => {
        // The recipe no longer has an ingredient that was changed: the dish comes back as the recipe is now.
        if (!(e instanceof FoodsError) || e.code !== 'ingredient-not-in-dish') throw e;
        const { ingredientAmounts: _changed, ...asRecipe } = item;
        return log(asRecipe);
      });
    snackbar({
      text: t.diary.itemRemoved,
      ...(again
        ? {
            action: {
              label: t.nutrition.undo,
              onAction: () => void action.run(() => restore(again)).then((r) => r && snackbar({ text: t.diary.entryRestored })),
            },
          }
        : {}),
    });
  };
  const toggleFavorite = async (entry: DiaryEntry, on: boolean) => {
    setItemOpen(null);
    if (!entry.sourceId) return;
    await action.run(() => gateway.setFavoriteItem(context.familyId, memberId, entry.kind === 'food' ? 'food' : 'recipe', entry.sourceId!, on));
  };

  const warnings = d.entries.flatMap((e) => (e.warnings ?? []).map((w) => ({ key: `${e.entryId}-${w}`, text: warningNote(e.name, w, memberLabel) })));

  // RF-ALI-DIARIO-011: in someone else's diary, what a third adult logged says who (prototype Diario `lia`, "Marina registrou").
  const loggedBy = (e: DiaryEntry) => {
    const author = e.recordedBy && e.recordedBy !== context.memberId && e.recordedBy !== memberId ? authorName(context, e.recordedBy) : undefined;
    return author ? t.diary.memberLogged(author) : '';
  };
  const meals = MEALS.map((meal) => {
    const summary = d.meals.find((m) => m.meal === meal);
    const entries = d.entries.filter((e) => e.meal === meal);
    const planned = (d.plannedMeals ?? []).filter((p) => p.meal === meal);
    const range = summary?.range ? t.diary.recommendedRange(kcal(summary.range.minKcal), kcal(summary.range.maxKcal)) : undefined;
    // The situation shows once the meal has records (prototype Diario: the dinner still ahead has the range only).
    const status = summary?.status && entries.length > 0 ? { text: summary.status === 'within' ? t.diary.withinRange : summary.status === 'below' ? t.diary.belowRange : t.diary.aboveRange, within: summary.status === 'within' } : undefined;
    const items = future
      ? planned.flatMap(plannedLines).map((p) => ({
          id: p.recipeId,
          name: p.recipeName,
          // MealLog's planned item (3-aprovado): the portion, then "Planejado" in semibold.
          meta: (
            <>
              {plannedPortion(p, p.portion)} · <span className="mfp-nutri-planned">{t.diary.planned}</span>
            </>
          ),
          kcal: `${kcal(p.kcal)} kcal`,
        }))
      : entries.map((e) => ({ id: e.entryId, name: e.name, meta: [entryMeta(e), loggedBy(e)].filter(Boolean).join(' · ') || undefined, kcal: `${kcal(e.values.kcal)} kcal`, onOpen: () => setItemOpen(e), label: [e.name, entryMeta(e), `${kcal(e.values.kcal)} kcal`].filter(Boolean).join(', '), ...entryIngredients(e) }));
    // RF-ALI-DIARIO-006, DEC-2363: "Comi o planejado" only while the meal has no record at all; it is back when the last one is removed.
    const plan = !future && canLog && entries.length === 0 ? planned[0] : undefined;
    const dishName = plan?.items ? plateName(plan.items.map((i) => i.name)) : plan?.recipeName;
    return (
      <MealLog
        key={meal}
        name={mealName(meal)}
        {...(plan
          ? {
              planned: {
                text: (
                  <>
                    {`${t.diary.onTheMenu}: `}
                    <strong>{dishName}</strong>
                    {` · ${plannedPortion(plan.items ? {} : plan, plan.portion)} · ${kcal(plan.kcal)} kcal`}
                  </>
                ),
                action: (
                  <button type="button" className="mfp-button mfp-button--secondary mfp-button--sm" disabled={action.busy || onTheirWay.includes(meal)} onClick={whenOnline(() => setPlannedOpen(meal))}>
                    {t.diary.atePlanned}
                  </button>
                ),
              },
            }
          : {})}
        range={range}
        total={kcal(summary?.totalKcal ?? 0)}
        unit="kcal"
        {...(status ? { status } : {})}
        items={items}
        {...(future
          ? {}
          : {
              headLink: (content: ReactNode, className: string) => (
                <Link to={`${routes.diary.root()}/meal/${meal}${params.query()}`} className={className}>
                  {content}
                </Link>
              ),
            })}
        actions={
          canLog ? (
            <>
              <Link
                to={addLink(meal)}
                className="mfp-button mfp-button--text mfp-button--sm"
                onClick={(e) => {
                  if (online) return;
                  e.preventDefault();
                  offlineNotice();
                }}
              >
                <ButtonIcon d="M12 5v14M5 12h14" />
                {t.nutrition.add}
              </Link>
              <button type="button" className="mfp-button mfp-button--text mfp-button--sm" onClick={whenOnline(() => setCopyTo(meal))}>
                <ButtonIcon d="M8 8h11v12H8zM5 16V4h11" />
                {t.diary.copyFromOtherDay}
              </button>
            </>
          ) : undefined
        }
      />
    );
  });

  const itemSheet = itemOpen ? (
    <Sheet open title={[itemOpen.name, entryMeta(itemOpen).split(' · ')[0]].filter(Boolean).join(' · ')} onClose={() => setItemOpen(null)} closeLabel={t.common.close}>
      <ul className="mfp-list">
        <li>
          <ListItem
            as="button"
            title={itemOpen.kind === 'quick' || !itemOpen.sourceId ? t.diary.editEntry : t.diary.editEntryHint}
            onClick={whenOnline(() => void navigate(`${routes.diary.root()}/entry/${encodeURIComponent(itemOpen.entryId)}${params.onward()}`))}
          />
        </li>
        {itemOpen.kind === 'food' && itemOpen.sourceId ? (
          <li>
            <ListItem as="button" title={t.diary.viewFood} onClick={() => void navigate(routes.foods.food(itemOpen.sourceId!))} />
          </li>
        ) : null}
        {itemOpen.sourceId ? (
          <li>
            {favorites.has(`${itemOpen.kind === 'food' ? 'food' : 'recipe'}#${itemOpen.sourceId}`) ? (
              <ListItem as="button" title={t.nutrition.unmarkFavorite} onClick={whenOnline(() => void toggleFavorite(itemOpen, false))} />
            ) : (
              <ListItem as="button" title={t.nutrition.markFavorite} onClick={whenOnline(() => void toggleFavorite(itemOpen, true))} />
            )}
          </li>
        ) : null}
        <li>
          <ListItem as="button" title={t.diary.remove} style={{ color: 'var(--mfp-danger-fg)' }} onClick={whenOnline(() => void remove(itemOpen))} />
        </li>
      </ul>
    </Sheet>
  ) : null;

  const addSheet = (
    <Sheet open={addOpen} title={t.diary.addTo} onClose={() => setAddOpen(false)} closeLabel={t.common.close}>
      <ul className="mfp-list">
        {MEALS.map((meal) => {
          const now = date === today && meal === params.meal;
          return (
            <li key={meal}>
              <ListItem
                as="button"
                title={mealName(meal)}
                meta={now ? `${t.diary.now} · ${timeOf(params.now.toISOString())}` : undefined}
                trailing={now ? <Badge tone="success">{t.diary.now}</Badge> : undefined}
                onClick={() => void navigate(addLink(meal))}
              />
            </li>
          );
        })}
        <li>
          <ListItem as="button" title={t.diary.exercise} meta={t.diary.exerciseHint} onClick={() => void navigate(routes.workouts.root(params.self ? undefined : memberId))} />
        </li>
      </ul>
    </Sheet>
  );

  const moreSheet = (
    <Sheet open={moreOpen} title={t.nav.diary} onClose={() => setMoreOpen(false)} closeLabel={t.common.close}>
      <ul className="mfp-list">
        <li>
          <ListItem as="button" title={t.targets.title} onClick={() => void navigate(`${routes.diary.targets()}${params.query()}`)} />
        </li>
        <li>
          <ListItem as="button" title={t.restrictions.title} onClick={() => void navigate(`${routes.diary.restrictions()}${params.query()}`)} />
        </li>
        <li>
          <ListItem as="button" title={t.diary.nutrientsToday} onClick={() => void navigate(`${routes.diary.root()}/nutrients${params.query()}`)} />
        </li>
        {canLog ? (
          <li>
            <ListItem
              as="button"
              title={t.diary.copyMealFromOtherDay}
              onClick={whenOnline(() => {
                setMoreOpen(false);
                setCopyTo(params.meal);
              })}
            />
          </li>
        ) : null}
      </ul>
    </Sheet>
  );

  return (
    <Screen
      centered
      gap={4}
      className="mfp-pane--floating"
      topBar={topBar}
      overlays={
        <>
          {canLog && online ? <Fab floating label={t.nutrition.add} onClick={() => setAddOpen(true)} /> : null}
          {addSheet}
          {moreSheet}
          {itemSheet}
          {copyTo ? <CopyMealSheet familyId={context.familyId} memberId={memberId} toDate={date} toMeal={copyTo} today={today} onClose={() => setCopyTo(null)} /> : null}
          {plannedOpen ? <PlannedMealSheet context={context} memberId={memberId} date={date} meal={plannedOpen} planned={(d.plannedMeals ?? []).filter((p) => p.meal === plannedOpen)} diary={d} memberName={params.self ? null : memberLabel} onClose={() => setPlannedOpen(null)} /> : null}
        </>
      }
    >
      <DestinationSectionNav className="mfp-nutri-sections" />
      <MemberChips context={context} memberId={memberId} onPick={(m) => go({ member: m })} />
      {!params.self && params.member ? <Banner tone="info">{params.member.kind === 'dependent' ? t.diary.dependentBanner(params.member.displayName) : t.diary.otherAdultBanner(params.member.displayName)}</Banner> : null}
      {online ? null : <Banner tone="warning">{t.diary.offlineBanner}</Banner>}
      {dayNav}
      {date !== today ? (
        <Button variant="text" size="sm" onClick={() => go({ date: today })}>
          {t.nutrition.today}
        </Button>
      ) : null}
      {future && (d.plannedMeals ?? []).length === 0 ? (
        <Banner tone="info" actions={<Link to={routes.menu.root()} className="mfp-button mfp-button--text mfp-button--sm">{t.diary.viewMenu}</Link>}>
          {t.diary.noMenuForDay}
        </Banner>
      ) : null}
      {action.error ? (
        <Banner tone="danger" role="alert">
          {commandErrorText(action.error)}
        </Banner>
      ) : null}
      <div className="mfp-nutri-split">
        <div className="mfp-nutri-stack">
          <DaySummary diary={d} params={params} />
        </div>
        <div className="mfp-nutri-stack" aria-label={memberName}>
          {/* Prototype Diario `futuro`: the plan notice heads the meals, with the way to the menu. */}
          {future && (d.plannedMeals ?? []).length > 0 ? (
            <Banner tone="info" icon={<BannerIcon path={CALENDAR_PATH} circle={false} />} actions={<Link to={routes.menu.root()} className="mfp-button mfp-button--secondary">{t.diary.viewMenu}</Link>}>
              {t.diary.plannedBanner}
            </Banner>
          ) : null}
          {meals}
          {/* Restriction notes of the day's items come after the meals (prototype Diario). */}
          {warnings.map((w) => (
            <Banner key={w.key} tone="warning">
              {w.text}
            </Banner>
          ))}
          {canLog && online ? <div className="mfp-nutri-fab-space" /> : null}
        </div>
      </div>
    </Screen>
  );
}
