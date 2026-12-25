// Adjust a meal of the menu (prototype Cardapio, states refeicao and duplicarRefeicao): swap the recipe, change each
// member's serving and flexible ingredients, repeat it on other days or leave it empty. RF-ALI-CARDAPIO-004, -010, -014
// and RF-ALI-RESTRICAO-004 C04.

import { ActionDock, Banner, BannerIcon, Button, Checkbox, Dialog, EmptyState, Field, ListItem, Screen, SelectField, Sheet, useSnackbar } from '@mfp/ui';
import { routes, withoutThousands } from '@mfp/web-navigation';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useMenuGateway } from '../../../di/menu-dependencies.tsx';
import { isDate, isPastWeek, MEALS, mondayOf, parseAmount, parseServing, servingOf, weekDays, type FlexibleIngredient, type Meal, type MemberRestrictions, type MenuContext, type MenuMeal, type RecipeInfo, type RecipeOption } from '../../../domain/menu.ts';
import { RESTRICTIONS } from '../../../domain/reference-names.generated.ts';
import { commandErrorText } from './error-text.ts';
import { allergenName, dayLong, dietName, ingredientAmount, ingredientQuantity, ingredientUnitName, kcalText, listText, mealInText, mealName, memberName, restrictionName, servingText, storedIngredient, weekdayInText } from './format.ts';
import { SearchIcon, WARNING_PATH } from './icons.tsx';
import { Loading, MenuBar } from './MenuBar.tsx';
import { FamilyMealCard, useMemberUnits } from './menu-view.tsx';
import { t } from './texts.ts';
import { useDishInfo, useMenuAction, useMenuContext, useRememberSavedServings, useRecipeOptions, useRestrictions, useWeekParams, useWeeklyMenu } from './use-menu.ts';

/** RN-ALI-RESTRICAO-006: "Contém leite: atenção à intolerância à lactose de Guilherme", per member who eats the meal. */
export function restrictionWarnings(recipe: RecipeInfo | undefined, restrictions: ReadonlyArray<MemberRestrictions>, context: MenuContext, diets = true): string[] {
  if (!recipe) return [];
  const out: string[] = [];
  for (const r of restrictions) {
    const name = context.members.find((m) => m.memberId === r.memberId)?.displayName ?? r.memberId;
    for (const allergen of recipe.allergens.filter((a) => r.excludedAllergens.includes(a))) {
      const restriction = RESTRICTIONS.find((x) => r.restrictions.includes(x.id) && (x.allergens as readonly string[]).includes(allergen));
      const sources = recipe.allergenSources?.[allergen];
      const what = sources?.length ? `${allergenName(allergen)} (${sources.join(', ')})` : allergenName(allergen);
      out.push(`${t.nutrition.restrictionWarning(what, restriction ? restrictionName(restriction.id) : allergenName(allergen), name)}.`);
    }
    if (diets && r.diet && recipe.notForDiets.includes(r.diet)) out.push(t.diary.dietWarning(dietName(r.diet), name));
  }
  return out;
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
  if (context.isError || menu.isError || !context.data || !menu.data || !current || !context.data.canEdit || isPastWeek(weekStart, today)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="alimentacao" title={context.isError || menu.isError ? t.common.loadError : t.menu.mealNotFound} />
      </Screen>
    );
  }
  return <MealEditor key={`${date}:${meal}:${current.recipeId}`} context={context.data} menuId={menu.data.menuId} meal={current} today={today} back={back} />;
}

