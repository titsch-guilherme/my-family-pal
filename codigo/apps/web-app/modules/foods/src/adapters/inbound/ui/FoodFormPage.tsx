// Cadastrar / editar alimento (RF-ALI-ALIMENTO-005, -006, -011, -012, -013 C03, -016; RF-ALI-RESTRICAO-006 C01 via the
// allergens screen afterwards). One form, as the approved prototype draws it (DEC-071): values per 100 g / 100 mL or
// per label serving, solid or liquid; blank calories are computed from the macros (4/4/9).
// Prototype Alimentos, states `criar` and `criarPorcao`; "Pelos ingredientes" is the composite food (CompositeFoodForm.tsx).

import { ActionDock, Banner, Button, EmptyState, Field, Screen, SegmentedControl, SelectField, useSnackbar } from '@mfp/ui';
import { routes, uiLocale, withoutThousands } from '@mfp/web-navigation';
import { useEffect, useId, useState, type ReactNode } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { emptyForm, formFromFood, isBarcode, kcalFromMacros, parseDecimal, servingToPer100, validateFoodForm, type FieldError, type FoodForm, type FoodsContext } from '../../../domain/food.ts';
import { useFoodsGateway } from '../../../di/foods-dependencies.tsx';
import { foodPaths } from './FoodDetailPage.tsx';
import { diaryAddFrom } from './BarcodePage.tsx';
import { BasisControl, CompositeFoodForm } from './CompositeFoodForm.tsx';
import { FoodBar, Loading } from './FoodBar.tsx';
import { StepBar } from './FoodPicker.tsx';
import { SaveError } from './SaveError.tsx';
import { forgetFoodDraft, keepFoodDraft, loadFoodDraft } from './food-draft.ts';
import { amount, categoryOptions, nutrientName, nutrientUnit, num } from './format.ts';
import { foodUnitLabel, storedAmount, useUnitsChange } from './food-units.ts';
import { t } from './texts.ts';
import { commandErrorText } from './error-text.ts';
import { errorCode, firstRead, useFood, useFoodAction, useFoodsContext } from './use-foods.ts';

/** The form with its numbers as read: "1.500" typed in Portuguese is 1500 (DEC-2011). */
const numbersOf = (form: FoodForm): FoodForm => ({
  ...form,
  kcal: withoutThousands(form.kcal),
  carbsG: withoutThousands(form.carbsG),
  proteinG: withoutThousands(form.proteinG),
  fatG: withoutThousands(form.fatG),
  servingAmount: withoutThousands(form.servingAmount),
  nutrients: Object.fromEntries(Object.entries(form.nutrients).map(([id, text]) => [id, withoutThousands(text)])),
});

/** Optional nutrients offered by the form, as in the prototype; on edit, also the ones the food already informs. */
const FORM_NUTRIENTS = ['fiber', 'sugars', 'sodium'] as const;

const errorText = (error: FieldError | undefined): string | undefined => {
  switch (error) {
    case 'name':
      return t.foods.errorNameRequired;
    case 'required':
      return t.foods.errorMacroRequired;
    case 'macrosOver100':
      return t.foods.errorMacrosOver100;
    case 'positive':
      return t.foods.errorPositive;
    case 'barcode':
      return t.foods.errorBarcode;
    default:
      return undefined;
  }
};

/**
 * Where a new food goes after "Salvar" when another screen sent the user here: only a recipe being written, which gets
 * the food back as `?food=` to measure it as an ingredient (RF-ALI-RECEITA-003 C05, DIV-197). Anything else is ignored.
 */
export function recipeReturn(value: string | null): string | null {
  const root = `${routes.recipes.root()}/`;
  return value && value.startsWith(root) && /^\/[\w/-]+$/.test(value) ? value : null;
}

/** The product of a barcode nobody has is registered by its label, as an ingredient (RN-ALI-ALIMENTO-024). */
const labelForm = (code: string): FoodForm => ({ ...emptyForm(code), basis: 'perServing' });

