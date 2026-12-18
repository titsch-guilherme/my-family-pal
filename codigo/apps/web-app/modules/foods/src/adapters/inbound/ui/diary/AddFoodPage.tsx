// Adicionar alimento (RF-ALI-DIARIO-003, -007, -009, -014 C05, -017): compact summary, the meal, search, the tabs
// Recentes · Favoritos · Escolhidos, family recipes in the search (RF-ALI-DIARIO-005), "+" to choose several and log them at once, "Quanto?" of one item with the
// heart, quick calories and "Cadastrar". Prototype 05-design/telas/3-aprovado/alimentacao/AdicionarAlimento.
// The barcode reader (RF-ALI-DIARIO-004) is a mobile requirement: the web shows no "Código de barras" chip.

import {
  ActionDock,
  Banner,
  BannerIcon,
  Button,
  Chip,
  Dialog,
  EmptyState,
  EnergySummaryCompact,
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
import { routes } from '@mfp/web-navigation';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useFoodsGateway } from '../../../../di/foods-dependencies.tsx';
import { MEALS, type LogItem, type Meal, type QuickItem, type RecipeHit } from '../../../../domain/diary.ts';
import { calorieSplit, hasSplit, type FoodDetail, type FoodSummary, type Macros } from '../../../../domain/food.ts';
import { FactsPanel, restrictionOf } from '../food-view.tsx';
import { commandErrorText } from '../error-text.ts';
import { FoodBar, Loading } from '../FoodBar.tsx';
import { foodMacros, foodMeta } from '../FoodsListPage.tsx';
import { allergenName, amount, restrictionName, categoryName, grams, joinNames, lower, measureName, num, percent } from '../format.ts';
import { BarcodeIcon, barcodeLink } from '../BarcodePage.tsx';
import { BoltIcon, PlusIcon as ChipPlusIcon, SearchIcon, WARNING_PATH } from '../icons.tsx';
import { t } from '../texts.ts';
import { searchText, useFood, useFoodAction, useFoodSearch, useRecipeHit, useRecipeSearch } from '../use-foods.ts';
import { kcal, macroLines, macroPercent, mealName, measureLabel, summaryNumbers } from './diary-format.ts';
import { measureOption, parseQuantity, recordableMeasures } from './EditEntrySheet.tsx';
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
  const base = { key: `food#${item.foodId}`, kind: 'food' as const, id: item.foodId, name: item.name };
  if (item.defaultMeasure) {
    const q = item.defaultQuantity ?? 1;
    return { ...base, unitValues: per(item.perDefault, q), quantity: q, measureName: item.defaultMeasure };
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

const toLogItem = (c: Chosen): LogItem =>
  c.kind === 'food' ? { kind: 'food', foodId: c.id, quantity: c.quantity, ...(c.measureId ? { measureId: c.measureId } : {}) } : { kind: 'recipe', recipeId: c.id, quantity: c.quantity };

const quickMeta = (item: QuickItem) => {
  const q = item.lastQuantity ?? 1;
  const unit = measureLabel(item.measureName, q);
  const parts = [`${num(q, 2)} ${unit}`.trim()];
  if (item.baseAmount !== undefined && unit !== 'g' && unit !== 'mL') parts.push(`${num(item.baseAmount, 0)} ${item.baseUnit ?? 'g'}`);
  parts.push(`${kcal(item.values.kcal)} kcal`);
  return parts.join(' · ');
};

const macrosOf = (m: Macros): FoodItemMacro[] => [
  { kind: 'carbs', text: t.foods.carbsShort(num(m.carbsG, 0)) },
  { kind: 'protein', text: t.foods.proteinShort(num(m.proteinG, 0)) },
  { kind: 'fat', text: t.foods.fatShort(num(m.fatG, 0)) },
];

export function AddFoodPage() {
  const params = useDiaryParams();
  const { context, memberId, date, meal: initialMeal } = params;
  const navigate = useNavigate();
  const gateway = useFoodsGateway();
  const snackbar = useSnackbar();
  const action = useFoodAction();
  const diary = useFoodDiary(context?.familyId, memberId, date);
  const quick = useQuickItems(context?.familyId, memberId);
  const restrictions = useRestrictions(context?.familyId, memberId);
  const [meal, setMeal] = useState<Meal>(initialMeal);
  const [text, setText] = useState('');
  const search = useFoodSearch(context, text, '');
  const recipes = useRecipeSearch(context, text);
  const [searchParams, setSearchParams] = useSearchParams();
  const fromRecipe = useRecipeHit(context, searchParams.get('recipe') ?? '');
  const fromCode = useFood(context, searchParams.get('food') ?? '');
  const [tab, setTab] = useState<Tab>('recent');
  const [chosen, setChosen] = useState<readonly Chosen[]>([]);
  const [detail, setDetail] = useState<Chosen | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const diaryLink = `${routes.diary.root()}${params.query()}`;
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

  const back = () => (chosen.length > 0 ? setDiscardOpen(true) : void navigate(diaryLink));
  const topBar = (
    <header className="mfp-top-bar mfp-top-bar--large mfp-top-bar--centered">
      <IconButton label={t.common.back} variant="outline" onClick={back}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </IconButton>
      <div className="mfp-top-bar__titles">
        <p className="mfp-top-bar__overline">{t.addFood.overline(mealName(meal))}</p>
        <h1 className="mfp-top-bar__title">{t.addFood.title}</h1>
      </div>
    </header>
  );
  if (!context || !diary.data) {
    return (
      <Screen centered gap={4} topBar={<FoodBar title={t.addFood.title} back={diaryLink} />}>
        {diary.isError ? <EmptyState role="alert" tone="danger" title={t.common.loadError} /> : <Loading />}
      </Screen>
    );
  }

  const memberName = params.member?.displayName ?? context.memberNames[memberId] ?? '';
  const isChosen = (key: string) => chosen.some((c) => c.key === key);
  const toggle = (c: Chosen) => setChosen((list) => (list.some((x) => x.key === c.key) ? list.filter((x) => x.key !== c.key) : [...list, c]));
  const favorites = new Set((quick.data?.favorites ?? []).map((f) => `${f.itemKind}#${f.itemId}`));

  const logged = (count: number, name: string | null) => {
    snackbar({
      text: name ? t.addFood.loggedOne(name, lower(mealName(meal))) : t.addFood.loggedCount(String(count), lower(mealName(meal))),
      action: { label: t.addFood.viewDiary, onAction: () => void navigate(diaryLink) },
    });
  };
  const log = async (items: readonly Chosen[]) => {
    const result = await action.run(() => gateway.logFood(context.familyId, { memberId, date, meal, items: items.map(toLogItem) }));
    if (!result) return false;
    setChosen((list) => list.filter((c) => !items.some((i) => i.key === c.key)));
    logged(items.length, items.length === 1 ? items[0]!.name : null);
    void navigate(diaryLink);
    return true;
  };

  /* ------------------------------------------------------------------------------------- summary */
  const n = summaryNumbers(diary.data);
  const lines = macroLines(diary.data.targets, diary.data.totals);
  const summary =
    n.target === null ? (
      <EnergySummaryCompact label={t.diary.daySummary} progress={0} main={<>{t.diary.consumed} <strong>{kcal(n.consumed)}</strong> kcal</>} />
    ) : (
      <EnergySummaryCompact
        label={t.diary.daySummary}
        progress={n.consumed / n.target}
        over={n.over}
        ringLabel={t.diary.consumedOf(kcal(n.consumed), kcal(n.target))}
        main={n.over ? <>{t.diary.above} <strong>+{kcal(-n.remaining!)}</strong> kcal</> : <>{t.diary.remaining} <strong>{kcal(n.remaining!)}</strong> kcal</>}
        sub={t.diary.kcalOf(kcal(n.consumed), kcal(n.target))}
        macros={lines.map((m) => ({ kind: m.kind, label: m.label, short: m.short, text: '', percent: macroPercent(m), ariaLabel: t.diary.macroOf(m.label, kcal(m.consumed), kcal(m.target)) }))}
      />
    );

  /* --------------------------------------------------------------------------------------- lists */
  const chooseButton = (c: Chosen) => {
    const on = isChosen(c.key);
    return (
      <IconButton className="mfp-food-item__action" label={on ? t.addFood.unchoose(c.name) : t.addFood.choose(c.name)} aria-pressed={on} variant={on ? 'filled' : 'tonal'} onClick={() => toggle(c)}>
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
        macros={macrosOf(item.values)}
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
    const items = search.data?.items ?? [];
    const recipeItems = recipes.data?.items ?? [];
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
                <Button onClick={() => void navigate(`${routes.foods.root()}/new`)}>{t.foods.createFood}</Button>
                <Button variant="outline" onClick={() => void navigate(`${routes.recipes.root()}/new`)}>{t.addFood.createRecipe}</Button>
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
    list = (
      <>
        <p className="mfp-nutri-note">{t.addFood.chosenSummary(String(chosen.length), kcal(total))}</p>
        <div className="mfp-nutri-stack">
          {chosen.map((c) => (
            <FoodItem
              key={c.key}
              name={c.name}
              meta={`${num(c.quantity, 2)} ${measureLabel(c.measureName, c.quantity)} · ${kcal(c.unitValues.kcal * c.quantity)} kcal`}
              macrosLabel={t.nutrition.macros}
              macros={macrosOf(scale(c.unitValues, c.quantity))}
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
      </>
    );
  } else {
    const items = (tab === 'recent' ? quick.data?.recent : quick.data?.favorites) ?? [];
    list = quick.isPending ? (
      <Loading />
    ) : (
      <>
        <p className="mfp-nutri-group">{tab === 'recent' ? t.addFood.tabRecent : t.addFood.tabFavorites}</p>
        <div className="mfp-nutri-stack">{items.map(quickRow)}</div>
      </>
    );
  }

  const tabs = (
    <div className="mfp-tabs" role="tablist" aria-label={t.addFood.title}>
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
        <Button busy={action.busy} onClick={() => void log(chosen)}>
          {t.addFood.logCount(String(chosen.length))}
        </Button>
      </ActionDock>
    ) : undefined;

  if (detail) {
    return (
      <HowMuchScreen
        key={detail.key}
        item={detail}
        meal={meal}
        memberName={memberName}
        excluded={restrictions.data?.excludedAllergens ?? []}
        restrictions={restrictions.data?.restrictions ?? []}
        favorite={favorites.has(detail.key)}
        busy={action.busy}
        error={action.error}
        onFavorite={(on) => void action.run(() => gateway.setFavoriteItem(context.familyId, memberId, detail.kind, detail.id, on))}
        onChoose={(c) => {
          setChosen((list) => (list.some((x) => x.key === c.key) ? list.map((x) => (x.key === c.key ? c : x)) : [...list, c]));
          setDetail(null);
        }}
        onLog={(c) => void log([c]).then((ok) => ok && setDetail(null))}
        onClose={() => setDetail(null)}
      />
    );
  }

  return (
    <Screen
      centered
      gap={4}
      topBar={topBar}
      dock={dock}
      overlays={
        <>
          <Sheet open={createOpen} title={t.addFood.createWhat} onClose={() => setCreateOpen(false)} closeLabel={t.common.close}>
            <ul className="mfp-list">
              <li>
                <ListItem as="button" title={t.addFood.newFood} meta={t.addFood.newFoodHint} onClick={() => void navigate(`${routes.foods.root()}/new`)} />
              </li>
              <li>
                <ListItem as="button" title={t.addFood.newRecipe} meta={t.addFood.newRecipeHint} onClick={() => void navigate(`${routes.recipes.root()}/new`)} />
              </li>
            </ul>
          </Sheet>
          {quickOpen ? <QuickCaloriesSheet busy={action.busy} error={action.error} onClose={() => setQuickOpen(false)} onLog={(item) => void action.run(() => gateway.logFood(context.familyId, { memberId, date, meal, items: [item] })).then((r) => { if (r) { setQuickOpen(false); logged(1, item.quickName ?? t.addFood.quickCalories); void navigate(diaryLink); } })} /> : null}
          <Dialog
            open={discardOpen}
            alert
            title={t.addFood.discardTitle(String(chosen.length))}
            body={t.addFood.discardBody(joinNames(chosen.map((c) => c.name)))}
            onClose={() => setDiscardOpen(false)}
            actions={
              <>
                <Button variant="text" onClick={() => setDiscardOpen(false)}>
                  {t.addFood.keepChoosing}
                </Button>
                <Button variant="danger" onClick={() => void navigate(diaryLink)}>
                  {t.addFood.discard}
                </Button>
              </>
            }
          />
        </>
      }
    >
      {summary}
      <SelectField label={t.nutrition.meal} value={meal} onChange={(e) => setMeal(e.target.value as Meal)} options={MEALS.map((m) => ({ value: m, label: mealName(m) }))} />
      <Field label={t.addFood.searchPlaceholder} hideLabel type="search" placeholder={t.addFood.searchPlaceholder} leading={<SearchIcon />} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="mfp-nutri-chips">
        <Chip mode="action" icon={<BarcodeIcon />} onClick={() => void navigate(barcodeLink(Object.fromEntries(new URLSearchParams(params.query({ meal })))))}>
          {t.addFood.barcode}
        </Chip>
        <Chip mode="action" icon={<BoltIcon />} onClick={() => setQuickOpen(true)}>{t.addFood.quickCalories}</Chip>
        {context.canEdit ? <Chip mode="action" icon={<ChipPlusIcon />} onClick={() => setCreateOpen(true)}>{t.addFood.create}</Chip> : null}
      </div>
      {action.error && !detail && !quickOpen ? (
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
  readonly memberName: string;
  readonly excluded: readonly string[];
  readonly restrictions: readonly string[];
  readonly favorite: boolean;
  readonly busy: boolean;
  readonly error: string | undefined;
  readonly onFavorite: (on: boolean) => void;
  readonly onChoose: (c: Chosen) => void;
  readonly onLog: (c: Chosen) => void;
  readonly onClose: () => void;
}) {
  const { item, excluded, memberName } = props;
  const context = useDiaryParams().context;
  const food = useFood(item.kind === 'food' ? context : null, item.kind === 'food' ? item.id : '');
  const measures = food.data ? recordableMeasures(food.data) : [];
  const unit = food.data?.state === 'liquid' ? 'mL' : 'g';
  const initialMeasure = item.measureId ?? measures.find((m) => m.name === item.measureName || m.kind === item.measureName)?.measureId ?? food.data?.defaultMeasureId ?? measures[0]?.measureId ?? '';
  const [measureId, setMeasureId] = useState<string>('');
  const [quantity, setQuantity] = useState(num(item.quantity, 2));
  const [confirm, setConfirm] = useState(false);
  const chosenMeasureId = measureId || initialMeasure;
  const measure = measures.find((m) => m.measureId === chosenMeasureId);
  const q = parseQuantity(quantity);
  const unitValues = food.data && measure ? scale(food.data.per100, measure.baseAmount / 100) : item.unitValues;
  const values = scale(unitValues, q ?? 0);
  const conflicts = (food.data?.allergens ?? item.allergens ?? []).filter((a) => excluded.includes(a));
  // One warning per allergen, with the member's restriction (DEC-740, DIV-302): the banner and the confirmation title.
  const warnings = conflicts.map((a) => {
    const restriction = restrictionOf(a, props.restrictions);
    const name = lower(allergenName(a));
    return { allergen: a, text: t.nutrition.restrictionWarning(name, restriction ? lower(restrictionName(restriction)) : name, memberName) };
  });
  const next = (): Chosen => ({
    ...item,
    unitValues,
    quantity: q ?? item.quantity,
    ...(measure ? { measureId: measure.measureId, measureName: measure.name ?? measure.kind } : {}),
  });
  const amountLine = measure ? t.foods.measureWithAmount(t.foods.measureLine(num(q ?? 0, 2), measureName(measure)), amount(measure.baseAmount * (q ?? 0), unit)) : t.foods.measureLine(num(q ?? item.quantity, 2), measureLabel(item.measureName, q ?? item.quantity));
  const split = food.data && hasSplit(food.data.split) ? food.data.split : calorieSplit(values);
  // A family recipe with a restriction of the member says it in its line, as the prototype (receita); a food warns in a banner.
  const recipeConflict = item.kind === 'recipe' && item.servings && conflicts.length > 0 ? conflicts[0]! : null;
  const recipeRestriction = recipeConflict ? restrictionOf(recipeConflict, props.restrictions) : undefined;
  const note =
    item.kind === 'recipe'
      ? recipeConflict
        ? t.addFood.recipeSubtitle(String(item.servings), lower(allergenName(recipeConflict)), recipeRestriction ? lower(restrictionName(recipeRestriction)) : lower(allergenName(recipeConflict)), memberName)
        : null
      : food.data
        ? [food.data.category ? categoryName(food.data.category) : null, food.data.state === 'liquid' ? t.foods.liquidHint : null].filter(Boolean).join(' · ')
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
        <p className="mfp-top-bar__overline">{mealName(props.meal)}</p>
        <h1 className="mfp-top-bar__title">{item.name}</h1>
      </div>
    </header>
  );
  const dock = (
    <ActionDock>
      <div className="mfp-nutri-dock">
        <Button variant="outline" disabled={q === null} onClick={() => props.onChoose(next())}>
          {t.addFood.chooseOne}
        </Button>
        <Button busy={props.busy} disabled={q === null} onClick={() => (conflicts.length > 0 ? setConfirm(true) : props.onLog(next()))}>
          {t.nutrition.log}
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
        <Dialog
          open={confirm}
          alert
          // Prototype AdicionarAlimento `aviso`: the warning as the title, the question below.
          title={warnings.map((w) => w.text).join(' ')}
          body={t.addFood.restrictionConfirm(item.name, lower(joinNames(conflicts.map(allergenName))))}
          onClose={() => setConfirm(false)}
          actions={
            <>
              <Button variant="text" onClick={() => setConfirm(false)}>
                {t.common.cancel}
              </Button>
              <Button
                onClick={() => {
                  setConfirm(false);
                  props.onLog(next());
                }}
              >
                {t.nutrition.log}
              </Button>
            </>
          }
        />
      }
    >
      <div className="mfp-nutri-stack">
        <div className="mfp-nutri-row">
          <p className="mfp-nutri-note mfp-nutri-note--inline">
            {note}
            {food.data?.verified ? (
              <>
                {note ? ' · ' : null}
                <FoodBadge kind="verified">{t.foods.verified}</FoodBadge>
              </>
            ) : null}
          </p>
          <IconButton label={props.favorite ? t.nutrition.unmarkFavorite : t.nutrition.markFavorite} aria-pressed={props.favorite} onClick={() => props.onFavorite(!props.favorite)}>
            <HeartIcon filled={props.favorite} />
          </IconButton>
        </div>
        {!recipeConflict
          ? warnings.map((w) => (
              <Banner key={w.allergen} tone="warning" icon={<BannerIcon path={WARNING_PATH} circle={false} />}>
                {w.text}
              </Banner>
            ))
          : null}
        <div className="mfp-nutri-qty">
          <Field label={t.addFood.howMuch} inputMode="decimal" value={quantity} onChange={(e) => setQuantity(e.target.value)} error={q === null ? t.addFood.quantityInvalid : undefined} />
          {measures.length > 0 ? (
            <SelectField label={t.nutrition.measure} value={chosenMeasureId} onChange={(e) => setMeasureId(e.target.value)} options={measures.map((m) => ({ value: m.measureId, label: measureOption(m, unit) }))} />
          ) : (
            <SelectField label={t.nutrition.measure} value="one" onChange={() => undefined} options={[{ value: 'one', label: measureLabel(item.measureName, 1) }]} />
          )}
        </div>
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
        {food.data ? <FactsPanel food={food.data} note={food.data.source === 'base' ? (food.data.verified ? t.foods.sourceBaseVerified : t.foods.sourceBase) : undefined} /> : null}
        {props.error ? (
          <Banner tone="danger" role="alert">
            {commandErrorText(props.error)}
          </Banner>
        ) : null}
      </div>
    </Screen>
  );
}

/* ---------------------------------------------------------------------------------- calorias rápidas */

const parseNumber = (text: string): number | null => {
  if (text.trim() === '') return null;
  const n = Number(text.replace(',', '.'));
  return Number.isFinite(n) ? n : Number.NaN;
};

function QuickCaloriesSheet(props: { readonly busy: boolean; readonly error: string | undefined; readonly onClose: () => void; readonly onLog: (item: LogItem) => void }) {
  const [name, setName] = useState('');
  const [kcalText, setKcal] = useState('');
  const [carbs, setCarbs] = useState('');
  const [protein, setProtein] = useState('');
  const [fat, setFat] = useState('');
  const [tried, setTried] = useState(false);
  const k = parseNumber(kcalText);
  const kcalOk = k !== null && Number.isInteger(k) && k >= 1 && k <= 5000;
  const macro = (s: string) => {
    const v = parseNumber(s);
    return { value: v ?? 0, ok: v === null || (!Number.isNaN(v) && v >= 0 && v <= 500) };
  };
  const c = macro(carbs);
  const p = macro(protein);
  const f = macro(fat);
  const valid = kcalOk && c.ok && p.ok && f.ok && name.trim().length <= 60;
  const submit = () => {
    setTried(true);
    if (!valid) return;
    props.onLog({ kind: 'quick', ...(name.trim() ? { quickName: name.trim() } : {}), quick: { kcal: k!, carbsG: c.value, proteinG: p.value, fatG: f.value } });
  };
  return (
    <Sheet
      open
      title={t.addFood.quickCalories}
      onClose={props.onClose}
      closeLabel={t.common.close}
      dismissible={!props.busy}
      actions={
        <Button block busy={props.busy} onClick={submit}>
          {t.nutrition.log}
        </Button>
      }
    >
      <div className="mfp-nutri-stack" style={{ padding: '0 16px 8px' }}>
        <p className="mfp-nutri-note">{t.addFood.quickHint}</p>
        <Field label={t.addFood.description} optionalLabel={t.nutrition.optional} help={t.addFood.descriptionHint} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        <Field label={t.nutrition.calories} unit="kcal" inputMode="numeric" value={kcalText} onChange={(e) => setKcal(e.target.value)} error={tried && !kcalOk ? t.addFood.quickLimit : undefined} />
        <div className="mfp-nutri-fields">
          <Field label={t.nutrition.carbs} optionalLabel={t.nutrition.optional} unit="g" inputMode="decimal" value={carbs} onChange={(e) => setCarbs(e.target.value)} error={tried && !c.ok ? t.addFood.macroLimit : undefined} />
          <Field label={t.nutrition.protein} optionalLabel={t.nutrition.optional} unit="g" inputMode="decimal" value={protein} onChange={(e) => setProtein(e.target.value)} error={tried && !p.ok ? t.addFood.macroLimit : undefined} />
          <Field label={t.nutrition.fat} optionalLabel={t.nutrition.optional} unit="g" inputMode="decimal" value={fat} onChange={(e) => setFat(e.target.value)} error={tried && !f.ok ? t.addFood.macroLimit : undefined} />
        </div>
        {props.error ? (
          <Banner tone="danger" role="alert">
            {commandErrorText(props.error)}
          </Banner>
        ) : null}
      </div>
    </Sheet>
  );
}
