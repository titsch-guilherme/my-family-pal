// RF-ALI-RECEITA-003, -004, -006, -008, -012, -013: create or edit a recipe (prototype Receitas, states "criar", "editar",
// "escolherIngrediente" and "ingrediente"). Values per serving are computed from the ingredients as they are added (no field to type them,
// RF-006 C02). The recipe being written survives a trip to register a missing food, and the food registered comes
// back as the ingredient to measure (RF-003 C05, DIV-197).

import { ActionDock, Banner, Button, Checkbox, Chip, EmptyState, Field, FoodBadge, FoodItem, ListItem, Screen, SelectField, foodItemLinkStyle, useSnackbar } from '@mfp/ui';
import { routes, withoutThousands } from '@mfp/web-navigation';
import { useEffect, useId, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { useRecipesGateway } from '../../../di/recipes-dependencies.tsx';
import {
  EMPTY_FORM,
  formInput,
  formOf,
  ingredientValues,
  MEAL_GROUPS,
  parseQuantity,
  perServing,
  validateForm,
  type FoodDetail,
  type FoodSummary,
  type FormField,
  type RecipeForm,
  type RecipeIngredient,
} from '../../../domain/recipe.ts';
import { commandErrorText } from './error-text.ts';
import { SaveError } from './SaveError.tsx';
import { foodAmount, groupName, ingredientMeasures, ingredientMeta, kcal, measureOption, fieldQuantity, num, weeksText } from './format.ts';
import { plainMeasureBase, quantityError, storedQuantity, typedQuantity, useFoodUnits, useUnitsChange } from './food-units.ts';
import { BarcodeIcon, PlusIcon, SearchIcon } from './icons.tsx';
import { IngredientBarcode } from './IngredientBarcode.tsx';
import { Loading, RecipeBar } from './RecipeBar.tsx';
import { clearDraft, loadDraft, saveDraft } from './recipe-draft.ts';
import { t } from './texts.ts';
import { errorCode, firstRead, searchText, useFood, useFoodSearch, useRecipe, useRecipeAction, useRecipesContext } from './use-recipes.ts';

type Step = { readonly kind: 'form' } | { readonly kind: 'search' } | { readonly kind: 'barcode' } | { readonly kind: 'quantity'; readonly foodId: string; readonly editing?: RecipeIngredient; readonly fresh?: boolean };

/** The food the registration form sends back (`?food=`), with `returnTo` given by this form (RF-003 C05). */
export const REGISTERED_FOOD = 'food';
/** Giving up on registering the product of a barcode comes back to "Escolha o ingrediente" (RN-ALI-ALIMENTO-024). */
export const PICKING = 'picking';

const FIELD_TEXT: Record<FormField, () => string> = {
  name: () => t.recipes.nameRequired,
  meals: () => t.recipes.pickOneMeal,
  servings: () => t.recipes.servingsInvalid,
  prepMinutes: () => t.recipes.prepInvalid,
  ingredients: () => t.recipes.addOneIngredient,
};

/** "Adicionar alimento" that opened this form, of the diary (`?from=diary`, RF-ALI-DIARIO-003 C04) or for a meal of the menu (`?from=menu`, RN-ALI-CARDAPIO-027), or null. */
function diaryAdd(params: URLSearchParams, extra: Record<string, string> = {}): string | null {
  const { from, date, meal, returnTo, room, swap } = Object.fromEntries(params) as Partial<Record<string, string>>;
  if (from === 'menu' && date && meal && returnTo) return `${routes.foods.forMenu({ date, meal, returnTo, room: Number(room), swap: !!swap })}&${new URLSearchParams(extra)}`;
  if (from !== 'diary') return null;
  const kept = ['member', 'date', 'meal'].flatMap((k) => (params.get(k) ? [[k, params.get(k)!]] : []));
  const query = new URLSearchParams([...kept, ...Object.entries(extra)]).toString();
  return `${routes.diary.root()}/add${query ? `?${query}` : ''}`;
}

export function RecipeFormPage() {
  const { recipeId } = useParams();
  const [params] = useSearchParams();
  const context = useRecipesContext();
  const recipe = useRecipe(context.data, recipeId ?? '');
  const draftId = recipeId ?? 'new';
  const back = recipeId ? routes.recipes.recipe(recipeId) : (diaryAdd(params) ?? routes.recipes.root());
  const title = recipeId ? t.recipes.editTitle : t.recipes.newRecipeTitle;

  const first = firstRead(context, recipe);
  if (recipeId ? first.loading : context.isPending) {
    return (
      <Screen centered gap={5} topBar={<RecipeBar title={title} back={back} />}>
        <Loading shape="item" />
      </Screen>
    );
  }
  if (!context.data || (recipeId && !recipe.data)) {
    return (
      <Screen centered gap={5} topBar={<RecipeBar title={title} back={back} />}>
        <EmptyState
          role="alert"
          tone="danger"
          title={t.common.loadError}
          actions={errorCode(recipe.error) === 'recipe-not-found' ? undefined : <Button variant="outline" onClick={first.retry}>{t.common.retry}</Button>}
        />
      </Screen>
    );
  }
  if (!context.data.canEdit) {
    return (
      <Screen centered gap={5} topBar={<RecipeBar title={title} back={back} />}>
        <EmptyState role="alert" tone="alimentacao" title={t.foods.errorAdultRequired} />
      </Screen>
    );
  }
  const initial = loadDraft(draftId) ?? (recipe.data ? formOf(recipe.data) : EMPTY_FORM);
  return <RecipeFormScreen key={draftId} draftId={draftId} recipeId={recipeId} initial={initial} back={back} title={title} menuWeeks={recipe.data?.menuWeeks ?? []} />;
}

function RecipeFormScreen(props: { readonly draftId: string; readonly recipeId: string | undefined; readonly initial: RecipeForm; readonly back: string; readonly title: string; readonly menuWeeks: readonly string[] }) {
  useFoodUnits();
  const { draftId, recipeId, back, title } = props;
  const navigate = useNavigate();
  const gateway = useRecipesGateway();
  const snackbar = useSnackbar();
  const context = useRecipesContext();
  const action = useRecipeAction();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const registered = params.get(REGISTERED_FOOD);
  const picking = params.has(PICKING);
  const [form, setForm] = useState<RecipeForm>(props.initial);
  const [step, setStep] = useState<Step>(registered ? { kind: 'quantity', foodId: registered, fresh: true } : picking ? { kind: 'search' } : { kind: 'form' });

  // The food registered for this recipe, or the search, is now the open step; the address goes back to the plain form.
  useEffect(() => {
    if (registered || picking) setParams((p) => (p.delete(REGISTERED_FOOD), p.delete(PICKING), p), { replace: true });
  }, [registered, picking, setParams]);
  const [showErrors, setShowErrors] = useState(false);
  const mealsHelpId = useId();

  useEffect(() => saveDraft(draftId, form), [draftId, form]);

  const ctx = context.data!;
  const change = (patch: Partial<RecipeForm>) => setForm((f) => ({ ...f, ...patch }));
  const errors = validateForm(form);
  const shown = (field: FormField) => (showErrors && errors[field] ? FIELD_TEXT[field]() : undefined);

  /** Each save the form refused: the first field in error comes into view (DIV-1163). */
  const [refused, setRefused] = useState(0);
  useEffect(() => {
    if (refused === 0) return;
    const wrong = document.querySelector('#recipe-form [aria-invalid="true"], #recipe-form [role="alert"]');
    const control = wrong?.matches('input') ? wrong : wrong?.querySelector('input');
    if (control instanceof HTMLElement) control.focus();
    else wrong?.scrollIntoView?.({ block: 'center' });
  }, [refused]);

  const save = async () => {
    setShowErrors(true);
    if (Object.keys(errors).length > 0) {
      // The refusal of the service was about what was sent: left there, it would take the place of the field to correct.
      action.setError(undefined);
      return setRefused((n) => n + 1);
    }
    const input = formInput(form);
    const done = await action.run(async () => (recipeId ? (await gateway.updateRecipe(ctx.familyId, recipeId, input), recipeId) : (await gateway.createRecipe(ctx.familyId, input)).recipeId));
    if (!done.ok) return;
    clearDraft(draftId);
    snackbar({ text: t.recipes.saved });
    const toDiary = recipeId ? null : diaryAdd(params, { createdRecipe: done.value });
    void navigate(toDiary ?? routes.recipes.recipe(done.value), { replace: true, state: { fresh: true } });
  };

  // The missing food is registered in the food form, which comes back here; the recipe waits in its draft.
  const createFood = (extra: Record<string, string> = {}) => {
    saveDraft(draftId, form);
    void navigate(`${routes.foods.root()}/new?${new URLSearchParams({ ...extra, returnTo: location.pathname })}`);
  };

  if (step.kind === 'barcode') {
    return (
      <IngredientBarcode
        context={ctx}
        onFound={(foodId) => setStep({ kind: 'quantity', foodId })}
        onCreate={(barcode) => createFood({ barcode })}
        onSearchByName={() => setStep({ kind: 'search' })}
      />
    );
  }
  if (step.kind === 'search') {
    return (
      <IngredientSearch
        onBack={() => setStep({ kind: 'form' })}
        onChoose={(food) => setStep({ kind: 'quantity', foodId: food.foodId })}
        onCreateFood={() => createFood()}
        onBarcode={() => setStep({ kind: 'barcode' })}
      />
    );
  }
  if (step.kind === 'quantity') {
    const taken = form.ingredients.some((i) => i.foodId === step.foodId && i.foodId !== step.editing?.foodId);
    return (
      <IngredientQuantity
        foodId={step.foodId}
        fresh={step.fresh === true}
        editing={step.editing}
        duplicate={taken}
        onBack={() => setStep(step.editing ? { kind: 'form' } : { kind: 'search' })}
        onDone={(ingredient) => {
          change({ ingredients: step.editing ? form.ingredients.map((i) => (i.foodId === step.editing!.foodId ? ingredient : i)) : [...form.ingredients, ingredient] });
          setStep({ kind: 'form' });
        }}
        onRemove={() => {
          change({ ingredients: form.ingredients.filter((i) => i.foodId !== step.editing?.foodId) });
          setStep({ kind: 'form' });
        }}
      />
    );
  }

  const servings = Number(form.servings);
  const per = servings >= 1 && servings <= 50 && form.ingredients.length > 0 ? perServing(form.ingredients, servings) : null;
  const error = commandErrorText(action.error);

  return (
    <Screen
      centered
      gap={4}
      topBar={<RecipeBar title={title} back={back} onBack={() => clearDraft(draftId)} />}
      bodyAs="form"
      bodyProps={{ id: 'recipe-form', noValidate: true, onSubmit: (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); void save(); } } as never}
      dock={
        <ActionDock className="mfp-nutri-action-dock">
          <Button type="submit" form="recipe-form" busy={action.busy}>
            {recipeId ? t.recipes.saveChanges : t.recipes.save}
          </Button>
        </ActionDock>
      }
    >
      {error ? <SaveError>{error}</SaveError> : null}
      {/* RF-ALI-RECEITA-004 C02 (RN-ALI-RECEITA-006): the menus that use it keep the values; generating again uses the new version. */}
      {props.menuWeeks.length > 0 ? <Banner tone="info">{t.recipes.inMenuEditNote(weeksText(props.menuWeeks))}</Banner> : null}
      {/* The form itself is a 12 dp stack (prototype `sx-stack`); the notices above it keep the body's 16 dp. */}
      <div className="mfp-nutri-stack">
      <Field label={t.nutrition.name} value={form.name} maxLength={80} error={shown('name')} onChange={(e) => change({ name: e.target.value })} />
      <fieldset className="mfp-nutri-fieldset" aria-describedby={mealsHelpId} aria-invalid={shown('meals') ? true : undefined}>
        <legend className="mfp-field__label">{t.recipes.mealsQuestion}</legend>
        {MEAL_GROUPS.map((g) => (
          <Checkbox
            key={g}
            label={groupName(g)}
            checked={form.groups.includes(g)}
            onChange={(e) => change({ groups: e.target.checked ? MEAL_GROUPS.filter((x) => x === g || form.groups.includes(x)) : form.groups.filter((x) => x !== g) })}
          />
        ))}
        {shown('meals') ? (
          <p className="mfp-field__error" id={mealsHelpId} role="alert" style={{ display: 'flex' }}>
            {shown('meals')}
          </p>
        ) : (
          <p className="mfp-field__help" id={mealsHelpId}>
            {t.recipes.mealsHint}
          </p>
        )}
      </fieldset>
      <div className="mfp-nutri-fields">
        <Field label={t.recipes.yieldField} inputMode="numeric" value={form.servings} error={shown('servings')} onChange={(e) => change({ servings: e.target.value })} />
        <Field label={t.recipes.prepTime} optionalLabel={t.nutrition.optional} inputMode="numeric" unit="min" value={form.prepMinutes} error={shown('prepMinutes')} onChange={(e) => change({ prepMinutes: e.target.value })} />
      </div>
      <p className="mfp-nutri-group">{t.recipes.ingredients}</p>
      {form.ingredients.length > 0 ? (
        <ul className="mfp-list">
          {form.ingredients.map((i) => (
            <li key={i.foodId}>
              <ListItem as="button" title={i.name} meta={ingredientMeta(i)} trailing={`${kcal(i.values.kcal)} kcal`} onClick={() => setStep({ kind: 'quantity', foodId: i.foodId, editing: i })} />
            </li>
          ))}
        </ul>
      ) : null}
      {shown('ingredients') ? (
        <p className="mfp-field__error" role="alert" style={{ display: 'flex' }}>
          {shown('ingredients')}
        </p>
      ) : null}
      <Button variant="secondary" type="button" icon={<PlusIcon />} onClick={() => setStep({ kind: 'search' })}>
        {t.recipes.addIngredient}
      </Button>
      {per ? (
        <section className="mfp-nutri-panel" aria-label={t.nutrition.calories}>
          <div className="mfp-nutri-row">
            <p className="mfp-nutri-big">
              {kcal(per.kcal)}
              <small>{t.recipes.perServingUnit}</small>
            </p>
            <span className="mfp-nutri-note">{t.recipes.calculated}</span>
          </div>
        </section>
      ) : null}
      <div className="mfp-field">
        <label className="mfp-field__label" htmlFor="recipe-instructions">
          {t.recipes.instructions}
          <span className="mfp-field__optional"> {t.nutrition.optional}</span>
        </label>
        <textarea className="mfp-field__input" id="recipe-instructions" rows={3} maxLength={4000} placeholder={t.recipes.instructionsPlaceholder} value={form.instructions} onChange={(e) => change({ instructions: e.target.value })} />
      </div>
      </div>
    </Screen>
  );
}