export function FoodFormPage() {
  const { foodId } = useParams();
  const editing = !!foodId;
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [searchParams] = useSearchParams();
  const codeParam = isBarcode(searchParams.get('barcode') ?? '') ? searchParams.get('barcode')! : '';
  const context = useFoodsContext();
  const food = useFood(context.data, foodId ?? '');
  const returnTo = editing ? null : recipeReturn(searchParams.get('returnTo'));
  // Whoever read the code has the label in hand, and a food made of ingredients keeps no code (ALI-P-73).
  const byLabel = !!returnTo && !!codeParam;
  const [empty] = useState<FoodForm>(() => (byLabel ? labelForm(codeParam) : emptyForm(codeParam)));
  const [basisChosen, setByIngredients] = useState<boolean | undefined>();
  const fromDiary = editing ? null : diaryAddFrom(searchParams);
  const back = editing ? routes.foods.food(foodId!) : ((returnTo && codeParam ? `${returnTo}?picking=1` : returnTo) ?? fromDiary ?? routes.foods.root());
  const title = editing ? t.foods.editFood : t.foods.createFood;
  const first = firstRead(context, food);
  if (editing ? first.loading : context.isPending) return <Screen centered topBar={<FoodBar title={title} back={back} />}><Loading shape="item" /></Screen>;
  const failed = !context.data || (editing && !food.data && errorCode(food.error) !== 'food-not-found');
  if (!context.data || (editing && (!food.data || food.data.source !== 'family')) || !context.data.canEdit) {
    return (
      <Screen centered topBar={<FoodBar title={title} back={back} />}>
        <EmptyState
          role="alert"
          tone="danger"
          title={t.common.loadError}
          actions={failed ? <Button variant="outline" onClick={first.retry}>{t.common.retry}</Button> : undefined}
        />
      </Screen>
    );
  }
  const done = (id: string) =>
    editing ? routes.foods.food(id) : returnTo ? `${returnTo}?food=${encodeURIComponent(id)}` : fromDiary ? diaryAddFrom(searchParams, codeParam ? { food: id } : { createdFood: id })! : routes.foods.root();
  const familyContext = context.data;
  const draftKey = [familyContext.familyId, familyContext.memberId, pathname + search].join('|');
  // Also kept when the way to give the values changes between typing them and the ingredients.
  const draft = loadFoodDraft(draftKey);
  const byIngredients = !byLabel && (basisChosen ?? draft?.byIngredients ?? false);
  const common = { context: familyContext, title, back, done, replace: !!returnTo, draftKey };
  if (byIngredients || food.data?.composition) {
    return (
      <CompositeFoodForm
        key={foodId ?? 'new'}
        {...common}
        name={(draft?.form ?? empty).name}
        category={(draft?.form ?? empty).category}
        editing={food.data}
        registerByCode={({ code, onBack, onSaved }) => (
          <FoodFormView
            context={familyContext}
            initial={labelForm(code)}
            foodId={undefined}
            topBar={<StepBar title={t.foods.createFood} onBack={onBack} />}
            onSaved={onSaved}
          />
        )}
        onBasis={(basis, { name, category }) => {
          keepFoodDraft(draftKey, { form: { ...(loadFoodDraft(draftKey)?.form ?? empty), basis, name, category }, byIngredients: false });
          setByIngredients(false);
        }}
      />
    );
  }
  return (
    <FoodFormView
      key={foodId ?? 'new'}
      context={familyContext}
      draftKey={draftKey}
      topBar={<FoodBar title={title} back={back} onBack={forgetFoodDraft} />}
      onSaved={(id) => void navigate(done(id), { replace: !!returnTo })}
      initial={draft?.form ?? (editing ? formFromFood(food.data!, uiLocale() === 'pt-BR' ? ',' : '.') : empty)}
      foodId={foodId}
      {...(byLabel
        ? {}
        : {
            onIngredients: (form: FoodForm) => {
              const composite = loadFoodDraft(draftKey)?.composite;
              keepFoodDraft(draftKey, { form, byIngredients: true, ...(composite ? { composite: { ...composite, name: form.name, category: form.category } } : {}) });
              setByIngredients(true);
            },
          })}
    />
  );
}

