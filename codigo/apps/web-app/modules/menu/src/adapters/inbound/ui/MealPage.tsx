// Adjust a meal of the menu (prototype Cardapio, states refeicao, refeicaoFlexivel, trocarReceita and duplicarRefeicao):
// change the serving and the flexible ingredients of one person at a time, seeing the effect on their day, swap the dish,
// repeat it on other days or leave it empty. RF-ALI-CARDAPIO-004, -010, -014, -015, -019 and RF-ALI-RESTRICAO-004 C04.

import { ActionDock, Banner, BannerIcon, Button, Checkbox, Dialog, EmptyState, ListItem, Screen, SelectField, Sheet, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useMenuGateway } from '../../../di/menu-dependencies.tsx';
import { dayWith, isManual, portionOf, samePortion, valuesOf, type Portion } from '../../../domain/adjust.ts';
import { isDate, isPastWeek, MEALS, mondayOf, servesMeal, weekDays, type DayTotal, type Dish, type Macros, type Meal, type Member, type MemberRestrictions, type MenuContext, type MenuMeal, type RecipeInfo, type WeeklyMenu } from '../../../domain/menu.ts';
import { RESTRICTIONS } from '../../../domain/reference-names.generated.ts';
import { AmountBars, DayImpact, PeopleChips } from './adjust-view.tsx';
import { DishSheet } from './dish-sheet.tsx';
import { commandErrorText } from './error-text.ts';
import { allergenName, dayLong, dietName, dishNotice, foodPortion, kcalText, listText, mealInText, mealName, memberName, restrictionName, restrictionsOfAll, weekdayInText } from './format.ts';
import { WARNING_PATH } from './icons.tsx';
import { Loading, MenuBar } from './MenuBar.tsx';
import { useMemberUnits } from './menu-view.tsx';
import { t } from './texts.ts';
import { useDishes, useDishInfo, useMenuAction, useMenuContext, useRememberSavedServings, useRestrictions, useTargets, useWeekParams, useWeeklyMenu } from './use-menu.ts';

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

export function MealPage() {
  const [params] = useSearchParams();
  const context = useMenuContext();
  const { today } = useWeekParams();
  const rawDate = params.get('date');
  const date = isDate(rawDate) ? rawDate : today;
  const meal = (MEALS as readonly string[]).includes(params.get('meal') ?? '') ? (params.get('meal') as Meal) : 'lunch';
  const weekStart = mondayOf(date);
  const menu = useWeeklyMenu(context.data, weekStart);
  const back = routes.menu.week(weekStart, date);
  const topBar = <MenuBar title={t.menu.adjustMeal} back={back} />;

  if (context.isPending || (menu.isPending && !!context.data)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <Loading shape="meal" />
      </Screen>
    );
  }
  const current = menu.data?.meals.find((m) => m.date === date && m.meal === meal);
  if (context.isError || menu.isError || !context.data || !menu.data || !context.data.canEdit || isPastWeek(weekStart, today)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="alimentacao" title={context.isError || menu.isError ? t.common.loadError : t.menu.mealNotFound} />
      </Screen>
    );
  }
  if (!current) return <EmptyMeal key={`${date}:${meal}`} context={context.data} menuId={menu.data.menuId} slot={{ date, meal }} back={back} />;
  return <MealEditor key={`${date}:${meal}:${current.recipeId}`} context={context.data} menu={menu.data} meal={current} today={today} back={back} />;
}

/**
 * A recipe picked for a meal: one of other meals or with a restriction of someone at the table asks first
 * (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04).
 */
function useRecipePick(context: MenuContext, meal: Meal, dishes: ReturnType<typeof useDishes>, restrictions: ReturnType<typeof useRestrictions>, onPicked: (recipeId: string) => void) {
  const gateway = useMenuGateway();
  const [confirm, setConfirm] = useState<{ readonly dish: Dish; readonly reasons: string[] } | null>(null);
  const pick = async (picked: Dish) => {
    const known = (list: ReadonlyArray<MemberRestrictions> | undefined) => restrictionsOfAll(context.members, list) !== null;
    // What was not read yet, or failed, is read again: a member whose restrictions are not known is not a member without any.
    const own = (restrictions.isFetching || !known(restrictions.data) ? (await restrictions.refetch({ cancelRefetch: false })).data : restrictions.data) ?? [];
    // The service already says in the list which restrictions the dish conflicts with, whoever they are of.
    const list = dishes.isFetching || !known(own) ? (await dishes.refetch({ cancelRefetch: false })).data : dishes.data;
    const r = list?.find((d) => d.recipeId === picked.recipeId) ?? picked;
    const restricted = !known(own) || own.some((x) => x.diet || x.excludedAllergens.length > 0);
    // The details tell what conflicts, as in "Contém leite (creme de leite)": only a family without restrictions skips them.
    const info = r.warnings.length === 0 && !restricted ? undefined : await (r.itemKind === 'food' ? gateway.getFood : gateway.getRecipe)(context.familyId, r.recipeId).catch(() => undefined);
    // A conflict of the list that the details do not explain still asks first.
    const explained = (code: string) => {
      const [kind, id = ''] = code.split(':');
      return !!info && own.some((x) => context.members.some((m) => m.memberId === x.memberId) && (kind === 'diet' ? x.diet === id && info.notForDiets.includes(id) : x.excludedAllergens.includes(id) && info.allergens.includes(id)));
    };
    const others = dishNotice({ warnings: r.warnings.filter((code) => !explained(code)), meals: [] }, meal, context.members, own);
    const reasons = [
      ...(r.meals.length > 0 && !servesMeal(r, meal) ? [t.menu.incompatibleMeal(r.meals.map(mealInText).join(', '), mealInText(meal))] : []),
      ...restrictionWarnings(info, own, context),
      ...(others ? [others] : []),
      // Always asks when somebody's were not read, saying whose (RN-ALI-RESTRICAO-006, ALI-P-69).
      ...unreadText(context, own),
    ];
    if (reasons.length > 0) setConfirm({ dish: r, reasons });
    else onPicked(r.recipeId);
  };
  const dialog = (
    <Dialog
      open={confirm !== null}
      title={confirm ? t.menu.incompatibleTitle(confirm.dish.name, mealInText(meal)) : ''}
      body={confirm?.reasons.join(' ')}
      onClose={() => setConfirm(null)}
      actions={
        <>
          <Button variant="text" onClick={() => setConfirm(null)}>
            {t.common.cancel}
          </Button>
          <Button
            onClick={() => {
              onPicked(confirm!.dish.recipeId);
              setConfirm(null);
            }}
          >
            {t.menu.useAnyway}
          </Button>
        </>
      }
    />
  );
  return { pick, dialog };
}

