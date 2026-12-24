// Alimento composto (RF-ALI-ALIMENTO-018, RN-ALI-ALIMENTO-020): a family food made of others. The serving is the sum of
// the ingredients and has a name; no value is typed. Prototype Alimentos, state `criarComposto`; the ingredient is
// chosen and measured in two steps, as in a recipe (Receitas, `ingrediente`).

import { ActionDock, Banner, Button, Checkbox, EmptyState, Field, FoodBadge, FoodItem, IconButton, ListItem, Screen, SegmentedControl, SelectField, foodItemLinkStyle, useSnackbar } from '@mfp/ui';
import { useId, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useFoodsGateway } from '../../../di/foods-dependencies.tsx';
import {
  MENU_MEAL_GROUPS,
  cleanName,
  mealsOfGroups,
  round2,
  scaleMacros,
  servingOf,
  type FoodDetail,
  type FoodForm,
  type FoodIngredient,
  type FoodSource,
  type FoodSummary,
  type FoodsContext,
  type Macros,
  type MenuMealGroup,
} from '../../../domain/food.ts';
import { measureOption, parseQuantity, recordableMeasures } from './diary/EditEntryPage.tsx';
import { quantityText } from './diary/diary-format.ts';
import { commandErrorText } from './error-text.ts';
import { FoodBar, Loading } from './FoodBar.tsx';
import { storedQuantity, useFoodUnits } from './food-units.ts';
import { amount, basis, categoryOptions, menuGroupName, num, unitOf } from './format.ts';
import { BackIcon, PlusIcon, SearchIcon, TrashIcon } from './icons.tsx';
import { t } from './texts.ts';
import { searchText, useFood, useFoodAction, useFoodSearch } from './use-foods.ts';

/** How the values of a new food are given; `ingredients` makes a composite one. */
export type Basis = FoodForm['basis'] | 'ingredients';

export function BasisControl({ value, onChange }: { readonly value: Basis; readonly onChange: (value: Basis) => void }) {
  return (
    <SegmentedControl
      mode="radio"
      label={t.foods.howToEnter}
      value={value}
      onChange={onChange}
      items={[
        { id: 'per100', label: t.foods.per100g },
        { id: 'perServing', label: t.foods.perLabelServing },
        { id: 'ingredients', label: t.foods.byIngredients },
      ]}
    />
  );
}

type Step = { readonly kind: 'form' } | { readonly kind: 'search' } | { readonly kind: 'quantity'; readonly foodId: string };

