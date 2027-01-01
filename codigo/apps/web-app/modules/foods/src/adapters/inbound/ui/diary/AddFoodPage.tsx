// Adicionar alimento (RF-ALI-DIARIO-003, -007, -009, -014 C05, -017): compact summary, the meal, search, the tabs
// Recentes · Favoritos · Escolhidos, family recipes in the search (RF-ALI-DIARIO-005), "+" to choose several and log them at once, "Quanto?" of one item with the
// heart, quick calories and "Cadastrar". Prototype 05-design/telas/3-aprovado/alimentacao/AdicionarAlimento.
// With `menu`, the same screen picks the foods of a meal of the menu and hands them back (RF-ALI-CARDAPIO-021).
// The barcode reader (RF-ALI-DIARIO-004) is a mobile requirement: the web shows no "Código de barras" chip.

import {
  ActionDock,
  Banner,
  BannerIcon,
  Button,
  Chip,
  Dialog,
  EmptyState,
  Field,
  FoodBadge,
  FoodItem,
  IconButton,
  ListItem,
  MacroSplit,
  Screen,
  SelectField,
  Sheet,
  foodItemLinkStyle,
  useSnackbar,
  type FoodItemMacro,
} from '@mfp/ui';
import { routes, withPickedFoods, type PickedFood } from '@mfp/web-navigation';
import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import { MEALS, type FoodDiary, type LogItem, type Meal, type QuickItem, type RecipeHit } from '../../../../domain/diary.ts';
import { changedAmounts, dishAt, dishOfFood, dishOfRecipe, dishValues, withAmounts, type Dish, type IngredientAmount } from '../../../../domain/dish.ts';
import { calorieSplit, hasSplit, type FoodDetail, type FoodSummary, type Macros } from '../../../../domain/food.ts';
import { FactsPanel, isBranded, restrictionOf, sourceLine } from '../food-view.tsx';
import { commandErrorText } from '../error-text.ts';
import { FoodBar, Loading } from '../FoodBar.tsx';
import { foodMacros, foodMeta } from '../FoodsListPage.tsx';
import { allergenName, amount, restrictionName, categoryName, grams, joinNames, lower, nutrientName, nutrientUnit, fieldQuantity, num, percent } from '../format.ts';
import { barcodeLink } from '../BarcodePage.tsx';
import { BarcodeIcon, BoltIcon, PlusIcon as ChipPlusIcon, SearchIcon, WARNING_PATH } from '../icons.tsx';
import { t } from '../texts.ts';
import { useFoodFormsOver } from '../food-draft.ts';
import { errorCode, searchText, useFood, useFoodAction, useFoodSearch, useRecipeHit, useRecipeSearch } from '../use-foods.ts';
import { baseAmountText, kcal, mealName, measureLabel, quantityText } from './diary-format.ts';
import { plainMeasureBase, quantityError, storedQuantity, typedQuantity, useFoodUnits, useUnitsChange } from '../food-units.ts';
import { DaySummaryCompact, dayWith, DishIngredients } from './dish-ingredients.tsx';
import { useMembersRestrictions, useMenuCheck } from './menu-check.tsx';
import { fromMenuParams, menuDay, menuSearchOf, type MenuSearch } from './menu-search.ts';
import { measureOption, parseQuantity, recordableMeasures } from './EditEntryPage.tsx';
import { RestrictionDialog, conflictOf, useRestrictionCheck } from './restriction-check.tsx';
import { useDiaryParams, useFoodDiary, useQuickItems, useRestrictions } from './use-diary.ts';

type Tab = 'recent' | 'favorites' | 'chosen';

/** An item on its way to the diary: what LogFood receives plus what the list shows. */
export interface Chosen {
  readonly key: string;
  readonly kind: 'food' | 'recipe';
  readonly id: string;
  readonly name: string;
  /** Values of one unit of the measure (per `quantity` = 1). */
  readonly unitValues: Macros;
  readonly quantity: number;
  readonly measureId?: string;
  readonly measureName?: string;
  /** Allergens of a recipe (a food's come from GetFood in "Quanto?"). */
  readonly allergens?: readonly string[];
  /** Servings a recipe yields, for its line in "Quanto?". */
  readonly servings?: number;
  /** The ingredients changed or taken out in "Quanto?", for this quantity (RN-ALI-DIARIO-022). */
  readonly ingredientAmounts?: readonly IngredientAmount[];
  /** For the line in "Escolhidos", as in the other tabs: verified seal, weight and fiber of one unit. */
  readonly verified?: boolean;
  readonly unitBase?: { readonly amount: number; readonly unit: 'g' | 'mL' };
  readonly unitFiber?: number;
}

const HeartIcon = ({ filled }: { readonly filled: boolean }) => (
  <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </svg>
);
const PlusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12 5 5 9-10" />
  </svg>
);

const scale = (m: Macros, k: number): Macros => ({ kcal: m.kcal * k, proteinG: m.proteinG * k, carbsG: m.carbsG * k, fatG: m.fatG * k });
const per = (m: Macros, q: number) => scale(m, q > 0 ? 1 / q : 1);

export const chosenFromQuick = (item: QuickItem): Chosen => {
  const q = item.lastQuantity ?? 1;
  return {
    key: `${item.itemKind}#${item.itemId}`,
    kind: item.itemKind,
    id: item.itemId,
    name: item.name,
    unitValues: per(item.values, q),
    quantity: q,
    ...(item.lastMeasureId ? { measureId: item.lastMeasureId } : {}),
    ...(item.measureName ? { measureName: item.measureName } : {}),
    ...(item.verified ? { verified: true } : {}),
    ...(item.baseAmount !== undefined ? { unitBase: { amount: item.baseAmount / q, unit: item.baseUnit ?? 'g' } } : {}),
    ...(item.nutrients?.fiber ? { unitFiber: item.nutrients.fiber / q } : {}),
  };
};

