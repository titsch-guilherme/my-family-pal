// Choosing a food and its amount in two steps, inside another screen: the ingredient of a composite food
// (RF-ALI-ALIMENTO-018) and a daily food (RF-ALI-MACRO-013). The steps are the ones of a recipe (Receitas, `ingrediente`).

import { ActionDock, Banner, Button, Chip, EmptyState, Field, FoodBadge, FoodItem, IconButton, Screen, SelectField, foodItemLinkStyle } from '@mfp/ui';
import { useState, type ReactNode } from 'react';
import { round2, scaleMacros, type FoodDetail, type FoodIngredient, type FoodSource, type FoodSummary, type FoodsContext, type Macros } from '../../../domain/food.ts';
import { measureOption, parseQuantity, recordableMeasures } from './diary/EditEntryPage.tsx';
import { BarcodeLookup } from './BarcodeLookup.tsx';
import { FoodBar, Loading } from './FoodBar.tsx';
import { plainMeasureBase, quantityError, storedQuantity, useUnitsChange } from './food-units.ts';
import { amount, basis, num, unitOf } from './format.ts';
import { BackIcon, BarcodeIcon, SearchIcon } from './icons.tsx';
import { t } from './texts.ts';
import { searchText, useFood, useFoodSearch } from './use-foods.ts';

/** The bar of a step inside a screen: "Voltar" goes to the step before, not to another address. */
export const StepBar = ({ title, onBack }: { readonly title: ReactNode; readonly onBack: () => void }) => (
  <FoodBar
    title={title}
    navigation={
      <IconButton label={t.common.back} variant="outline" onClick={onBack}>
        <BackIcon />
      </IconButton>
    }
  />
);

/** "Da família · 100 mL · 62 kcal", with the macros and the verified badge, as the search of a recipe. */
function PickedFood(props: { readonly food: { readonly name: string; readonly source: FoodSource; readonly verified: boolean }; readonly size: string; readonly values: Macros; readonly onChoose?: () => void }) {
  const { food, size, values, onChoose } = props;
  return (
    <FoodItem
      name={food.name}
      meta={t.recipes.foodLine(food.source === 'base' ? t.foods.baseCatalog : t.recipes.familyCatalog, size, num(values.kcal, 0))}
      badges={food.verified ? <FoodBadge kind="verified">{t.foods.verified}</FoodBadge> : null}
      macrosLabel={t.nutrition.macros}
      macros={[
        { kind: 'carbs', text: t.foods.carbsShort(num(values.carbsG, 0)) },
        { kind: 'protein', text: t.foods.proteinShort(num(values.proteinG, 0)) },
        { kind: 'fat', text: t.foods.fatShort(num(values.fatG, 0)) },
      ]}
      {...(onChoose
        ? {
            link: (content: ReactNode) => (
              <button type="button" style={{ ...foodItemLinkStyle, background: 'none', border: 0, padding: 0, font: 'inherit', textAlign: 'start', cursor: 'pointer', width: '100%' }} onClick={onChoose}>
                {content}
              </button>
            ),
          }
        : {})}
    />
  );
}

interface Titles {
  readonly search: string;
  readonly quantity: string;
}

type Step = { readonly kind: 'search' } | { readonly kind: 'barcode' } | { readonly kind: 'register'; readonly code: string } | { readonly kind: 'quantity'; readonly foodId: string };

export function FoodPicker(props: {
  readonly context: FoodsContext;
  readonly titles: Titles;
  /** A food that is never offered: the one being edited. */
  readonly exclude?: string | undefined;
  /** Refuses a food that cannot be picked again, with the reason; without it the new amount replaces the other. */
  readonly refuse?: (foodId: string) => string | undefined;
  /**
   * Offers "Código de barras" beside the search (RF-ALI-ALIMENTO-022): draws the registration of the product nobody has,
   * with its code, and gives back the new food to measure (RN-ALI-ALIMENTO-024). Without it only the name finds a food.
   */
  readonly registerByCode?: ((form: { readonly code: string; readonly onBack: () => void; readonly onSaved: (foodId: string) => void }) => ReactNode) | undefined;
  readonly busy?: boolean;
  readonly error?: string | undefined;
  readonly onBack: () => void;
  readonly onDone: (picked: FoodIngredient) => void;
}) {
  const [step, setStep] = useState<Step>({ kind: 'search' });
  const toSearch = () => setStep({ kind: 'search' });
  const measure = (foodId: string) => setStep({ kind: 'quantity', foodId });
  if (step.kind === 'barcode') {
    return (
      <BarcodeLookup
        context={props.context}
        topBar={(title) => <StepBar title={title} onBack={toSearch} />}
        onFound={measure}
        onCreate={(code) => setStep({ kind: 'register', code })}
        onSearchByName={toSearch}
      />
    );
  }
  if (step.kind === 'register') return props.registerByCode?.({ code: step.code, onBack: toSearch, onSaved: measure });
  if (step.kind === 'search') {
    return (
      <FoodSearch
        context={props.context}
        exclude={props.exclude}
        title={props.titles.search}
        onBack={props.onBack}
        onChoose={(food) => measure(food.foodId)}
        onBarcode={props.registerByCode ? () => setStep({ kind: 'barcode' }) : undefined}
      />
    );
  }
  return (
    <FoodQuantity
      context={props.context}
      foodId={step.foodId}
      title={props.titles.quantity}
      refused={props.refuse?.(step.foodId)}
      busy={props.busy}
      error={props.error}
      onBack={toSearch}
      onDone={props.onDone}
    />
  );
}