/** A meal without a dish (RF-ALI-CARDAPIO-019 C03): the recipe picked goes into the menu, with the amounts of each member. */
function EmptyMeal({ context, menuId, slot, back }: { readonly context: MenuContext; readonly menuId: string; readonly slot: { readonly date: string; readonly meal: Meal }; readonly back: string }) {
  const navigate = useNavigate();
  const gateway = useMenuGateway();
  const snackbar = useSnackbar();
  const action = useMenuAction();
  const dishes = useDishes(context);
  const restrictions = useRestrictions(context, context.members.map((m) => m.memberId));
  const [open, setOpen] = useState(true);
  const { pick, dialog } = useRecipePick(context, slot.meal, dishes, restrictions, (recipeId) => void choose(recipeId));
  const choose = async (recipeId: string) => {
    const done = await action.run(() => gateway.updateMeal(context.familyId, menuId, { ...slot, recipeId }));
    if (!done.ok) return;
    snackbar({ text: t.menu.mealSaved });
    void navigate(back);
  };
  return (
    <Screen centered gap={4} topBar={<MenuBar title={t.menu.adjustMeal} back={back} />}>
      <div className="mfp-nutri-stack">
        <p className="mfp-nutri-note">{`${dayLong(slot.date)} · ${mealName(slot.meal)}`}</p>
        {action.error ? (
          <Banner tone="danger" role="alert">
            {commandErrorText(action.error)}
          </Banner>
        ) : null}
        <EmptyState tone="alimentacao" title={t.menu.noMeal} actions={<Button busy={action.busy} onClick={() => setOpen(true)}>{t.menu.chooseRecipe}</Button>} />
      </div>
      <DishSheet
        title={t.menu.chooseRecipe}
        open={open}
        meal={slot.meal}
        dishes={dishes.data ?? []}
        loading={dishes.isPending}
        onClose={() => setOpen(false)}
        onPick={(r) => {
          setOpen(false);
          void pick(r);
        }}
      />
      {dialog}
    </Screen>
  );
}