/** A recipe is chosen with 1 serving (RF-ALI-DIARIO-005 C02). */
export const chosenFromRecipe = (item: RecipeHit): Chosen => ({
  key: `recipe#${item.recipeId}`,
  kind: 'recipe',
  id: item.recipeId,
  name: item.name,
  unitValues: item.perServing,
  quantity: 1,
  measureName: 'serving',
  allergens: item.allergens ?? [],
  ...(item.servings ? { servings: item.servings } : {}),
});

export const chosenFromSearch = (item: FoodSummary): Chosen => {
  const base = { key: `food#${item.foodId}`, kind: 'food' as const, id: item.foodId, name: item.name, ...(item.verified ? { verified: true } : {}) };
  if (item.defaultMeasure) {
    const q = item.defaultQuantity ?? 1;
    return { ...base, unitValues: per(item.perDefault, q), quantity: q, measureName: item.defaultMeasure, ...(item.baseAmount !== undefined ? { unitBase: { amount: item.baseAmount / q, unit: item.baseUnit ?? 'g' } } : {}), ...(item.nutrients?.fiber ? { unitFiber: item.nutrients.fiber / q } : {}) };
  }
  // No measure: grams (or milliliters) of the base amount.
  const universal = item.baseUnit === 'mL' ? 'milliliter' : 'gram';
  const amount = item.baseAmount ?? 100;
  return { ...base, unitValues: per(item.perDefault, amount), quantity: amount, measureId: universal, measureName: universal };
};

/** A food found by its code opens with its default measure, else in grams (mL) of 100 (DEC-741). */
export const chosenFromFood = (food: FoodDetail): Chosen => {
  const base = { key: `food#${food.foodId}`, kind: 'food' as const, id: food.foodId, name: food.name };
  const measure = food.measures.find((m) => m.measureId === food.defaultMeasureId);
  if (measure) return { ...base, unitValues: scale(food.per100, measure.baseAmount / 100), quantity: 1, measureId: measure.measureId, measureName: measure.name ?? measure.kind };
  const universal = food.state === 'liquid' ? 'milliliter' : 'gram';
  return { ...base, unitValues: scale(food.per100, 1 / 100), quantity: 100, measureId: universal, measureName: universal };
};

const toLogItem = (c: Chosen): LogItem => ({
  ...(c.kind === 'food' ? { kind: 'food', foodId: c.id, quantity: c.quantity, ...(c.measureId ? { measureId: c.measureId } : {}) } : { kind: 'recipe', recipeId: c.id, quantity: c.quantity }),
  ...(c.ingredientAmounts ? { ingredientAmounts: c.ingredientAmounts } : {}),
});

const toPicked = (c: Chosen): PickedFood => ({ itemKind: c.kind, itemId: c.id, name: c.name, quantity: c.quantity, ...(c.kind === 'food' && c.measureId ? { measureId: c.measureId } : {}) });

/** What was chosen for the menu, kept while "Código de barras" or "Cadastrar" is open over the search. */
let kept: { readonly address: string; readonly chosen: readonly Chosen[] } | null = null;
onFamilyForgotten(() => void (kept = null));
const addressOf = (menu: MenuSearch) => routes.foods.forMenu(menu);

const quickMeta = (item: QuickItem) => {
  const q = item.lastQuantity ?? 1;
  const parts = [quantityText(q, item.measureName)];
  if (item.baseAmount !== undefined && !plainMeasureBase(item.measureName)) parts.push(baseAmountText(item.baseAmount, item.baseUnit ?? 'g'));
  parts.push(`${kcal(item.values.kcal)} kcal`);
  return parts.join(' · ');
};

/** Scrolls the area that holds `el` back to its top (the screen body, or the page). */
function scrollToTop(el: HTMLElement | null) {
  for (let e = el?.parentElement; e; e = e.parentElement) {
    if (e.scrollTop > 0) {
      e.scrollTop = 0;
      return;
    }
  }
  if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
}

/** Macros of a line, with fiber when the food has it, as the prototype and the food list draw it. */
const macrosOf = (m: Macros, fiber?: number): FoodItemMacro[] => [
  { kind: 'carbs', text: t.foods.carbsShort(num(m.carbsG, 0)) },
  { kind: 'protein', text: t.foods.proteinShort(num(m.proteinG, 0)) },
  { kind: 'fat', text: t.foods.fatShort(num(m.fatG, 0)) },
  ...(fiber ? [{ text: `${nutrientName('fiber')} ${num(fiber, 0)} ${nutrientUnit('fiber')}` }] : []),
];

/** The search for a meal of the menu; only who plans the menu picks foods for it. */
export function AddFoodForMenuPage() {
  const [params] = useSearchParams();
  const { context } = useDiaryParams();
  const menu = menuSearchOf(params);
  if (!menu || context?.canEdit === false) return <Navigate to={menu?.returnTo ?? routes.menu.root()} replace />;
  return <AddFoodPage menu={menu} />;
}