function FoodSearch(props: { readonly context: FoodsContext; readonly title: string; readonly exclude?: string | undefined; readonly onBack: () => void; readonly onChoose: (food: FoodSummary) => void; readonly onBarcode: (() => void) | undefined }) {
  const [text, setText] = useState('');
  const search = useFoodSearch(props.context, text, '');
  const items = (search.data?.items ?? []).filter((f) => f.foodId !== props.exclude);
  return (
    <Screen centered gap={4} topBar={<StepBar title={props.title} onBack={props.onBack} />}>
      <Field type="search" label={t.foods.searchPlaceholder} hideLabel autoFocus placeholder={t.foods.searchPlaceholder} leading={<SearchIcon />} value={text} onChange={(e) => setText(e.target.value)} />
      {props.onBarcode ? (
        <div className="mfp-nutri-chips">
          <Chip mode="action" icon={<BarcodeIcon />} onClick={props.onBarcode}>
            {t.addFood.barcode}
          </Chip>
        </div>
      ) : null}
      {!searchText(text) ? null : search.isPending ? (
        <Loading what={props.title} />
      ) : items.length === 0 ? (
        <EmptyState tone="alimentacao" illustration={<SearchIcon />} title={t.addFood.nothingFound(text.trim())} />
      ) : (
        <div className="mfp-nutri-stack">
          {items.map((f) => (
            <PickedFood key={f.foodId} food={f} size={amount(f.baseAmount ?? 100, unitOf(f))} values={f.perDefault} onChoose={() => props.onChoose(f)} />
          ))}
        </div>
      )}
    </Screen>
  );
}

interface QuantityProps {
  readonly title: string;
  readonly refused: string | undefined;
  readonly busy: boolean | undefined;
  readonly error: string | undefined;
  readonly onBack: () => void;
  readonly onDone: (picked: FoodIngredient) => void;
}

function FoodQuantity(props: QuantityProps & { readonly context: FoodsContext; readonly foodId: string }) {
  const food = useFood(props.context, props.foodId);
  if (food.data) return <QuantityForm {...props} food={food.data} />;
  return (
    <Screen centered gap={4} topBar={<StepBar title={props.title} onBack={props.onBack} />}>
      {food.isError ? <EmptyState role="alert" tone="danger" title={t.common.loadError} /> : <Loading shape="item" what={props.title} />}
    </Screen>
  );
}

function QuantityForm(props: QuantityProps & { readonly food: FoodDetail }) {
  const { food, refused } = props;
  const unit = unitOf(food);
  const measures = recordableMeasures(food);
  const [measureId, setMeasureId] = useState(food.defaultMeasureId ?? (unit === 'mL' ? 'milliliter' : 'gram'));
  const [quantity, setQuantity] = useState('');
  const [tried, setTried] = useState(false);
  const measure = measures.find((m) => m.measureId === measureId) ?? measures[0]!;
  // A slice or a serving is the same in both units.
  useUnitsChange(() => {
    if (plainMeasureBase(measure.measureId)) setQuantity('');
  });
  // Grams and millilitres are typed in oz and fl oz in US, and kept in g and mL (RN-ALI-ALIMENTO-011).
  const typed = parseQuantity(quantity);
  const stored = typed === null ? null : storedQuantity(typed, measure.measureId);
  const baseAmount = stored === null ? 0 : round2(measure.baseAmount * stored);
  const values = scaleMacros(food.per100, baseAmount);

  const add = () => {
    setTried(true);
    if (stored === null || refused) return;
    props.onDone({ foodId: food.foodId, measureId: measure.measureId, name: food.name, measureName: measure.name ?? measure.kind, quantity: stored, values, baseAmount, baseUnit: unit });
  };

  return (
    <Screen
      centered
      gap={3}
      topBar={<StepBar title={props.title} onBack={props.onBack} />}
      dock={
        <ActionDock className="mfp-nutri-action-dock" role="group" aria-label={t.common.mainAction}>
          <Button size="lg" busy={props.busy ?? false} onClick={add}>
            {t.nutrition.add}
          </Button>
        </ActionDock>
      }
    >
      <PickedFood food={food} size={basis(unit)} values={food.per100} />
      {refused || props.error ? <Banner tone="danger" role="alert">{refused ?? props.error}</Banner> : null}
      <div className="mfp-nutri-qty">
        <Field label={t.addFood.howMuch} inputMode="decimal" value={quantity} error={tried && stored === null ? quantityError(quantity) : undefined} onChange={(e) => setQuantity(e.target.value)} />
        <SelectField label={t.nutrition.measure} value={measure.measureId} options={measures.map((m) => ({ value: m.measureId, label: measureOption(m, unit) }))} onChange={(e) => setMeasureId(e.target.value)} />
      </div>
      {stored === null ? null : <p className="mfp-nutri-note">{t.recipes.ingredientValues(amount(baseAmount, unit), num(values.kcal, 0), num(values.carbsG, 0), num(values.proteinG, 0), num(values.fatG, 0))}</p>}
    </Screen>
  );
}