/** A change of the dish, or "Voltar ao calculado", as the service would leave the meal and everyone's day. */
interface Recalculated {
  readonly recipeId?: string | undefined;
  readonly recalculate: ReadonlyArray<string>;
  readonly meal: MenuMeal;
  readonly dayTotals: ReadonlyArray<DayTotal>;
}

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
  const [recalculated, setRecalculated] = useState<Recalculated | null>(null);
  /** What was changed, by member: whoever was not touched shows what the menu has, also when it is read again (DIV-207). */
  const [edits, setEdits] = useState<Readonly<Record<string, Portion>>>({});
  const [selected, setSelected] = useState(context.memberId);
  const [sheet, setSheet] = useState<'swap' | 'repeat' | null>(null);
  // Without the list (only its read failed), the last one read here stands; without any, the person adjusts their own
  // amounts (DIV-2583). What is said of restrictions keeps to `context`: nobody was read there.
  const [lastRead, setLastRead] = useState(context.members);
  if (context.members.length > 0 && context.members !== lastRead) setLastRead(context.members);
  const me: Member = { memberId: context.memberId, displayName: '', kind: 'adult' };
  const people = [context.members, lastRead, [me]].find((list) => list.length > 0)!;
  const table = { ...context, members: people };
  const member = people.find((m) => m.memberId === selected) ?? people[0]!;
  const shown = recalculated?.meal ?? meal;
  const swapped = shown.recipeId !== meal.recipeId;

  const dishes = useDishes(context, sheet === 'swap');
  const dish = useDishInfo(context, shown.recipeId, shown.itemKind === 'food');
  const restrictions = useRestrictions(context, context.members.map((m) => m.memberId));
  const targets = useTargets(context, member.memberId);
  const { pick, dialog } = useRecipePick(context, meal.meal, dishes, restrictions, (recipeId) => void ask({ recipeId, recalculate: [] }, []));

  /** Asks the service how the meal would be; `keep` are the members whose changes still count. */
  const ask = async (change: Pick<Recalculated, 'recipeId' | 'recalculate'>, keep: ReadonlyArray<string>) => {
    const { recipeId, recalculate } = change;
    const adjust = { meal: meal.meal, ...(recipeId ? { recipeId } : {}), ...(recalculate.length > 0 ? { recalculate } : {}) };
    const done = await preview.run(() => gateway.previewDay(context.familyId, { date: meal.date, choices: [], adjust }), { reads: true });
    if (!done.ok || !done.value.adjusted) return;
    setRecalculated({ ...change, ...done.value.adjusted });
    setEdits((now) => Object.fromEntries(Object.entries(now).filter(([id]) => keep.includes(id))));
  };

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
    const others = people.map((m) => m.memberId).filter((id) => id !== member.memberId);
    if (isManual(shown, member.memberId)) void ask({ recipeId: recalculated?.recipeId, recalculate: [...(recalculated?.recalculate ?? []), member.memberId] }, others);
    else setEdits((all) => Object.fromEntries(Object.entries(all).filter(([id]) => id !== member.memberId)));
  };

  const save = async () => {
    const edited = people.map((m) => m.memberId).filter(isEdited);
    const servings = edited.filter((id) => portionFor(id).servings !== calculated(id).servings).map((id) => ({ memberId: id, servings: portionFor(id).servings }));
    // With another serving, the flexible ingredients go as they are on screen: the service does not choose others for them.
    const ingredientAmounts = edited.flatMap((id) =>
      Object.entries(portionFor(id).amounts)
        .filter(([foodId, amount]) => portionFor(id).servings !== calculated(id).servings || amount !== calculated(id).amounts[foodId])
        .map(([foodId, amount]) => ({ memberId: id, foodId, amount })),
    );
    const recalculate = recalculated?.recalculate ?? [];
    if (edited.length === 0 && recalculate.length === 0 && !swapped) {
      void navigate(back);
      return;
    }
    const done = await action.run(() =>
      gateway.updateMeal(context.familyId, menuId, {
        date: meal.date,
        meal: meal.meal,
        ...(swapped ? { recipeId: shown.recipeId } : {}),
        ...(servings.length ? { servings } : {}),
        ...(ingredientAmounts.length ? { ingredientAmounts } : {}),
        ...(recalculate.length ? { recalculate } : {}),
      }),
    );
    if (done.ok) {
      if (servings.length || swapped || recalculate.length) remember(context.familyId, menuId, meal, servings, swapped || recalculate.length > 0);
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
      setSheet(null);
      snackbar({ text: (dates.length === 1 ? t.menu.mealRepeated : t.menu.mealRepeatedPlural)(String(dates.length)) });
    }
  };

  // The page shows the allergen conflicts, as the recipe detail (prototype Cardapio, `refeicao`); a diet conflict is
  // asked when the recipe is swapped in (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04).
  const warnings = restrictionWarnings(dish.data, restrictions.data ?? [], context, false);
  const perServing = shown.serving ? t.menu.foodPerServing(foodPortion(shown.serving), kcalText(shown.perServing.kcal)) : t.nutrition.kcalPerServing(kcalText(shown.perServing.kcal));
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
          <h2 className="mfp-menu-dish">{shown.recipeName}</h2>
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
          <AmountBars context={table} meal={shown} portion={portion} portionFor={portionFor} servingNote={servingNote} onChange={(next) => setEdits((all) => ({ ...all, [member.memberId]: next }))} />
          {isEdited(member.memberId) || isManual(shown, member.memberId) ? (
            <Button variant="text" size="sm" busy={preview.busy} onClick={backToCalculated}>
              {t.menu.backToCalculated}
            </Button>
          ) : null}
        </section>
        <ul className="mfp-list">
          <li>
            <ListItem as="button" title={t.menu.swapRecipe} onClick={() => setSheet('swap')} />
          </li>
          <li>
            <ListItem as="button" title={t.menu.repeatOtherDays} onClick={() => setSheet('repeat')} />
          </li>
          <li>
            <ListItem as="button" title={t.menu.leaveEmpty} onClick={() => void clear()} />
          </li>
        </ul>
      </div>
      <DishSheet
        title={t.menu.chooseRecipe}
        open={sheet === 'swap'}
        meal={meal.meal}
        dishes={dishes.data ?? []}
        loading={dishes.isPending}
        onClose={() => setSheet(null)}
        onPick={(r) => {
          setSheet(null);
          void pick(r);
        }}
      />
      {dialog}
      {sheet === 'repeat' ? <RepeatMealSheet meal={meal} today={today} busy={action.busy} onClose={() => setSheet(null)} onRepeat={(dates, into) => void repeat(dates, into)} /> : null}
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
