// Adjust a meal of the menu (prototype Cardapio, states refeicao, refeicaoFlexivel, refeicaoVarios, trocarReceita and
// duplicarRefeicao): change the serving, the items and the flexible ingredients of one person at a time, seeing the effect
// on their day, swap, add or remove items, repeat the meal on other days or leave it empty. RF-ALI-CARDAPIO-004, -010,
// -014, -015, -019, -021 and RF-ALI-RESTRICAO-004 C04 (the search asks, before it hands over what was picked).

import { ActionDock, Banner, BannerIcon, Button, Checkbox, EmptyState, ListItem, Screen, SelectField, Sheet, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import { useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useMenuGateway } from '../../../di/menu-dependencies.tsx';
import { changesOf, changesOn, dayWith, isManual, NO_CHANGES, portionOf, rebased, reworks, samePortion, valuesOf, withChanges, withoutMember, type HandChanges, type Portion } from '../../../domain/adjust.ts';
import { contentOf, isDate, isPastWeek, itemsOf, MEAL_ITEMS_MAX, MEALS, mondayOf, toSend, weekDays, withItems, type DayTotal, type Macros, type Meal, type Member, type MemberRestrictions, type MenuContext, type MenuMeal, type PickedItem, type RecipeInfo, type WeeklyMenu } from '../../../domain/menu.ts';
import { RESTRICTIONS } from '../../../domain/reference-names.generated.ts';
import { AmountBars, DayImpact, PeopleChips } from './adjust-view.tsx';
import { commandErrorText } from './error-text.ts';
import { allergenName, dayLong, dietName, foodPortion, kcalText, listText, mealInText, mealName, mealTitle, memberName, restrictionName, weekdayInText } from './format.ts';
import { WARNING_PATH } from './icons.tsx';
import { Loading, MenuBar } from './MenuBar.tsx';
import { useMemberUnits } from './menu-view.tsx';
import { t } from './texts.ts';
import { useDishInfos, useMenuAction, useMenuContext, usePickedFoods, useRememberSavedServings, useRestrictions, useTargets, useWeekParams, useWeeklyMenu } from './use-menu.ts';

/** RN-ALI-RESTRICAO-006: "Contém leite: atenção à intolerância à lactose de Guilherme", per member who eats the meal. */
export function restrictionWarnings(recipe: RecipeInfo | undefined, restrictions: ReadonlyArray<MemberRestrictions>, context: MenuContext, diets = true): string[] {
  if (!recipe) return [];
  const out: string[] = [];
  for (const r of restrictions) {
    const name = memberName(context.members, r.memberId, '');
    if (name === null) continue;
    for (const allergen of recipe.allergens.filter((a) => r.excludedAllergens.includes(a))) {
      const restriction = RESTRICTIONS.find((x) => r.restrictions.includes(x.id) && (x.allergens as readonly string[]).includes(allergen));
      const sources = recipe.allergenSources?.[allergen];
      const what = sources?.length ? `${allergenName(allergen)} (${sources.join(', ')})` : allergenName(allergen);
      out.push(`${t.nutrition.restrictionWarning(what, restriction ? restrictionName(restriction.id) : allergenName(allergen), name)}.`);
    }
    if (diets && r.diet && recipe.notForDiets.includes(r.diet)) out.push(`${t.diary.dietWarning(dietName(r.diet), name)}.`);
  }
  return out;
}

/** "Não foi possível ler as restrições de Lia.": who was left out of the warnings; empty when everyone was read (ALI-P-68). */
export function unreadText(context: MenuContext, read: ReadonlyArray<MemberRestrictions>): string[] {
  const names = context.members.filter((m) => !read.some((r) => r.memberId === m.memberId)).map((m) => m.displayName);
  return names.length === 0 ? [] : [names.length === 1 ? t.menu.restrictionsUnread(names[0]!) : t.menu.restrictionsUnreadMany(listText(names))];
}

type Slot = Pick<MenuMeal, 'date' | 'meal'>;
/** "Ajustar refeição" of a meal of the menu. */
export const mealPath = ({ date, meal }: Slot) => `${routes.menu.root()}/meal?week=${mondayOf(date)}&date=${date}&meal=${meal}`;
/** "Escolher" of an empty meal: the search of the diary, for this meal (RN-ALI-CARDAPIO-027). */
export const chooseMealPath = (slot: Slot) => routes.foods.forMenu({ ...slot, room: MEAL_ITEMS_MAX, returnTo: mealPath(slot) });

export function MealPage() {
  const [params] = useSearchParams();
  const context = useMenuContext();
  const { today } = useWeekParams();
  const rawDate = params.get('date');
  const date = isDate(rawDate) ? rawDate : today;
  const meal = (MEALS as readonly string[]).includes(params.get('meal') ?? '') ? (params.get('meal') as Meal) : 'lunch';
  const weekStart = mondayOf(date);
  const menu = useWeeklyMenu(context.data, weekStart);
  // From today, back to today: the day may have turned while the meal was being adjusted (RN-ALI-CARDAPIO-028).
  const back = date === today ? routes.menu.root() : routes.menu.week(weekStart, date);
  const topBar = <MenuBar title={t.menu.adjustMeal} back={back} />;

  if (context.isPending || (menu.isPending && !!context.data)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <Loading shape="meal" />
      </Screen>
    );
  }
  const current = menu.data?.meals.find((m) => m.date === date && m.meal === meal);
  if (!context.data || (menu.isError && !menu.data)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void (context.data ? menu.refetch() : context.refetch())}>{t.common.retry}</Button>} />
      </Screen>
    );
  }
  if (!menu.data || !context.data.canEdit || isPastWeek(weekStart, today)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="alimentacao" title={t.menu.mealNotFound} />
      </Screen>
    );
  }
  if (!current) return <EmptyMeal key={`${date}:${meal}`} context={context.data} menuId={menu.data.menuId} slot={{ date, meal }} back={back} />;
  return <MealEditor key={`${date}:${meal}:${current.recipeId}`} context={context.data} menu={menu.data} meal={current} today={today} back={back} />;
}