/* ------------------------------------------------------------------------------------- ingredient */

const sourceName = (source: 'base' | 'family') => (source === 'base' ? t.foods.baseCatalog : t.recipes.familyCatalog);

function foodMacros(m: { readonly carbsG: number; readonly proteinG: number; readonly fatG: number }) {
  // Less than 1 g keeps a decimal: "G 0,5 g" (prototype Receitas, `ingredienteFlexivel`).
  const grams = (n: number) => num(n, n < 1 ? 1 : 0);
  return [
    { kind: 'carbs' as const, text: t.foods.carbsShort(grams(m.carbsG)) },
    { kind: 'protein' as const, text: t.foods.proteinShort(grams(m.proteinG)) },
    { kind: 'fat' as const, text: t.foods.fatShort(grams(m.fatG)) },
  ];
}

function IngredientSearch(props: { readonly onBack: () => void; readonly onChoose: (food: FoodSummary) => void; readonly onCreateFood: () => void; readonly onBarcode: () => void }) {
  const context = useRecipesContext();
  const [text, setText] = useState('');
  const search = useFoodSearch(context.data, text);
  const items = search.data?.items ?? [];
  const searching = searchText(text) !== '';
  return (
    <Screen centered gap={4} topBar={<RecipeBar title={t.recipes.chooseIngredient} onBack={props.onBack} />}>
      <Field type="search" label={t.foods.searchPlaceholder} hideLabel autoFocus placeholder={t.foods.searchPlaceholder} leading={<SearchIcon />} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="mfp-nutri-chips">
        <Chip mode="action" icon={<BarcodeIcon />} onClick={props.onBarcode}>
          {t.addFood.barcode}
        </Chip>
      </div>
      {!searching ? null : search.isPending ? (
        <Loading shape="list" what={t.recipes.ingredients} />
      ) : items.length === 0 ? (
        <EmptyState tone="alimentacao" illustration={<SearchIcon />} title={t.addFood.nothingFound(text.trim())} body={t.addFood.nothingFoundBody} actions={<Button onClick={props.onCreateFood}>{t.foods.createFood}</Button>} />
      ) : (
        <div className="mfp-nutri-stack">
          {items.map((f) => (
            <FoodItem
              key={f.foodId}
              name={f.name}
              meta={t.recipes.foodLine(sourceName(f.source), foodAmount(f.baseAmount ?? 100, f.baseUnit ?? 'g', 0), kcal(f.perDefault.kcal))}
              badges={f.verified ? <FoodBadge kind="verified">{t.foods.verified}</FoodBadge> : null}
              macrosLabel={t.nutrition.macros}
              macros={foodMacros(f.perDefault)}
              link={(content) => (
                <button type="button" style={{ ...foodItemLinkStyle, background: 'none', border: 0, padding: 0, font: 'inherit', textAlign: 'start', cursor: 'pointer', width: '100%' }} onClick={() => props.onChoose(f)}>
                  {content}
                </button>
              )}
            />
          ))}
        </div>
      )}
    </Screen>
  );
}