export function CompositeFoodForm(props: {
  readonly context: FoodsContext;
  readonly title: string;
  readonly back: string;
  /** What was typed before "Pelos ingredientes" was picked. */
  readonly name: string;
  readonly category: string;
  /** The composite food being edited. */
  readonly editing: FoodDetail | undefined;
  readonly done: (foodId: string) => string;
  readonly replace: boolean;
  readonly onBasis: (basis: FoodForm['basis'], typed: { readonly name: string; readonly category: string }) => void;
}) {
  const { context, editing } = props;
  useFoodUnits();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const gateway = useFoodsGateway();
  const action = useFoodAction();
  const formId = useId();
  const [step, setStep] = useState<Step>({ kind: 'form' });
  const [name, setName] = useState(editing?.name ?? props.name);
  const [category, setCategory] = useState(editing?.category ?? props.category);
  const [servingName, setServingName] = useState(editing?.composition?.servingName ?? '');
  const [ingredients, setIngredients] = useState<readonly FoodIngredient[]>(editing?.composition?.ingredients ?? []);
  const [groups, setGroups] = useState<readonly MenuMealGroup[]>([]);
  const [submitted, setSubmitted] = useState(false);

  if (step.kind === 'search') {
    return <IngredientSearch context={context} exclude={editing?.foodId} onBack={() => setStep({ kind: 'form' })} onChoose={(food) => setStep({ kind: 'quantity', foodId: food.foodId })} />;
  }
  if (step.kind === 'quantity') {
    return (
      <IngredientQuantity
        context={context}
        foodId={step.foodId}
        duplicate={ingredients.some((i) => i.foodId === step.foodId)}
        onBack={() => setStep({ kind: 'search' })}
        onDone={(ingredient) => {
          setIngredients((list) => [...list, ingredient]);
          setStep({ kind: 'form' });
        }}
      />
    );
  }

  const input = { name: cleanName(name), servingName: cleanName(servingName) };
  const serving = servingOf(ingredients);
  const servingAmount = amount(serving.amount, 'g');

  const save = async () => {
    setSubmitted(true);
    const missing = !input.name ? 'name' : !input.servingName ? 'servingName' : undefined;
    if (missing) {
      document.getElementById(`${formId}-${missing}`)?.focus();
      return;
    }
    const body = { ...input, ...(category ? { category } : {}), ingredients: ingredients.map(({ foodId, measureId, quantity }) => ({ foodId, measureId, quantity })) };
    const saved = await action.run(async () => {
      if (!editing) return (await gateway.createCompositeFood(context.familyId, { ...body, ...(groups.length > 0 ? { menuMeals: mealsOfGroups(groups) } : {}) })).foodId;
      await gateway.updateCompositeFood(context.familyId, editing.foodId, body);
      return editing.foodId;
    });
    if (!saved) return;
    snackbar({ text: t.foods.saved });
    void navigate(props.done(saved), { replace: props.replace });
  };

  return (
    <Screen
      centered
      gap={4}
      topBar={<FoodBar title={props.title} back={props.back} />}
      bodyAs="form"
      bodyProps={{
        id: formId,
        onSubmit: (e) => {
          e.preventDefault();
          void save();
        },
      }}
      dock={
        <ActionDock className="mfp-nutri-action-dock" role="group" aria-label={t.common.mainAction}>
          <Button type="submit" form={formId} size="lg" busy={action.busy} disabled={ingredients.length === 0}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
    >
      <div className="mfp-nutri-stack">
        {action.error ? <Banner tone="danger" role="alert">{commandErrorText(action.error)}</Banner> : null}
        <Field id={`${formId}-name`} label={t.nutrition.name} value={name} maxLength={80} error={submitted && !input.name ? t.foods.errorNameRequired : undefined} onChange={(e) => setName(e.target.value)} />
        <SelectField label={t.foods.category} value={category} onChange={(e) => setCategory(e.target.value)} options={[{ value: '', label: '' }, ...categoryOptions()]} />
        {editing ? null : <BasisControl value="ingredients" onChange={(value) => (value === 'ingredients' ? undefined : props.onBasis(value, { name, category }))} />}
        <p className="mfp-nutri-group">{t.recipes.ingredients}</p>
        {ingredients.length > 0 ? (
          <ul className="mfp-list">
            {ingredients.map((i) => (
              <li key={i.foodId}>
                <ListItem
                  title={i.name}
                  meta={`${quantityText(i.quantity, i.measureName)} · ${num(i.values.kcal, 0)} kcal`}
                  trailing={
                    <IconButton label={t.foods.removeIngredient(i.name)} onClick={() => setIngredients((list) => list.filter((x) => x !== i))}>
                      <TrashIcon />
                    </IconButton>
                  }
                />
              </li>
            ))}
          </ul>
        ) : null}
        <Button variant="secondary" type="button" icon={<PlusIcon />} onClick={() => setStep({ kind: 'search' })}>
          {t.recipes.addIngredient}
        </Button>
        <Field
          id={`${formId}-servingName`}
          label={t.foods.servingName}
          value={servingName}
          maxLength={40}
          help={ingredients.length > 0 ? t.foods.compositeServingHelp(servingAmount) : undefined}
          error={submitted && !input.servingName ? t.foods.errorServingNameRequired : undefined}
          onChange={(e) => setServingName(e.target.value)}
        />
        {ingredients.length > 0 ? (
          <section className="mfp-nutri-panel" aria-label={t.nutrition.calories}>
            <p className="mfp-nutri-note">{t.foods.compositeServing(input.servingName || t.nutrition.serving, servingAmount)}</p>
            <p className="mfp-nutri-big">
              {num(serving.values.kcal, 0)}
              <small>kcal</small>
            </p>
            <p className="mfp-nutri-note">{t.foods.macrosLine(num(serving.values.carbsG, 0), num(serving.values.proteinG, 0), num(serving.values.fatG, 0))}</p>
          </section>
        ) : null}
        {/* An existing food has its own screen for this ("No cardápio", RF-ALI-ALIMENTO-019). */}
        {editing ? null : (
          <fieldset className="mfp-nutri-checks">
            <legend className="mfp-nutri-group">{t.foods.menuMeals}</legend>
            {MENU_MEAL_GROUPS.map(({ id }) => (
              <Checkbox
                key={id}
                label={menuGroupName(id)}
                checked={groups.includes(id)}
                onChange={(e) => {
                  const on = e.target.checked;
                  setGroups((list) => (on ? [...list, id] : list.filter((g) => g !== id)));
                }}
              />
            ))}
          </fieldset>
        )}
      </div>
    </Screen>
  );
}

/* ------------------------------------------------------------------------------------------ ingredient */

/** The bar of a step inside the form: "Voltar" goes to the step before, not to another address. */
const StepBar = ({ title, onBack }: { readonly title: ReactNode; readonly onBack: () => void }) => (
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
function IngredientFood(props: { readonly food: { readonly name: string; readonly source: FoodSource; readonly verified: boolean }; readonly size: string; readonly values: Macros; readonly onChoose?: () => void }) {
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

function IngredientSearch(props: { readonly context: FoodsContext; readonly exclude: string | undefined; readonly onBack: () => void; readonly onChoose: (food: FoodSummary) => void }) {
  const [text, setText] = useState('');
  const search = useFoodSearch(props.context, text, '');
  const items = (search.data?.items ?? []).filter((f) => f.foodId !== props.exclude);
  return (
    <Screen centered gap={4} topBar={<StepBar title={t.recipes.chooseIngredient} onBack={props.onBack} />}>
      <Field type="search" label={t.foods.searchPlaceholder} hideLabel autoFocus placeholder={t.foods.searchPlaceholder} leading={<SearchIcon />} value={text} onChange={(e) => setText(e.target.value)} />
      {!searchText(text) ? null : search.isPending ? (
        <Loading what={t.recipes.ingredients} />
      ) : items.length === 0 ? (
        <EmptyState tone="alimentacao" illustration={<SearchIcon />} title={t.addFood.nothingFound(text.trim())} />
      ) : (
        <div className="mfp-nutri-stack">
          {items.map((f) => (
            <IngredientFood key={f.foodId} food={f} size={amount(f.baseAmount ?? 100, unitOf(f))} values={f.perDefault} onChoose={() => props.onChoose(f)} />
          ))}
        </div>
      )}
    </Screen>
  );
}

function IngredientQuantity(props: { readonly context: FoodsContext; readonly foodId: string; readonly duplicate: boolean; readonly onBack: () => void; readonly onDone: (ingredient: FoodIngredient) => void }) {
  const food = useFood(props.context, props.foodId);
  if (food.data) return <QuantityForm {...props} food={food.data} />;
  return (
    <Screen centered gap={4} topBar={<StepBar title={t.recipes.ingredient} onBack={props.onBack} />}>
      {food.isError ? <EmptyState role="alert" tone="danger" title={t.common.loadError} /> : <Loading shape="item" what={t.recipes.ingredient} />}
    </Screen>
  );
}

function QuantityForm(props: { readonly food: FoodDetail; readonly duplicate: boolean; readonly onBack: () => void; readonly onDone: (ingredient: FoodIngredient) => void }) {
  const { food, duplicate } = props;
  const unit = unitOf(food);
  const measures = recordableMeasures(food);
  const [measureId, setMeasureId] = useState(food.defaultMeasureId ?? (unit === 'mL' ? 'milliliter' : 'gram'));
  const [quantity, setQuantity] = useState('');
  const [tried, setTried] = useState(false);
  const measure = measures.find((m) => m.measureId === measureId) ?? measures[0]!;
  // Grams and millilitres are typed in oz and fl oz in US, and kept in g and mL (RN-ALI-ALIMENTO-011).
  const typed = parseQuantity(quantity);
  const stored = typed === null ? null : storedQuantity(typed, measure.measureId);
  const baseAmount = stored === null ? 0 : round2(measure.baseAmount * stored);
  const values = scaleMacros(food.per100, baseAmount);

  const add = () => {
    setTried(true);
    if (stored === null || duplicate) return;
    props.onDone({ foodId: food.foodId, measureId: measure.measureId, name: food.name, measureName: measure.name ?? measure.kind, quantity: stored, values, baseAmount, baseUnit: unit });
  };

  return (
    <Screen
      centered
      gap={3}
      topBar={<StepBar title={t.recipes.ingredient} onBack={props.onBack} />}
      dock={
        <ActionDock className="mfp-nutri-action-dock" role="group" aria-label={t.common.mainAction}>
          <Button size="lg" onClick={add}>
            {t.nutrition.add}
          </Button>
        </ActionDock>
      }
    >
      <IngredientFood food={food} size={basis(unit)} values={food.per100} />
      {duplicate ? <Banner tone="danger" role="alert">{t.foods.duplicateIngredient}</Banner> : null}
      <div className="mfp-nutri-qty">
        <Field label={t.addFood.howMuch} inputMode="decimal" value={quantity} error={tried && stored === null ? t.addFood.quantityInvalid : undefined} onChange={(e) => setQuantity(e.target.value)} />
        <SelectField label={t.nutrition.measure} value={measure.measureId} options={measures.map((m) => ({ value: m.measureId, label: measureOption(m, unit) }))} onChange={(e) => setMeasureId(e.target.value)} />
      </div>
      {stored === null ? null : <p className="mfp-nutri-note">{t.recipes.ingredientValues(amount(baseAmount, unit), num(values.kcal, 0), num(values.carbsG, 0), num(values.proteinG, 0), num(values.fatG, 0))}</p>}
    </Screen>
  );
}