/** A meal without a dish (RF-ALI-CARDAPIO-019 C03): what was picked goes into the menu, with the amounts of each member. */
function EmptyMeal({ context, menuId, slot, back }: { readonly context: MenuContext; readonly menuId: string; readonly slot: Slot; readonly back: string }) {
  const navigate = useNavigate();
  const gateway = useMenuGateway();
  const snackbar = useSnackbar();
  const action = useMenuAction();
  const choose = async (foods: ReadonlyArray<PickedItem>) => {
    const done = await action.run(() => gateway.updateMeal(context.familyId, menuId, { ...slot, ...contentOf(toSend(withItems([], foods))) }));
    if (!done.ok) return;
    snackbar({ text: t.menu.mealSaved });
    void navigate(back);
  };
  usePickedFoods(true, ({ foods }) => void choose(foods));
  return (
    <Screen centered gap={4} topBar={<MenuBar title={t.menu.adjustMeal} back={back} />}>
      <div className="mfp-nutri-stack">
        <p className="mfp-nutri-note">{`${dayLong(slot.date)} · ${mealName(slot.meal)}`}</p>
        {action.error ? (
          <Banner tone="danger" role="alert">
            {commandErrorText(action.error)}
          </Banner>
        ) : null}
        <EmptyState
          tone="alimentacao"
          title={t.menu.noMeal}
          actions={
            <Button busy={action.busy} onClick={() => void navigate(chooseMealPath(slot))}>
              {t.menu.chooseMeal}
            </Button>
          }
        />
      </div>
    </Screen>
  );
}

/** Other items, or "Voltar ao calculado", as the service would leave the meal and everyone's day. */
interface Recalculated {
  readonly content?: ReturnType<typeof contentOf> | undefined;
  readonly recalculate: ReadonlyArray<string>;
  /** Set by hand before it was asked: `meal` already has it. */
  readonly changes: HandChanges;
  readonly meal: MenuMeal;
  readonly dayTotals: ReadonlyArray<DayTotal>;
}