function IngredientQuantity(props: {
  readonly foodId: string;
  readonly fresh: boolean;
  readonly editing: RecipeIngredient | undefined;
  readonly duplicate: boolean;
  readonly onBack: () => void;
  readonly onDone: (ingredient: RecipeIngredient) => void;
  readonly onRemove: () => void;
}) {
  const context = useRecipesContext();
  const food = useFood(context.data, props.foodId, props.fresh);
  const topBar = <RecipeBar title={t.recipes.ingredient} onBack={props.onBack} />;
  if (!food.data) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        {food.isError ? <EmptyState role="alert" tone="danger" title={t.common.loadError} /> : <Loading shape="item" what={t.recipes.ingredient} />}
      </Screen>
    );
  }
  return <QuantityForm food={food.data} {...props} topBar={topBar} />;
}

function QuantityForm(props: { readonly food: FoodDetail; readonly editing: RecipeIngredient | undefined; readonly duplicate: boolean; readonly topBar: React.ReactNode; readonly onDone: (i: RecipeIngredient) => void; readonly onRemove: () => void }) {
  const { food, editing } = props;
  const unit = food.state === 'liquid' ? 'mL' : 'g';
  const measures = ingredientMeasures(food);
  const preferred = editing?.measureId ?? food.defaultMeasureId ?? (unit === 'mL' ? 'milliliter' : 'gram');
  const initialMeasure = measures.some((m) => m.measureId === preferred) ? preferred : measures[0]!.measureId;
  const [measureId, setMeasureId] = useState(initialMeasure);
  // Grams and millilitres are typed in oz and fl oz in US, and kept in g and mL (RN-ALI-ALIMENTO-011).
  const initialText = editing ? fieldQuantity(typedQuantity(editing.quantity, editing.measureId)) : '';
  const [quantity, setQuantity] = useState(initialText);
  useUnitsChange(() => {
    if (!plainMeasureBase(measureId)) return;
    setQuantity(initialText);
    setMeasureId(initialMeasure);
  });
  const [flexible, setFlexible] = useState(editing?.flexible === true);
  // An ingredient without calories does not help with any target (RN-ALI-RECEITA-014).
  const canFlex = food.per100.kcal > 0;
  const [tried, setTried] = useState(false);
  const measure = measures.find((m) => m.measureId === measureId)!;
  const typed = parseQuantity(withoutThousands(quantity));
  const q = typed === null ? null : editing && quantity === initialText && measureId === editing.measureId ? editing.quantity : storedQuantity(typed, measureId);
  const computed = q === null ? null : ingredientValues(food, measure, q);

  const done = () => {
    setTried(true);
    if (q === null || !computed || props.duplicate) return;
    props.onDone({
      foodId: food.foodId,
      measureId,
      name: food.name,
      measureName: measure.name ?? measure.kind,
      quantity: q,
      values: computed.values,
      baseAmount: computed.baseAmount,
      baseUnit: unit,
      allergens: food.allergens ?? [],
      flexible: canFlex && flexible,
    });
  };

  return (
    <Screen
      centered
      gap={3}
      topBar={props.topBar}
      dock={
        <ActionDock className="mfp-nutri-action-dock">
          {editing ? (
            <Button variant="text" onClick={props.onRemove}>
              {t.recipes.removeIngredient}
            </Button>
          ) : null}
          <Button onClick={done}>{editing ? t.recipes.saveChanges : t.nutrition.add}</Button>
        </ActionDock>
      }
    >
      <FoodItem
        name={food.name}
        meta={t.recipes.foodLine(sourceName(food.source), `${num(100, 0)} ${unit}`, kcal(food.per100.kcal))}
        badges={food.verified ? <FoodBadge kind="verified">{t.foods.verified}</FoodBadge> : null}
        macrosLabel={t.nutrition.macros}
        macros={foodMacros(food.per100)}
      />
      {props.duplicate ? <Banner tone="danger" role="alert">{t.recipes.duplicateIngredient}</Banner> : null}
      <div className="mfp-nutri-qty">
        <Field label={t.addFood.howMuch} inputMode="decimal" value={quantity} error={tried && q === null ? quantityError(quantity) : undefined} onChange={(e) => setQuantity(e.target.value)} />
        <SelectField label={t.nutrition.measure} value={measureId} options={measures.map((m) => ({ value: m.measureId, label: measureOption(m, unit) }))} onChange={(e) => setMeasureId(e.target.value)} />
      </div>
      {computed ? (
        <p className="mfp-nutri-note">
          {t.recipes.ingredientValues(foodAmount(computed.baseAmount, unit), kcal(computed.values.kcal), num(computed.values.carbsG, 0), num(computed.values.proteinG, 0), num(computed.values.fatG, 0))}
        </p>
      ) : null}
      {canFlex ? <Checkbox label={t.recipes.flexibleQuantity} description={t.recipes.flexibleQuantityHint} checked={flexible} onChange={(e) => setFlexible(e.target.checked)} /> : null}
    </Screen>
  );
}