function MealEditor({ context, menuId, meal, today, back }: { readonly context: MenuContext; readonly menuId: string; readonly meal: MenuMeal; readonly today: string; readonly back: string }) {
  const navigate = useNavigate();
  const gateway = useMenuGateway();
  const snackbar = useSnackbar();
  const action = useMenuAction();
  const remember = useRememberSavedServings();
  // The amounts are shown and typed in the member's units, which may arrive after the page opened.
  useMemberUnits();
  const [recipeId, setRecipeId] = useState(meal.recipeId);
  const served = () => Object.fromEntries(context.members.map((m) => [m.memberId, servingText(servingOf(meal, m.memberId))]));
  const [texts, setTexts] = useState<Record<string, string>>(served);
  // What was typed for the flexible ingredients, by `amountKey`; the others show what the menu has.
  const [amountTexts, setAmountTexts] = useState<Record<string, string>>({});
  // The menu is read again after a save (the projection lags, DIV-207): a newer serving replaces the field only where
  // the person has not typed, so a late read never overwrites what was typed (revisão do PR 310).
  const seeded = useRef<Record<string, string>>(texts);
  const fresh = served();
  const freshKey = JSON.stringify(fresh);
  useEffect(() => {
    const before = seeded.current;
    seeded.current = fresh;
    // By the members of now: one who came in a later read (a new family's list lags) starts with the serving of the menu.
    setTexts((now) => Object.fromEntries(Object.entries(fresh).map(([id, text]) => [id, now[id] === undefined || now[id] === before[id] ? text : now[id]])));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `freshKey` is the content of `fresh`
  }, [freshKey]);
  const [sheet, setSheet] = useState<'swap' | 'repeat' | null>(null);
  const [confirm, setConfirm] = useState<{ readonly recipe: RecipeOption; readonly reasons: string[] } | null>(null);
  const recipes = useRecipeOptions(context, sheet === 'swap' || recipeId !== meal.recipeId);
  const recipe = useDishInfo(context, recipeId, meal.itemKind === 'food' && recipeId === meal.recipeId);
  const restrictions = useRestrictions(context, context.members.map((m) => m.memberId));
  const chosen = recipes.data?.find((r) => r.recipeId === recipeId);
  const shown: MenuMeal = recipeId === meal.recipeId || !chosen ? meal : { ...meal, itemKind: 'recipe', serving: undefined, flexibleIngredients: undefined, recipeId, recipeName: chosen.name, perServing: { ...meal.perServing, kcal: chosen.kcal } };

  const parsed = Object.fromEntries(Object.entries(texts).map(([id, text]) => [id, parseServing(text)]));
  const flexible = shown.flexibleIngredients ?? [];
  const amounts = flexible.flatMap((i) =>
    i.members.flatMap(({ memberId, amount }) => {
      const text = amountTexts[amountKey(i, memberId)];
      if (text === undefined || text === ingredientQuantity(amount, i.unit)) return [];
      const typed = parseAmount(withoutThousands(text));
      return [{ memberId, foodId: i.foodId, amount: typed === null ? null : storedIngredient(typed, i.unit) }];
    }),
  );
  const changedAmounts = amounts.filter((a) => a.amount !== null) as Array<{ memberId: string; foodId: string; amount: number }>;
  const invalid = Object.values(parsed).some((v) => v === null) || changedAmounts.length < amounts.length;
  const changed = context.members
    .filter((m) => parsed[m.memberId] !== null && parsed[m.memberId] !== servingOf(meal, m.memberId))
    .map((m) => ({ memberId: m.memberId, servings: parsed[m.memberId]! }));

  const save = async () => {
    if (invalid) return;
    if (changed.length === 0 && changedAmounts.length === 0 && recipeId === meal.recipeId) {
      void navigate(back);
      return;
    }
    const done = await action.run(() =>
      gateway.updateMeal(context.familyId, menuId, {
        date: meal.date,
        meal: meal.meal,
        ...(recipeId !== meal.recipeId ? { recipeId } : {}),
        ...(changed.length ? { servings: changed } : {}),
        ...(changedAmounts.length ? { ingredientAmounts: changedAmounts } : {}),
      }),
    );
    if (done.ok) {
      if (changed.length || recipeId !== meal.recipeId) remember(context.familyId, menuId, meal, changed, recipeId !== meal.recipeId);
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

  /** A recipe of other meals or with a restriction of someone at the table asks first (RF-ALI-CARDAPIO-004 C03,
   * RF-ALI-RESTRICAO-004 C04). */
  const pick = async (r: RecipeOption) => {
    setSheet(null);
    const info = await gateway.getRecipe(context.familyId, r.recipeId).catch(() => undefined);
    const reasons = [
      ...(r.meals.length > 0 && !r.meals.includes(meal.meal) ? [t.menu.incompatibleMeal(r.meals.map(mealInText).join(', '), mealInText(meal.meal))] : []),
      ...restrictionWarnings(info, restrictions.data ?? [], context),
    ];
    if (reasons.length > 0) setConfirm({ recipe: r, reasons });
    else setRecipeId(r.recipeId);
  };
  // The page shows the allergen conflicts, as the recipe detail (prototype Cardapio, `refeicao`); a diet conflict is
  // asked when the recipe is swapped in (RF-ALI-CARDAPIO-004 C03, RF-ALI-RESTRICAO-004 C04).
  const warnings = restrictionWarnings(recipe.data, restrictions.data ?? [], context, false);
  return (
    <Screen
      centered
      gap={4}
      topBar={<MenuBar title={t.menu.adjustMeal} back={back} />}
      dock={
        <ActionDock>
          <div className="mfp-nutri-dock">
            <Button busy={action.busy} disabled={invalid} onClick={() => void save()}>
              {t.menu.save}
            </Button>
          </div>
        </ActionDock>
      }
    >
      <div className="mfp-nutri-stack">
        <p className="mfp-nutri-note">{`${dayLong(meal.date)} · ${mealName(meal.meal)}`}</p>
        {action.error ? (
          <Banner tone="danger" role="alert">
            {commandErrorText(action.error)}
          </Banner>
        ) : null}
        <FamilyMealCard meal={shown} context={context} />
        {warnings.map((w) => (
          <Banner key={w} tone="warning" icon={<BannerIcon path={WARNING_PATH} circle={false} />}>
            {w}
          </Banner>
        ))}
        <section className="mfp-nutri-panel" aria-label={t.menu.servings}>
          <h2>{t.menu.servings}</h2>
          <div className="mfp-nutri-fields">
            {context.members.map((m) => {
              const manual = meal.servings.find((s) => s.memberId === m.memberId)?.manual;
              return (
                <Field
                  key={m.memberId}
                  label={memberName(context.members, m.memberId, context.memberId)}
                  inputMode="decimal"
                  value={texts[m.memberId] ?? ''}
                  help={manual ? t.menu.manualServing : undefined}
                  error={parsed[m.memberId] === null ? t.menu.servingsHint : undefined}
                  onChange={(e) => setTexts((s) => ({ ...s, [m.memberId]: e.target.value }))}
                />
              );
            })}
          </div>
          <p className="mfp-nutri-note">{t.menu.servingsHint}</p>
        </section>
        {flexible.length > 0 ? (
          <FlexiblePanel context={context} ingredients={flexible} texts={amountTexts} onChange={(key, text) => setAmountTexts((s) => ({ ...s, [key]: text }))} />
        ) : null}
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
      <SwapSheet
        open={sheet === 'swap'}
        meal={meal.meal}
        recipes={recipes.data ?? []}
        loading={recipes.isPending}
        onClose={() => setSheet(null)}
        onPick={(r) => void pick(r)}
      />
      <Dialog
        open={confirm !== null}
        title={confirm ? t.menu.incompatibleTitle(confirm.recipe.name, mealInText(meal.meal)) : ''}
        body={confirm?.reasons.join(' ')}
        onClose={() => setConfirm(null)}
        actions={
          <>
            <Button variant="text" onClick={() => setConfirm(null)}>
              {t.common.cancel}
            </Button>
            <Button
              onClick={() => {
                setRecipeId(confirm!.recipe.recipeId);
                setConfirm(null);
              }}
            >
              {t.menu.useAnyway}
            </Button>
          </>
        }
      />
      {sheet === 'repeat' ? <RepeatMealSheet meal={meal} today={today} busy={action.busy} onClose={() => setSheet(null)} onRepeat={(dates, into) => void repeat(dates, into)} /> : null}
    </Screen>
  );
}

/** With the unit, so what was typed in grams is never read as ounces when the units change. */
const amountKey = ({ foodId, unit }: FlexibleIngredient, memberId: string) => `${foodId}:${memberId}:${ingredientUnitName(unit)}`;

/** "Ingredientes flexíveis": the recipe's amount, each member's and how much to prepare (RN-ALI-CARDAPIO-018). */
function FlexiblePanel(props: { readonly context: MenuContext; readonly ingredients: ReadonlyArray<FlexibleIngredient>; readonly texts: Readonly<Record<string, string>>; readonly onChange: (key: string, text: string) => void }) {
  const { context, texts } = props;
  const units = [...new Set(props.ingredients.map((i) => ingredientUnitName(i.unit)))];
  return (
    <section className="mfp-nutri-panel" aria-label={t.menu.flexibleIngredients}>
      <h2>{t.menu.flexibleIngredients}</h2>
      <p className="mfp-nutri-note">{t.menu.flexibleHint(listText(units))}</p>
      {props.ingredients.map((i) => {
        // What was not typed keeps its exact amount: 46.25 g shows as 46 and still adds up as 46.25.
        const eaten = i.members.map((m) => {
          const shown = ingredientQuantity(m.amount, i.unit);
          const text = texts[amountKey(i, m.memberId)] ?? shown;
          const typed = parseAmount(withoutThousands(text));
          return { ...m, text, amount: text === shown ? m.amount : typed === null ? null : storedIngredient(typed, i.unit) };
        });
        return (
          <div key={i.foodId} className="mfp-nutri-stack">
            <div>
              <h3>{i.name}</h3>
              <p className="mfp-nutri-note">{t.menu.flexibleInRecipe(ingredientAmount(i.amountPerServing, i.unit))}</p>
            </div>
            <div className="mfp-nutri-members">
              {eaten.map((m) => {
                const name = memberName(context.members, m.memberId, context.memberId);
                return (
                  <Field
                    key={m.memberId}
                    label={name}
                    aria-label={t.menu.flexibleFor(i.name, name, ingredientUnitName(i.unit))}
                    inputMode="decimal"
                    value={m.text}
                    help={m.manual ? t.menu.manualServing : undefined}
                    error={m.amount === null ? t.menu.flexibleInvalid : undefined}
                    onChange={(e) => props.onChange(amountKey(i, m.memberId), e.target.value)}
                  />
                );
              })}
            </div>
            <p className="mfp-nutri-note">{t.menu.flexibleTotal(ingredientAmount(eaten.reduce((sum, m) => sum + (m.amount ?? 0), 0), i.unit))}</p>
          </div>
        );
      })}
    </section>
  );
}

/** "Trocar a receita": any family recipe, the meal's own first (DEC-104 item 5). */
function SwapSheet(props: { readonly open: boolean; readonly meal: Meal; readonly recipes: ReadonlyArray<RecipeOption>; readonly loading: boolean; readonly onClose: () => void; readonly onPick: (recipe: RecipeOption) => void }) {
  const [text, setText] = useState('');
  const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
  const q = norm(text.trim());
  const items = props.recipes
    .filter((r) => q.length < 2 || norm(r.name).includes(q))
    .slice()
    .sort((a, b) => Number(b.meals.includes(props.meal)) - Number(a.meals.includes(props.meal)) || a.name.localeCompare(b.name));
  return (
    <Sheet open={props.open} title={t.menu.chooseRecipe} onClose={props.onClose} closeLabel={t.common.close}>
      <Field type="search" label={t.menu.searchRecipes} hideLabel placeholder={t.menu.searchRecipes} leading={<SearchIcon />} value={text} onChange={(e) => setText(e.target.value)} />
      {props.loading ? <Loading shape="list" what={t.nav.recipes} /> : null}
      <ul className="mfp-list">
        {items.map((r) => (
          <li key={r.recipeId}>
            <ListItem as="button" title={r.name} meta={[r.meals.map(mealName).join(', '), t.nutrition.kcalPerServing(kcalText(r.kcal))].filter(Boolean).join(' · ')} onClick={() => props.onPick(r)} />
          </li>
        ))}
      </ul>
    </Sheet>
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