/** What is not saved yet, while the search is open: it comes back with `draft` in the address (RN-ALI-CARDAPIO-020 e). */
interface Draft {
  readonly key: string;
  readonly recalculated: Recalculated | null;
  readonly edits: Readonly<Record<string, Portion>>;
  readonly selected: string;
}
let draft: Draft | null = null;
onFamilyForgotten(() => void (draft = null));

const NOTHING: Macros = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };

function MealEditor({ context, menu, meal, today, back }: { readonly context: MenuContext; readonly menu: WeeklyMenu; readonly meal: MenuMeal; readonly today: string; readonly back: string }) {
  const navigate = useNavigate();
  const gateway = useMenuGateway();
  const snackbar = useSnackbar();
  const action = useMenuAction();
  const preview = useMenuAction();
  const remember = useRememberSavedServings();
  // The amounts are shown and typed in the member's units, which may arrive after the page opened.
  useMemberUnits();
  const { menuId } = menu;
  const [params] = useSearchParams();
  const draftKey = `${menuId}:${meal.date}:${meal.meal}`;
  const [kept] = useState(() => (params.has('draft') && draft?.key === draftKey ? draft : null));
  const [recalculated, setRecalculated] = useState<Recalculated | null>(kept?.recalculated ?? null);
  /** What was changed, by member: whoever was not touched shows what the menu has, also when it is read again (DIV-207). */
  const [edits, setEdits] = useState<Readonly<Record<string, Portion>>>(kept?.edits ?? {});
  /** What each member had changed by hand since the service was last asked, by key of the portion. */
  const touched = useRef<Readonly<Record<string, ReadonlySet<string>>>>({});
  const [selected, setSelected] = useState(kept?.selected ?? context.memberId);
  const [repeating, setRepeating] = useState(false);
  // Without the list (only its read failed), the last one read here stands; without any, the person adjusts their own
  // amounts (DIV-2583). What is said of restrictions keeps to `context`: nobody was read there.
  const [lastRead, setLastRead] = useState(context.members);
  if (context.members.length > 0 && context.members !== lastRead) setLastRead(context.members);
  const me: Member = { memberId: context.memberId, displayName: '', kind: 'adult' };
  const people = [context.members, lastRead, [me]].find((list) => list.length > 0)!;
  const table = { ...context, members: people };
  const member = people.find((m) => m.memberId === selected) ?? people[0]!;
  const shown = recalculated?.meal ?? meal;
  const items = itemsOf(shown);
  const swapped = !!recalculated?.content;

  const infos = useDishInfos(context, items);
  const restrictions = useRestrictions(context, context.members.map((m) => m.memberId));
  const targets = useTargets(context, member.memberId);

  /** What the service needs besides the meal and the day, in the preview and in the command. */
  const inputOf = ({ content, recalculate, changes: { servings, itemAmounts, ingredientAmounts } }: Omit<Recalculated, 'meal' | 'dayTotals'>) => ({
    ...content,
    ...(servings.length ? { servings } : {}),
    ...(itemAmounts.length ? { itemAmounts } : {}),
    ...(ingredientAmounts.length ? { ingredientAmounts } : {}),
    ...(recalculate.length ? { recalculate } : {}),
  });
  /** Everything set by hand and not saved, on top of what was already sent. */
  const handChanges = (whole: (memberId: string) => boolean = () => false) =>
    people.map((m) => m.memberId).filter(isEdited).reduce((all, id) => withChanges(all, id, changesOf(shown, id, calculated(id), portionFor(id), whole(id))), recalculated?.changes ?? NO_CHANGES);
  /**
   * Asks the service how the meal would be; `left` is what it was not told of. The bars keep moving while it calculates:
   * what changed since is done again on the answer, unless it is another dish (DEC-2770).
   */
  const ask = async (change: Omit<Recalculated, 'meal' | 'dayTotals'>, left: Readonly<Record<string, Portion>>, startOver = false) => {
    touched.current = {};
    const adjust = { meal: meal.meal, ...inputOf(change) };
    const done = await preview.run(() => gateway.previewDay(context.familyId, { date: meal.date, choices: [], adjust }), { reads: true });
    if (!done.ok || !done.value.adjusted) return;
    const answer = done.value.adjusted;
    const byHand = touched.current;
    setRecalculated({ ...change, ...answer });
    setEdits((latest) => {
      const since = startOver ? [] : Object.entries(latest).filter(([id, now]) => !samePortion(now, portionFor(id)));
      return { ...left, ...Object.fromEntries(since.map(([id, now]) => [id, rebased(shown, answer.meal, portionFor(id), now, left[id] ?? portionOf(answer.meal, id), byHand[id] ?? new Set())])) };
    });
  };
  /** Another dish starts over; items that come and go leave what was changed in the others, and the service counts with it. */
  const change = (next: ReadonlyArray<PickedItem>, startOver = false) => {
    const sent = toSend(next);
    void ask(startOver ? { content: contentOf(sent), recalculate: [], changes: NO_CHANGES } : { content: { items: sent }, recalculate: recalculated?.recalculate ?? [], changes: changesOn(handChanges(), shown, sent) }, {}, startOver);
  };
  const search = (swap?: string) => {
    draft = { key: draftKey, recalculated, edits, selected: member.memberId };
    const returnTo = `${mealPath(meal)}&draft=1${swap ? `&swap=${encodeURIComponent(swap)}` : ''}`;
    void navigate(routes.foods.forMenu({ date: meal.date, meal: meal.meal, room: swap ? 1 : MEAL_ITEMS_MAX - items.length, swap: !!swap, returnTo }));
  };
  usePickedFoods(true, ({ foods }) => {
    const swap = params.get('swap');
    if (swap) change(withItems([], items.flatMap<PickedItem>((i) => (i.itemId === swap ? foods : [i]))), items.length === 1);
    else change(withItems(items, foods));
  });

  const calculated = (memberId: string) => portionOf(shown, memberId);
  const portionFor = (memberId: string) => edits[memberId] ?? calculated(memberId);
  const portion = portionFor(member.memberId);
  const isEdited = (memberId: string) => !samePortion(portionFor(memberId), calculated(memberId));
  const dayOf = (totals: ReadonlyArray<DayTotal> | undefined, memberId: string) => totals?.find((x) => x.memberId === memberId && x.date === meal.date)?.values;
  // Without the total of the day (a menu read from an older version), the meal alone still shows what changes.
  const before = dayOf(menu.dayTotals, member.memberId) ?? valuesOf(meal, portionOf(meal, member.memberId));
  const base = dayOf(recalculated?.dayTotals ?? menu.dayTotals, member.memberId) ?? (recalculated ? NOTHING : before);
  const now = dayWith(base, shown, calculated(member.memberId), portion);

  /** RF-ALI-CARDAPIO-015 C06: what is not saved yet is undone here; what is saved, the service calculates again. */
  const backToCalculated = () => {
    const theirs = (all: Readonly<Record<string, Portion>>) => Object.fromEntries(Object.entries(all).filter(([id]) => id !== member.memberId));
    if (isManual(shown, member.memberId)) void ask({ content: recalculated?.content, recalculate: [...new Set([...(recalculated?.recalculate ?? []), member.memberId])], changes: withoutMember(recalculated?.changes ?? NO_CHANGES, member.memberId) }, theirs(edits));
    else setEdits(theirs);
  };

  const save = async () => {
    const edited = people.some((m) => isEdited(m.memberId));
    const recalculate = recalculated?.recalculate ?? [];
    const content = recalculated?.content;
    // One command makes the meal and sets the amounts: where the service works the plate out again, it would count with an
    // amount changed after what is on screen, and give other amounts to the rest of it.
    const again = !!content && 'items' in content && reworks(meal, content.items);
    const changes = handChanges((id) => !!shown.items && (again || recalculate.includes(id)));
    const { servings, itemAmounts } = changes;
    if (!edited && recalculate.length === 0 && !swapped) {
      void navigate(back);
      return;
    }
    const done = await action.run(() =>
      gateway.updateMeal(context.familyId, menuId, {
        date: meal.date,
        meal: meal.meal,
        ...inputOf({ content, recalculate, changes }),
      }),
    );
    if (done.ok) {
      // What is shown before the menu is read again is the serving alone, which says nothing of each item of a plate.
      const known = shown.items ? [] : servings;
      if (servings.length || itemAmounts.length || swapped || recalculate.length) remember(context.familyId, menuId, meal, known, !!shown.items || swapped || recalculate.length > 0);
      draft = null;
      snackbar({ text: t.menu.mealSaved });
      void navigate(back);
    }
  };
  const clear = async () => {
    const done = await action.run(() => gateway.updateMeal(context.familyId, menuId, { date: meal.date, meal: meal.meal }));
    if (done.ok) {
      remember(context.familyId, menuId, meal, [], true);
      snackbar({ text: t.menu.mealCleared });
      void navigate(back);
    }
  };
  const repeat = async (dates: string[], into: Meal) => {
    const done = await action.run(() => gateway.duplicateMeal(context.familyId, menuId, { date: meal.date, meal: meal.meal }, dates.map((d) => ({ date: d, meal: into }))));
    if (done.ok) {
      setRepeating(false);
      snackbar({ text: (dates.length === 1 ? t.menu.mealRepeated : t.menu.mealRepeatedPlural)(String(dates.length)) });
    }
  };

  // The page shows the allergen conflicts, as the recipe detail (prototype Cardapio, `refeicao`); a diet conflict is
  // asked when the recipe is swapped in (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04).
  const warnings = [...new Set(infos.flatMap((info) => restrictionWarnings(info, restrictions.data ?? [], context, false)))];
  const perServing = shown.serving && items.length === 1 ? t.menu.foodPerServing(foodPortion(shown.serving), kcalText(shown.perServing.kcal)) : t.nutrition.kcalPerServing(kcalText(shown.perServing.kcal));
  const hasFlexible = (shown.flexibleIngredients ?? []).length > 0;
  const automatic = !hasFlexible && !!targets.data && !isEdited(member.memberId) && !isManual(shown, member.memberId);
  const servingNote = automatic ? (swapped ? t.menu.servingSuggested : t.menu.servingCalculated) : undefined;
  const error = action.error ?? preview.error;
  return (
    <Screen
      centered
      gap={4}
      topBar={<MenuBar title={t.menu.adjustMeal} back={back} />}
      dock={
        <ActionDock>
          <div className="mfp-nutri-dock">
            <Button busy={action.busy} disabled={preview.busy} onClick={() => void save()}>
              {t.menu.save}
            </Button>
          </div>
        </ActionDock>
      }
    >
      <div className="mfp-nutri-stack">
        <div>
          <h2 className="mfp-menu-dish">{mealTitle(shown)}</h2>
          <p className="mfp-nutri-note">{`${dayLong(meal.date)} · ${mealName(meal.meal)} · ${perServing}`}</p>
        </div>
        {error ? (
          <Banner tone="danger" role="alert">
            {commandErrorText(error)}
          </Banner>
        ) : null}
        {warnings.map((w) => (
          <Banner key={w} tone="warning" icon={<BannerIcon path={WARNING_PATH} circle={false} />}>
            {w}
          </Banner>
        ))}
        {(restrictions.data ? unreadText(context, restrictions.data) : []).map((text) => (
          <Banner
            key="unread"
            tone="warning"
            icon={<BannerIcon path={WARNING_PATH} circle={false} />}
            actions={
              <Button variant="text" busy={restrictions.isFetching} onClick={() => void restrictions.refetch()}>
                {t.common.retry}
              </Button>
            }
          >
            {text}
          </Banner>
        ))}
        <PeopleChips context={table} selected={member.memberId} onSelect={setSelected} />
        <DayImpact key={member.memberId} date={meal.date} member={member} me={context.memberId} before={before} now={now} targets={targets.data ?? null} swapped={swapped} />
        <section className="mfp-nutri-panel mfp-menu-bars" aria-label={t.diary.quantity}>
          <h3>{t.diary.quantity}</h3>
          <AmountBars
            context={table}
            meal={shown}
            portion={portion}
            portionFor={portionFor}
            servingNote={servingNote}
            busy={preview.busy}
            onChange={(next, key) => {
              const id = member.memberId;
              if (key) touched.current = { ...touched.current, [id]: new Set([...(touched.current[id] ?? []), key]) };
              setEdits((all) => ({ ...all, [id]: next }));
            }}
            onSwap={search}
            onRemove={(itemId) => change(items.filter((i) => i.itemId !== itemId))}
          />
          {isEdited(member.memberId) || isManual(shown, member.memberId) ? (
            <Button variant="text" size="sm" busy={preview.busy} onClick={backToCalculated}>
              {t.menu.backToCalculated}
            </Button>
          ) : null}
        </section>
        <ul className="mfp-list">
          {items.length === 1 ? (
            <li>
              <ListItem as="button" title={t.diary.swap} disabled={preview.busy} onClick={() => search(items[0]!.itemId)} />
            </li>
          ) : null}
          <li>
            <ListItem as="button" title={t.menu.addItem} meta={items.length >= MEAL_ITEMS_MAX ? t.menu.mealFull : undefined} disabled={preview.busy || items.length >= MEAL_ITEMS_MAX} onClick={() => search()} />
          </li>
          <li>
            <ListItem as="button" title={t.menu.repeatOtherDays} onClick={() => setRepeating(true)} />
          </li>
          <li>
            <ListItem as="button" title={t.menu.leaveEmpty} onClick={() => void clear()} />
          </li>
        </ul>
      </div>
      {repeating ? <RepeatMealSheet meal={meal} today={today} busy={action.busy} onClose={() => setRepeating(false)} onRepeat={(dates, into) => void repeat(dates, into)} /> : null}
    </Screen>
  );
}