export function AddFoodPage({ menu }: { readonly menu?: MenuSearch } = {}) {
  useFoodFormsOver();
  const params = useDiaryParams();
  const { context, memberId, date, meal: initialMeal } = params;
  const navigate = useNavigate();
  const gateway = useFoodsGateway();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  /** For what goes on after its screen was left: its wait and its error are not of the screen now open. */
  const behind = useFoodAction();
  const diary = useFoodDiary(menu ? undefined : context?.familyId, memberId, date);
  const quick = useQuickItems(context?.familyId, memberId);
  // Read here so that "Quanto?" and "Registrar N itens" have it at hand.
  useRestrictions(context?.familyId, memberId);
  useFoodUnits();
  const [meal, setMeal] = useState<Meal>(menu?.meal ?? initialMeal);
  const [text, setText] = useState('');
  const search = useFoodSearch(context, text, '');
  const recipes = useRecipeSearch(context, text);
  const [searchParams, setSearchParams] = useSearchParams();
  const fromRecipe = useRecipeHit(context, searchParams.get('recipe') ?? '');
  const fromCode = useFood(context, searchParams.get('food') ?? '');
  const createdFood = useFood(context, searchParams.get('createdFood') ?? '');
  const createdRecipe = useRecipeHit(context, searchParams.get('createdRecipe') ?? '');
  const [tab, setTab] = useState<Tab>('recent');
  const tabsRef = useRef<HTMLDivElement>(null);
  const [chosen, setChosen] = useState<readonly Chosen[]>(() => (menu && kept?.address === addressOf(menu) ? kept.chosen : []));
  useEffect(() => void (kept = null), []);
  const latest = useRef(chosen);
  latest.current = chosen;
  /** Each "Registrar" still without an answer: what it logs, and what goes back to "Escolhidos" if it fails. */
  const trips = useRef(new Set<{ readonly keys: ReadonlySet<string>; back: readonly Chosen[] }>());
  const [detail, setDetail] = useState<Chosen | null>(null);
  const shown = useRef(detail);
  shown.current = detail;
  const [createOpen, setCreateOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const left = useRef(false);
  useEffect(() => {
    left.current = false;
    return () => void (left.current = true);
  }, []);
  const memberName = params.member?.displayName ?? context?.memberNames[memberId] ?? '';
  const check = useRestrictionCheck(context, memberId, memberName);
  const menuCheck = useMenuCheck(context, meal);
  const { cancel: cancelCheck } = menu ? menuCheck : check;
  const { leave: leaveCheck } = check;
  const forMenu = !!menu;
  // What was asked to be logged changed: the answer still on its way is not about it any more. `toggle` and "Escolher" do the same.
  useEffect(() => cancelCheck(), [cancelCheck, meal, date, memberId]);
  // Opening an item leaves the list: a "Registrar N itens" still reading goes on by itself (RN-ALI-DIARIO-024).
  useEffect(() => (forMenu ? cancelCheck() : leaveCheck()), [forMenu, cancelCheck, leaveCheck, detail]);
  const diaryLink = menu ? menu.returnTo : `${routes.diary.root()}${params.query()}`;
  const createLink = (root: string) => `${root}/new${menu ? `?${new URLSearchParams(fromMenuParams(searchParams))}` : params.onward({ from: 'diary', meal })}`;
  /** Opens a screen that comes back here. */
  const goOver = (link: string) => {
    if (menu) kept = { address: addressOf(menu), chosen };
    void navigate(link);
  };
  const leave = () => void navigate(diaryLink, { replace: !!menu });
  // Opened from a recipe ("Registrar no diário"): its "Quanto?" opens with 1 serving.
  useEffect(() => {
    if (!fromRecipe.data) return;
    setDetail(chosenFromRecipe(fromRecipe.data));
    setSearchParams((p) => {
      p.delete('recipe');
      return p;
    }, { replace: true });
  }, [fromRecipe.data, setSearchParams]);
  // Back from "Digitar o código" with the food found: its "Quanto?" (RF-ALI-DIARIO-004 C03).
  useEffect(() => {
    if (!fromCode.data) return;
    setDetail(chosenFromFood(fromCode.data));
    setSearchParams((p) => {
      p.delete('food');
      return p;
    }, { replace: true });
  }, [fromCode.data, setSearchParams]);

  // Back from "Cadastrar": the search shows the new item (RF-ALI-DIARIO-003 C04).
  const createdName = createdFood.data?.name ?? createdRecipe.data?.name;
  useEffect(() => {
    if (!createdName) return;
    setText(createdName);
    setSearchParams((p) => {
      p.delete('createdFood');
      p.delete('createdRecipe');
      return p;
    }, { replace: true });
  }, [createdName, setSearchParams]);

  const back = () => (chosen.length > 0 ? setDiscardOpen(true) : leave());
  const title = menu ? t.addFood.addTo(lower(mealName(meal))) : t.addFood.title;
  const topBar = (
    <header className="mfp-top-bar mfp-top-bar--large mfp-top-bar--centered">
      <IconButton label={t.common.back} variant="outline" onClick={back}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </IconButton>
      <div className="mfp-top-bar__titles">
        <p className="mfp-top-bar__overline">{menu ? t.addFood.menuOverline(menuDay(menu.date)) : t.addFood.overline(mealName(meal))}</p>
        <h1 className="mfp-top-bar__title">{title}</h1>
      </div>
    </header>
  );
  if (!context || (!menu && !diary.data)) {
    return (
      <Screen centered gap={4} topBar={<FoodBar title={title} back={diaryLink} />}>
        {diary.isError ? <EmptyState role="alert" tone="danger" title={t.common.loadError} /> : <Loading />}
      </Screen>
    );
  }

  const isChosen = (key: string) => chosen.some((c) => c.key === key);
  /** The meal of the menu has no room for one more (RN-ALI-CARDAPIO-026); a swap changes the one picked. */
  const full = !!menu && !menu.swap && chosen.length >= menu.room;
  const withItem = (list: readonly Chosen[], c: Chosen) => (list.some((x) => x.key === c.key) ? list.map((x) => (x.key === c.key ? c : x)) : menu?.swap ? [c] : [...list, c]);
  const toggle = (c: Chosen) => {
    cancelCheck();
    setChosen((list) => (list.some((x) => x.key === c.key) ? list.filter((x) => x.key !== c.key) : withItem(list, c)));
  };
  const use = (items: readonly Chosen[]) => void navigate(diaryLink, { replace: true, state: withPickedFoods({ date: menu!.date, meal, foods: items.map(toPicked) }) });
  const favorites = new Set((quick.data?.favorites ?? []).map((f) => `${f.itemKind}#${f.itemId}`));

  const logged = (count: number, name: string | null) => {
    snackbar({
      text: name ? t.addFood.loggedOne(name, lower(mealName(meal))) : t.addFood.loggedCount(String(count), lower(mealName(meal))),
      action: { label: t.addFood.viewDiary, onAction: () => void navigate(diaryLink) },
    });
  };
  /**
   * What is on its way to the diary. With `hide` it leaves "Escolhidos", not to be logged again nor discarded. If it
   * fails it goes back, unless the same item entered the diary meanwhile; with another log of it on its way, that one decides.
   */
  const sendOff = (items: readonly Chosen[], hide: boolean) => {
    const keys = new Set(items.map((i) => i.key));
    const back = hide ? latest.current.filter((c) => keys.has(c.key)) : [];
    const trip = { keys, back };
    trips.current.add(trip);
    if (back.length > 0) setChosen((list) => list.filter((c) => !back.includes(c)));
    return {
      entered: () => {
        trips.current.delete(trip);
        for (const other of trips.current) other.back = other.back.filter((c) => !keys.has(c.key));
      },
      failed: () => {
        trips.current.delete(trip);
        const now = trip.back.filter((c) => {
          const other = [...trips.current].find((o) => o.keys.has(c.key));
          if (other && !other.back.some((x) => x.key === c.key)) other.back = [...other.back, c];
          return !other;
        });
        if (now.length > 0) setChosen((list) => [...list, ...now.filter((c) => !list.some((x) => x.key === c.key))]);
      },
    };
  };
  const send = (items: readonly Chosen[], by = action) => by.run(() => gateway.logFood(context.familyId, { memberId, date, meal, items: items.map(toLogItem) }));
  const notLogged = (items: readonly Chosen[]) =>
    snackbar({ text: items.length === 1 ? t.addFood.notLogged(items[0]!.name) : t.addFood.notLoggedCount(String(items.length)) });
  const log = async (items: readonly Chosen[]) => {
    const from = shown.current;
    const gone = () => left.current || shown.current !== from;
    const trip = sendOff(items, !!from);
    const result = await send(items);
    if (!result) {
      trip.failed();
      // Who stayed reads the error on the screen.
      if (gone()) {
        action.setError(undefined);
        notLogged(items);
      }
      return;
    }
    trip.entered();
    if (!from) setChosen((list) => list.filter((c) => !items.some((i) => i.key === c.key)));
    logged(items.length, items.length === 1 ? items[0]!.name : null);
    if (gone()) return;
    setDetail(null);
    // Prototype AdicionarAlimento `registrado`: the person stays here to add more; "Ver diário" in the snackbar goes back.
    setTab('recent');
    // Back to the top, where the day's summary already counts what was just logged.
    scrollToTop(tabsRef.current);
  };

  /** "Registrar" was tapped and the screen left before its reads arrived: it goes on by itself (RN-ALI-DIARIO-024). */
  const finish = async (items: readonly Chosen[]) => {
    const trip = sendOff(items, true);
    // The closing screen drops its own reads first; one shared with them would be dropped too.
    await new Promise((resolve) => setTimeout(resolve));
    try {
      if ((await check.conflictsOf(items)).length > 0) {
        trip.failed();
        return snackbar({ text: items.length === 1 ? t.addFood.notLoggedRestriction(items[0]!.name) : t.addFood.notLoggedRestrictionCount(String(items.length)) });
      }
    } catch {
      trip.failed();
      return notLogged(items);
    }
    if (!(await send(items, behind))) {
      trip.failed();
      return notLogged(items);
    }
    trip.entered();
    logged(items.length, items.length === 1 ? items[0]!.name : null);
  };

  /* ------------------------------------------------------------------------------------- summary */
  const summary = diary.data ? <DaySummaryCompact diary={diary.data} /> : null;

  /* --------------------------------------------------------------------------------------- lists */
  const chooseButton = (c: Chosen) => {
    const on = isChosen(c.key);
    return (
      <IconButton className="mfp-food-item__action" label={on ? t.addFood.unchoose(c.name) : t.addFood.choose(c.name)} aria-pressed={on} disabled={full && !on} variant={on ? 'filled' : 'tonal'} onClick={() => toggle(c)}>
        {on ? <CheckIcon /> : <PlusIcon />}
      </IconButton>
    );
  };
  const quickRow = (item: QuickItem) => {
    const c = chosenFromQuick(item);
    const badges = (
      <>
        {item.verified ? <FoodBadge kind="verified">{t.foods.verified}</FoodBadge> : null}
        {item.itemKind === 'recipe' ? <FoodBadge kind="recipe">{t.nutrition.recipe}</FoodBadge> : null}
        {favorites.has(c.key) ? <FoodBadge kind="favorite">{t.nutrition.favorite}</FoodBadge> : null}
      </>
    );
    return (
      <FoodItem
        key={c.key}
        name={item.name}
        meta={quickMeta(item)}
        badges={badges}
        macrosLabel={t.nutrition.macros}
        macros={macrosOf(item.values, item.nutrients?.fiber)}
        selected={isChosen(c.key)}
        link={(content) => (
          <button type="button" style={{ ...foodItemLinkStyle, background: 'none', border: 0, padding: 0, font: 'inherit', textAlign: 'start', cursor: 'pointer' }} onClick={() => setDetail(chosen.find((x) => x.key === c.key) ?? c)}>
            {content}
          </button>
        )}
        action={chooseButton(chosen.find((x) => x.key === c.key) ?? c)}
      />
    );
  };
  const searchRow = (item: FoodSummary) => {
    const c = chosenFromSearch(item);
    return (
      <FoodItem
        key={c.key}
        name={item.name}
        meta={foodMeta(item)}
        badges={
          <>
            {item.verified ? <FoodBadge kind="verified">{t.foods.verified}</FoodBadge> : null}
            {favorites.has(c.key) ? <FoodBadge kind="favorite">{t.nutrition.favorite}</FoodBadge> : null}
          </>
        }
        macrosLabel={t.nutrition.macros}
        macros={foodMacros(item)}
        selected={isChosen(c.key)}
        link={(content) => (
          <button type="button" style={{ ...foodItemLinkStyle, background: 'none', border: 0, padding: 0, font: 'inherit', textAlign: 'start', cursor: 'pointer' }} onClick={() => setDetail(chosen.find((x) => x.key === c.key) ?? c)}>
            {content}
          </button>
        )}
        action={chooseButton(chosen.find((x) => x.key === c.key) ?? c)}
      />
    );
  };

  const recipeRow = (item: RecipeHit) => {
    const c = chosenFromRecipe(item);
    const current = chosen.find((x) => x.key === c.key) ?? c;
    return (
      <FoodItem
        key={c.key}
        name={item.name}
        meta={`${num(1)} ${t.nutrition.serving} · ${kcal(item.perServing.kcal)} kcal`}
        badges={<FoodBadge kind="recipe">{t.nutrition.recipe}</FoodBadge>}
        macrosLabel={t.nutrition.macros}
        macros={macrosOf(item.perServing)}
        selected={isChosen(c.key)}
        link={(content) => (
          <button type="button" style={{ ...foodItemLinkStyle, background: 'none', border: 0, padding: 0, font: 'inherit', textAlign: 'start', cursor: 'pointer' }} onClick={() => setDetail(current)}>
            {content}
          </button>
        )}
        action={chooseButton(current)}
      />
    );
  };

  const searching = searchText(text) !== '';
  let list;
  if (searching) {
    // DEC-742: in each group, the family's favorites come first, then the order of the search (by name).
    const favFirst = <T,>(list: readonly T[], key: (x: T) => string) => [...list.filter((x) => favorites.has(key(x))), ...list.filter((x) => !favorites.has(key(x)))];
    const items = favFirst(search.data?.items ?? [], (i) => chosenFromSearch(i).key);
    const recipeItems = favFirst(recipes.data?.items ?? [], (r) => chosenFromRecipe(r).key);
    list =
      search.isPending ? (
        <Loading />
      ) : items.length === 0 && recipeItems.length === 0 ? (
        <EmptyState
          title={t.addFood.nothingFound(text.trim())}
          body={t.addFood.nothingFoundBody}
          tone="alimentacao"
          illustration={<SearchIcon />}
          actions={
            context.canEdit ? (
              <>
                <Button onClick={() => goOver(createLink(routes.foods.root()))}>{t.foods.createFood}</Button>
                <Button variant="outline" onClick={() => goOver(createLink(routes.recipes.root()))}>{t.addFood.createRecipe}</Button>
              </>
            ) : undefined
          }
        />
      ) : (
        <>
          {recipeItems.length > 0 || items.some((i) => i.source === 'family') ? (
            <>
              <p className="mfp-nutri-group">{t.foods.fromFamily}</p>
              <div className="mfp-nutri-stack">
                {recipeItems.map(recipeRow)}
                {items.filter((i) => i.source === 'family').map(searchRow)}
              </div>
            </>
          ) : null}
          {items.some((i) => i.source === 'base') ? (
            <>
              <p className="mfp-nutri-group">{t.foods.baseCatalog}</p>
              <div className="mfp-nutri-stack">{items.filter((i) => i.source === 'base').map(searchRow)}</div>
            </>
          ) : null}
        </>
      );
  } else if (tab === 'chosen') {
    const total = chosen.reduce((a, c) => a + c.unitValues.kcal * c.quantity, 0);
    const chosenMeta = (c: Chosen) => {
      const parts = [quantityText(c.quantity, c.measureName)];
      if (c.unitBase && !plainMeasureBase(c.measureName)) parts.push(baseAmountText(c.unitBase.amount * c.quantity, c.unitBase.unit));
      parts.push(`${kcal(c.unitValues.kcal * c.quantity)} kcal`);
      return parts.join(' · ');
    };
    // Prototype AdicionarAlimento `escolhidos`: the lines as in the other tabs, the summary under them.
    list = (
      <>
        <div className="mfp-nutri-stack">
          {chosen.map((c) => (
            <FoodItem
              key={c.key}
              name={c.name}
              meta={chosenMeta(c)}
              badges={
                <>
                  {c.verified ? <FoodBadge kind="verified">{t.foods.verified}</FoodBadge> : null}
                  {c.kind === 'recipe' ? <FoodBadge kind="recipe">{t.nutrition.recipe}</FoodBadge> : null}
                  {favorites.has(c.key) ? <FoodBadge kind="favorite">{t.nutrition.favorite}</FoodBadge> : null}
                </>
              }
              macrosLabel={t.nutrition.macros}
              macros={macrosOf(scale(c.unitValues, c.quantity), c.unitFiber === undefined ? undefined : c.unitFiber * c.quantity)}
              selected
              link={(content) => (
                <button type="button" style={{ ...foodItemLinkStyle, background: 'none', border: 0, padding: 0, font: 'inherit', textAlign: 'start', cursor: 'pointer' }} onClick={() => setDetail(c)}>
                  {content}
                </button>
              )}
              action={chooseButton(c)}
            />
          ))}
        </div>
        <p className="mfp-nutri-note">{menu
            ? chosen.length === 1
              ? t.addFood.startingSummaryOne(kcal(total))
              : t.addFood.startingSummary(String(chosen.length), kcal(total))
            : chosen.length === 1
              ? t.addFood.chosenSummaryOne(kcal(total))
              : t.addFood.chosenSummary(String(chosen.length), kcal(total))}</p>
      </>
    );
  } else {
    const items = (tab === 'recent' ? quick.data?.recent : quick.data?.favorites) ?? [];
    list = quick.isPending ? (
      <Loading />
    ) : (
      <>
        {/* Prototype: the group title only on Recentes; Favoritos goes straight to the list. */}
        {tab === 'recent' ? <p className="mfp-nutri-group">{t.addFood.tabRecent}</p> : null}
        <div className="mfp-nutri-stack">{items.map(quickRow)}</div>
      </>
    );
  }

  const tabs = (
    <div ref={tabsRef} className="mfp-tabs" role="tablist" aria-label={title}>
      {(['recent', 'favorites', 'chosen'] as const).map((id) => (
        <button key={id} type="button" role="tab" className="mfp-tabs__tab" aria-selected={tab === id} onClick={() => { setTab(id); setText(''); }}>
          {id === 'recent' ? t.addFood.tabRecent : id === 'favorites' ? t.addFood.tabFavorites : chosen.length > 0 ? t.addFood.tabChosenCount(String(chosen.length)) : t.addFood.tabChosen}
        </button>
      ))}
    </div>
  );

  const dock =
    chosen.length > 0 ? (
      <ActionDock className="mfp-nutri-action-dock">
        {menu ? (
          <Button size="lg" busy={menuCheck.reading} onClick={() => void menuCheck.ask(chosen, () => use(chosen))}>
            {chosen.length === 1 ? t.addFood.addCountOne : t.addFood.addCount(String(chosen.length))}
          </Button>
        ) : (
          <Button size="lg" busy={action.busy || check.reading} onClick={() => void check.ask(chosen, () => void log(chosen), () => void finish(chosen))}>
            {chosen.length === 1 ? t.addFood.logCountOne : t.addFood.logCount(String(chosen.length))}
          </Button>
        )}
      </ActionDock>
    ) : undefined;

  if (detail) {
    return (
      <HowMuchScreen
        key={detail.key}
        item={detail}
        meal={meal}
        diary={diary.data}
        {...(menu ? { menu: { search: menu, check: menuCheck, full: full && !isChosen(detail.key) } } : {})}
        memberName={memberName}
        favorite={favorites.has(detail.key)}
        busy={action.busy}
        error={action.error}
        onFavorite={(on) => void action.run(() => gateway.setFavoriteItem(context.familyId, memberId, detail.kind, detail.id, on))}
        onChoose={(c) => {
          cancelCheck();
          setChosen((list) => withItem(list, c));
          setDetail(null);
        }}
        onLog={(c) => {
          if (!menu) return void log([c]);
          const items = withItem(chosen, c);
          void menuCheck.ask(items, () => use(items));
        }}
        onLeave={(c) => void finish([c])}
        onClose={() => setDetail(null)}
      />
    );
  }

  return (
    <Screen
      className="mfp-nutri-screen"
      centered
      gap={4}
      topBar={topBar}
      dock={dock}
      overlays={
        <>
          {menu ? menuCheck.dialog : check.dialog}
          <Sheet open={createOpen} title={t.addFood.createWhat} onClose={() => setCreateOpen(false)} closeLabel={t.common.close}>
            <ul className="mfp-list">
              <li>
                <ListItem as="button" leading={<ChipPlusIcon />} title={t.addFood.newFood} meta={t.addFood.newFoodHint} onClick={() => goOver(createLink(routes.foods.root()))} />
              </li>
              <li>
                <ListItem as="button" leading={<ChipPlusIcon />} title={t.addFood.newRecipe} meta={t.addFood.newRecipeHint} onClick={() => goOver(createLink(routes.recipes.root()))} />
              </li>
            </ul>
          </Sheet>
          <Dialog
            open={discardOpen}
            alert
            title={chosen.length === 1 ? t.addFood.discardTitleOne : t.addFood.discardTitle(String(chosen.length))}
            {...(menu ? {} : { body: chosen.length === 1 ? t.addFood.discardBodyOne(chosen[0]!.name) : t.addFood.discardBody(joinNames(chosen.map((c) => c.name))) })}
            onClose={() => setDiscardOpen(false)}
            actions={
              <>
                <Button variant="text" onClick={() => setDiscardOpen(false)}>
                  {t.addFood.keepChoosing}
                </Button>
                {/* Prototype `descartar`: the chosen items are not logged yet, so leaving is not a destructive action. */}
                <Button
                  onClick={() => {
                    // Discarding takes back a "Registrar" still on its way.
                    cancelCheck();
                    leave();
                  }}
                >
                  {t.addFood.discard}
                </Button>
              </>
            }
          />
        </>
      }
    >
      {summary}
      {menu ? null : <SelectField label={t.nutrition.meal} value={meal} onChange={(e) => setMeal(e.target.value as Meal)} options={MEALS.map((m) => ({ value: m, label: mealName(m) }))} />}
      <Field label={t.addFood.searchPlaceholder} hideLabel type="search" placeholder={t.addFood.searchPlaceholder} leading={<SearchIcon />} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="mfp-nutri-chips">
        <Chip mode="action" icon={<BarcodeIcon />} onClick={() => goOver(barcodeLink(menu ? fromMenuParams(searchParams) : Object.fromEntries(new URLSearchParams(params.onward({ meal })))))}>
          {t.addFood.barcode}
        </Chip>
        {menu ? null : <Chip mode="action" icon={<BoltIcon />} onClick={() => void navigate(`${routes.diary.root()}/quick${params.onward({ meal })}`)}>{t.addFood.quickCalories}</Chip>}
        {context.canEdit ? <Chip mode="action" icon={<ChipPlusIcon />} onClick={() => setCreateOpen(true)}>{t.addFood.create}</Chip> : null}
      </div>
      {full ? <Banner>{t.menu.mealFull}</Banner> : null}
      {check.unread || menuCheck.unread ? (
        <Banner tone="danger" role="alert">
          {t.common.loadError}
        </Banner>
      ) : null}
      {action.error && !detail ? (
        <Banner tone="danger" role="alert">
          {commandErrorText(action.error)}
        </Banner>
      ) : null}
      {tabs}
      {list}
    </Screen>
  );
}

/* ------------------------------------------------------------------------------------------ Quanto? */

function HowMuchScreen(props: {
  readonly item: Chosen;
  readonly meal: Meal;
  readonly diary: FoodDiary | undefined;
  /** For a meal of the menu: the starting portion, checked against everyone's restrictions by the search. */
  readonly menu?: { readonly search: MenuSearch; readonly check: ReturnType<typeof useMenuCheck>; readonly full: boolean };
  readonly memberName: string;
  readonly favorite: boolean;
  readonly busy: boolean;
  readonly error: string | undefined;
  readonly onFavorite: (on: boolean) => void;
  readonly onChoose: (c: Chosen) => void;
  readonly onLog: (c: Chosen) => void;
  /** Left after "Registrar", with the reads on their way. */
  readonly onLeave: (c: Chosen) => void;
  readonly onClose: () => void;
}) {
  const { item, memberName, menu } = props;
  const { context, memberId } = useDiaryParams();
  const own = useRestrictions(context?.familyId, memberId);
  const everyone = useMembersRestrictions(menu ? context : null);
  const food = useFood(item.kind === 'food' ? context : null, item.kind === 'food' ? item.id : '');
  // The search brings a recipe without its ingredients.
  const recipe = useRecipeHit(item.kind === 'recipe' ? context : null, item.kind === 'recipe' ? item.id : '');
  const measures = food.data ? recordableMeasures(food.data) : [];
  const unit = food.data?.state === 'liquid' ? 'mL' : 'g';
  const initialMeasure = item.measureId ?? measures.find((m) => m.name === item.measureName || m.kind === item.measureName)?.measureId ?? food.data?.defaultMeasureId ?? measures[0]?.measureId ?? '';
  const [measureId, setMeasureId] = useState<string>('');
  // Grams and millilitres are typed in oz and fl oz in US, and kept in g and mL (RN-ALI-ALIMENTO-011).
  const initialText = fieldQuantity(typedQuantity(item.quantity, item.measureId ?? item.measureName));
  const [quantity, setQuantity] = useState(initialText);
  const [confirm, setConfirm] = useState(false);
  const chosenMeasureId = measureId || initialMeasure;
  useUnitsChange(() => {
    if (!plainMeasureBase(chosenMeasureId || item.measureName)) return;
    setQuantity(initialText);
    setMeasureId('');
  });
  const measure = measures.find((m) => m.measureId === chosenMeasureId);
  const typed = parseQuantity(quantity);
  // Untouched, the kept quantity stays exact: 100 g shown as 3,5 oz does not come back as 99,22 g.
  const q = typed === null ? null : quantity === initialText && !measureId ? item.quantity : storedQuantity(typed, chosenMeasureId || item.measureId || item.measureName);
  // A recipe chosen before may carry the values of its changed ingredients: without the change, it is worth the recipe again.
  const unitValues = food.data && measure ? scale(food.data.per100, measure.baseAmount / 100) : (recipe.data?.perServing ?? item.unitValues);
  // The ingredients follow the quantity, with what the person changed (RN-ALI-DIARIO-022).
  const start = recipe.data ? dishOfRecipe(recipe.data) : food.data ? dishOfFood(food.data) : null;
  const [changed, setChanged] = useState<Dish | null>(null);
  const portionAt = (quantity: number) => quantity * (item.kind === 'food' ? (measure?.baseAmount ?? 1) : 1);
  const asChosen = () => {
    if (!start || !item.ingredientAmounts) return start;
    const own = measures.find((m) => m.measureId === item.measureId)?.baseAmount ?? 1;
    return withAmounts(dishAt(start, item.quantity * (item.kind === 'food' ? own : 1)), item.ingredientAmounts);
  };
  const kept = changed ?? asChosen();
  const dish = kept && q !== null ? dishAt(kept, portionAt(q)) : kept;
  const ingredientAmounts = dish && start ? changedAmounts(dish, start) : [];
  const adjusted = ingredientAmounts.length > 0;
  const values = dish && q !== null && adjusted ? dishValues(dish) : scale(unitValues, q ?? 0);
  // An item of "Recentes" and "Favoritos" brings no allergens: they are in the recipe or the food itself.
  const marks = food.data ?? recipe.data ?? item;
  const conflict = conflictOf(item.name, marks, own.data, memberName);
  const reasons = menu ? everyone.flatMap((m) => conflictOf(item.name, marks, m.own, m.name).reasons) : conflict.reasons;
  const { ingredientAmounts: _before, ...plainItem } = item;
  const next = (): Chosen => ({
    ...plainItem,
    unitValues: adjusted ? per(values, q ?? 1) : unitValues,
    quantity: q ?? item.quantity,
    ...(adjusted ? { ingredientAmounts } : {}),
    ...(measure ? { measureId: measure.measureId, measureName: measure.name ?? measure.kind } : {}),
  });
  // A read that has not arrived, or that failed, is not "no restriction" (RN-ALI-RESTRICAO-006): "Registrar" waits for the
  // item and the member's restrictions, reads again what failed, and without them records nothing and says so.
  const source = item.kind === 'food' ? food : recipe;
  const [asked, setAsked] = useState(false);
  const [unread, setUnread] = useState(false);
  const askToLog = () => {
    if (menu) return props.onLog(next());
    setUnread(false);
    setAsked(true);
    const item = next();
    onLeave.current = () => props.onLeave(item);
    for (const read of [source, own]) if (!read.data && !read.isFetching) void read.refetch();
  };
  const onLeave = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => onLeave.current?.(), []);
  const answered = () => {
    onLeave.current = undefined;
    setAsked(false);
  };
  useEffect(() => {
    if (!asked) return;
    // The quantity was cleared while the reads were on their way: there is nothing to log.
    if (q === null) return answered();
    if (source.isFetching || own.isFetching) return;
    answered();
    // An item deleted meanwhile has nothing to warn about: the service answers for it.
    const deleted = /-not-found$/.test(errorCode(source.error) ?? '');
    if (!own.data || (!source.data && !deleted)) setUnread(true);
    else if (conflict.reasons.length > 0) setConfirm(true);
    else props.onLog(next());
  });
  const plain = plainMeasureBase(measure?.measureId);
  const amountLine = plain
    ? amount(q ?? 0, plain)
    : measure
      ? t.foods.measureWithAmount(t.foods.measureLine(num(q ?? 0, 2), measureLabel(measure.name ?? measure.kind, q ?? 0)), amount(measure.baseAmount * (q ?? 0), unit))
      : t.foods.measureLine(num(q ?? item.quantity, 2), measureLabel(item.measureName, q ?? item.quantity));
  const split = !adjusted && food.data && hasSplit(food.data.split) ? food.data.split : calorieSplit(values);
  // A family recipe with a restriction of the member says it in its line, as the prototype (receita); a food warns in a banner.
  const recipeConflict = !menu && item.kind === 'recipe' && item.servings && conflict.allergens.length > 0 ? conflict.allergens[0]! : null;
  const recipeRestriction = recipeConflict ? restrictionOf(recipeConflict, own.data?.restrictions ?? []) : undefined;
  const restrictionText = recipeConflict ? lower(recipeRestriction ? restrictionName(recipeRestriction) : allergenName(recipeConflict)) : '';
  const note =
    item.kind === 'recipe'
      ? recipeConflict
        ? item.servings === 1
          ? t.addFood.recipeSubtitleOne(lower(allergenName(recipeConflict)), restrictionText, memberName)
          : t.addFood.recipeSubtitle(String(item.servings), lower(allergenName(recipeConflict)), restrictionText, memberName)
        : null
      : food.data
        ? [food.data.category ? categoryName(food.data.category) : null, ...(isBranded(food.data) ? [food.data.brand, food.data.barcode ? t.foods.barcodeLine(food.data.barcode) : null] : []), food.data.state === 'liquid' ? t.foods.liquidHint : null].filter(Boolean).join(' · ')
        : null;

  // "Quanto?" of one item is a screen of its own, as the prototype AdicionarAlimento (detalhe, liquido, receita):
  // the meal above the name, the quantity and measure, the calories with the split and, for a food, its facts.
  const topBar = (
    <header className="mfp-top-bar mfp-top-bar--large mfp-top-bar--centered">
      <IconButton label={t.common.back} variant="outline" onClick={props.onClose}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </IconButton>
      <div className="mfp-top-bar__titles">
        <p className="mfp-top-bar__overline">{menu ? `${mealName(props.meal)} · ${menuDay(menu.search.date)}` : mealName(props.meal)}</p>
        <h1 className="mfp-top-bar__title">{item.name}</h1>
      </div>
    </header>
  );
  const dock = (
    <ActionDock>
      <div className="mfp-nutri-dock">
        <Button variant="outline" disabled={q === null || menu?.full} onClick={() => { answered(); props.onChoose(next()); }}>
          {t.addFood.chooseOne}
        </Button>
        <Button busy={props.busy || asked || !!menu?.check.reading} disabled={q === null || menu?.full} onClick={askToLog}>
          {menu ? t.addFood.addTo(lower(mealName(props.meal))) : t.nutrition.log}
        </Button>
      </div>
    </ActionDock>
  );

  return (
    <Screen
      centered
      gap={4}
      topBar={topBar}
      dock={dock}
      overlays={
        menu ? (
          menu.check.dialog
        ) : confirm ? (
          <RestrictionDialog
            conflicts={[conflict]}
            total={1}
            onCancel={() => setConfirm(false)}
            onLog={() => {
              setConfirm(false);
              props.onLog(next());
            }}
          />
        ) : null
      }
    >
      <div className="mfp-nutri-stack">
        {dish && props.diary ? <DaySummaryCompact diary={dayWith(props.diary, values)} /> : null}
        <div className="mfp-nutri-row">
          <div>
            <p className="mfp-nutri-note mfp-nutri-note--inline">
              {note}
              {food.data?.verified ? (
                <>
                  {note ? ' · ' : null}
                  <FoodBadge kind="verified">{t.foods.verified}</FoodBadge>
                </>
              ) : null}
            </p>
            {food.data && isBranded(food.data) && !food.data.allergens?.length ? <p className="mfp-nutri-note">{t.nutrition.allergensMissing}</p> : null}
          </div>
          <IconButton label={props.favorite ? t.nutrition.unmarkFavorite : t.nutrition.markFavorite} aria-pressed={props.favorite} onClick={() => props.onFavorite(!props.favorite)}>
            <HeartIcon filled={props.favorite} />
          </IconButton>
        </div>
        {!recipeConflict
          ? reasons.map((reason) => (
              <Banner key={reason} tone="warning" icon={<BannerIcon path={WARNING_PATH} circle={false} />}>
                {reason}
              </Banner>
            ))
          : null}
        <div className="mfp-nutri-qty">
          <Field label={t.addFood.howMuch} inputMode="decimal" value={quantity} onChange={(e) => setQuantity(e.target.value)} error={q === null ? quantityError(quantity) : undefined} />
          {measures.length > 0 ? (
            <SelectField label={t.nutrition.measure} value={chosenMeasureId} onChange={(e) => setMeasureId(e.target.value)} options={measures.map((m) => ({ value: m.measureId, label: measureOption(m, unit) }))} />
          ) : (
            <SelectField label={t.nutrition.measure} value="one" onChange={() => undefined} options={[{ value: 'one', label: measureLabel(item.measureName, 1) }]} />
          )}
        </div>
        {menu ? <p className="mfp-nutri-note">{menu.full ? t.menu.mealFull : t.addFood.startingPortion}</p> : dish ? <DishIngredients dish={dish} onChange={setChanged} /> : null}
        <section className="mfp-nutri-panel" aria-label={t.nutrition.calories}>
          <div className="mfp-nutri-row">
            <p className="mfp-nutri-big" aria-live="polite">
              {kcal(values.kcal)}
              <small>kcal</small>
            </p>
            <span className="mfp-nutri-note">{amountLine}</span>
          </div>
          {split.carbs + split.protein + split.fat > 0 ? (
            <MacroSplit
              label={t.nutrition.splitLabel(String(split.carbs), String(split.protein), String(split.fat))}
              rows={[
                { kind: 'carbs', label: t.nutrition.carbs, percent: split.carbs, percentText: percent(split.carbs), amount: `${grams(values.carbsG)} g` },
                { kind: 'protein', label: t.nutrition.protein, percent: split.protein, percentText: percent(split.protein), amount: `${grams(values.proteinG)} g` },
                { kind: 'fat', label: t.nutrition.fat, percent: split.fat, percentText: percent(split.fat), amount: `${grams(values.fatG)} g` },
              ]}
            />
          ) : null}
        </section>
        {food.data ? <FactsPanel food={food.data} note={sourceLine(food.data)} /> : null}
        {props.error || unread || menu?.check.unread ? (
          <Banner tone="danger" role="alert">
            {props.error ? commandErrorText(props.error) : t.common.loadError}
          </Banner>
        ) : null}
      </div>
    </Screen>
  );
}

/* ---------------------------------------------------------------------------------- calorias rápidas */