function FoodFormView(props: {
  readonly context: FoodsContext;
  readonly initial: FoodForm;
  readonly foodId: string | undefined;
  /** Where what is typed is kept; without it, nothing is (a step inside another form). */
  readonly draftKey?: string;
  readonly topBar: ReactNode;
  readonly onSaved: (foodId: string) => void;
  /** "Pelos ingredientes"; without it the values are only typed (the product of a barcode). */
  readonly onIngredients?: (form: FoodForm) => void;
}) {
  const { familyId } = props.context;
  const snackbar = useSnackbar();
  const gateway = useFoodsGateway();
  const action = useFoodAction();
  const formId = useId();
  const [form, setForm] = useState<FoodForm>(props.initial);
  const [submitted, setSubmitted] = useState(false);
  const { draftKey } = props;
  useEffect(() => {
    if (draftKey && form !== props.initial) keepFoodDraft(draftKey, { form });
  }, [draftKey, form, props.initial]);
  const editing = !!props.foodId;
  const set = <K extends keyof FoodForm>(key: K) => (value: FoodForm[K]) => setForm((f) => ({ ...f, [key]: value }));
  useUnitsChange(() => set('servingAmount')(''));
  const unit = form.state === 'liquid' ? 'mL' : 'g';
  const read = numbersOf(form);
  // The label serving is typed in oz or fl oz in US and kept in g or mL (RN-ALI-ALIMENTO-011).
  const typedServing = parseDecimal(read.servingAmount);
  const servingSi = typedServing !== undefined && Number.isFinite(typedServing) && typedServing > 0 ? storedAmount(typedServing, unit) : undefined;
  const { errors, input } = validateFoodForm(servingSi === undefined ? read : { ...read, servingAmount: String(servingSi) });
  const shown = submitted ? errors : {};
  const barcodeTaken = action.error === 'barcode-in-family';
  const perServing = form.basis === 'perServing';

  useEffect(() => {
    if (barcodeTaken) document.getElementById(`${formId}-barcode`)?.focus();
  }, [barcodeTaken, formId]);

  const save = async () => {
    setSubmitted(true);
    if (!input) {
      const first = Object.keys(errors)[0];
      if (first) document.getElementById(`${formId}-${first}`)?.focus();
      return;
    }
    const done = await action.run(async () => {
      if (props.foodId) {
        await gateway.updateFood(familyId, props.foodId, {
          name: input.name,
          ...(input.category ? { category: input.category } : {}),
          values: input.values,
          nutrients: input.nutrients ?? {},
        });
        return props.foodId;
      }
      return (await gateway.createFood(familyId, input)).foodId;
    });
    if (!done) return;
    if (draftKey) forgetFoodDraft();
    snackbar({ text: t.foods.saved });
    props.onSaved(done);
  };

  const macroField = (key: 'kcal' | 'carbsG' | 'proteinG' | 'fatG', label: string, fieldUnit: string) => (
    <Field
      id={`${formId}-${key}`}
      label={label}
      unit={fieldUnit}
      inputMode="decimal"
      value={form[key]}
      error={errorText(shown[key])}
      onChange={(e) => set(key)(e.target.value)}
    />
  );
  const macros = (
    <div className="mfp-nutri-fields">
      {macroField('kcal', t.nutrition.calories, 'kcal')}
      {macroField('carbsG', t.nutrition.carbs, 'g')}
      {macroField('proteinG', t.nutrition.protein, 'g')}
      {macroField('fatG', t.nutrition.fat, 'g')}
    </div>
  );
  const nameField = (
    <Field id={`${formId}-name`} label={t.nutrition.name} value={form.name} maxLength={80} error={errorText(shown.name)} onChange={(e) => set('name')(e.target.value)} />
  );
  const barcodeField = editing ? null : (
    <Field
      id={`${formId}-barcode`}
      label={t.addFood.barcode}
      {...(perServing ? {} : { optionalLabel: t.nutrition.optional })}
      inputMode="numeric"
      value={form.barcode}
      error={barcodeTaken ? t.foods.errorBarcodeTaken : errorText(shown.barcode)}
      onChange={(e) => {
        if (barcodeTaken) action.setError(undefined);
        set('barcode')(e.target.value);
      }}
    />
  );
  const basis = editing ? null : <BasisControl value={form.basis} ingredients={!!props.onIngredients} onChange={(value) => (value === 'ingredients' ? props.onIngredients?.(form) : set('basis')(value))} />;
  const extraNutrients = [...new Set([...FORM_NUTRIENTS, ...Object.keys(props.initial.nutrients)])];

  let body;
  if (perServing) {
    const serving = servingSi;
    const preview =
      serving && serving > 0 && !errors.carbsG && !errors.proteinG && !errors.fatG && !errors.servingAmount
        ? (() => {
            const values = { proteinG: parseDecimal(read.proteinG)!, carbsG: parseDecimal(read.carbsG)!, fatG: parseDecimal(read.fatG)! };
            const kcal = parseDecimal(read.kcal) ?? kcalFromMacros(values);
            const per100 = servingToPer100({ kcal, ...values }, serving);
            const measure = t.foods.measureEquals(form.servingName.trim() || t.nutrition.serving, amount(serving, unit));
            return t.foods.storedPer100(num(per100.kcal, 0), measure);
          })()
        : null;
    body = (
      <>
        {nameField}
        {barcodeField}
        {basis}
        <div className="mfp-nutri-fields">
          <Field
            id={`${formId}-servingAmount`}
            label={t.foods.labelServing}
            unit={foodUnitLabel(unit)}
            inputMode="decimal"
            value={form.servingAmount}
            error={errorText(shown.servingAmount)}
            onChange={(e) => set('servingAmount')(e.target.value)}
          />
          <Field id={`${formId}-servingName`} label={t.foods.servingName} optionalLabel={t.nutrition.optional} value={form.servingName} maxLength={40} onChange={(e) => set('servingName')(e.target.value)} />
        </div>
        {macros}
        {preview ? <p className="mfp-nutri-note">{preview}</p> : null}
      </>
    );
  } else {
    body = (
      <>
        {nameField}
        <SelectField
          label={t.foods.category}
          value={form.category}
          onChange={(e) => set('category')(e.target.value)}
          options={[{ value: '', label: '' }, ...categoryOptions()]}
        />
        {basis}
        {editing ? null : (
          <SegmentedControl
            mode="radio"
            label={t.foods.unitLabel}
            value={form.state}
            onChange={set('state')}
            items={[
              { id: 'solid', label: t.foods.solid },
              { id: 'liquid', label: t.foods.liquid },
            ]}
          />
        )}
        {macros}
        <p className="mfp-nutri-group">{t.foods.otherNutrientsOptional}</p>
        <div className="mfp-nutri-fields">
          {extraNutrients.map((id) => (
            <Field
              key={id}
              id={`${formId}-n-${id}`}
              label={nutrientName(id)}
              optionalLabel={t.nutrition.optional}
              unit={nutrientUnit(id)}
              inputMode="decimal"
              value={form.nutrients[id] ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, nutrients: { ...f.nutrients, [id]: e.target.value } }))}
            />
          ))}
        </div>
        {barcodeField}
      </>
    );
  }

  return (
    <Screen
      centered
      gap={4}
      topBar={props.topBar}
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
          <Button type="submit" form={formId} size="lg" busy={action.busy}>
            {t.common.save}
          </Button>
        </ActionDock>
      }
    >
      <div className="mfp-nutri-stack">
        {action.error && !barcodeTaken ? <SaveError>{commandErrorText(action.error)}</SaveError> : null}
        {body}
      </div>
    </Screen>
  );
}