/** "Repetir o almoço de terça em": the meal and the days of the week that receive it (RF-ALI-CARDAPIO-010; the week is not
 * over yet). The meal starts as the same one; into another meal, the same day also counts. */
function RepeatMealSheet(props: { readonly meal: MenuMeal; readonly today: string; readonly busy: boolean; readonly onClose: () => void; readonly onRepeat: (dates: string[], into: Meal) => void }) {
  const [into, setInto] = useState<Meal>(props.meal.meal);
  const days = weekDays(mondayOf(props.meal.date)).filter((d) => d !== props.meal.date || into !== props.meal.meal);
  const [marked, setMarked] = useState<string[]>([]);
  const picked = marked.filter((d) => days.includes(d));
  const toggle = (d: string) => setMarked((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d].sort()));
  return (
    <Sheet
      open
      title={t.menu.repeatMealIn(mealInText(props.meal.meal), weekdayInText(props.meal.date))}
      onClose={props.onClose}
      closeLabel={t.common.close}
      dismissible={!props.busy}
    >
      <div className="mfp-nutri-sheet-body">
        <SelectField label={t.nutrition.meal} value={into} options={MEALS.map((m) => ({ value: m, label: mealName(m) }))} onChange={(e) => setInto(e.target.value as Meal)} />
        {days.map((d) => (
          <Checkbox key={d} label={dayLong(d)} checked={picked.includes(d)} onChange={() => toggle(d)} />
        ))}
        <Button block busy={props.busy} disabled={picked.length === 0} onClick={() => props.onRepeat(picked, into)}>
          {(picked.length <= 1 ? t.menu.repeatInDays : t.menu.repeatInDaysPlural)(String(Math.max(1, picked.length)))}
        </Button>
      </div>
    </Sheet>
  );
}
