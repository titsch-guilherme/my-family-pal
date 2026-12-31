// Alimento composto (RF-ALI-ALIMENTO-018, RN-ALI-ALIMENTO-020): a family food made of others. The serving is the sum of
// the ingredients, divided by the servings they make (RF-ALI-ALIMENTO-021), and has a name; no value is typed. Prototype Alimentos, state `criarComposto`; the ingredient is
// chosen and measured in two steps, as in a recipe (Receitas, `ingrediente`).

import { ActionDock, Banner, Button, Checkbox, Field, IconButton, ListItem, Screen, SegmentedControl, SelectField, useSnackbar } from '@mfp/ui';
import { useEffect, useId, useRef, useState, type ComponentProps } from 'react';
import { useNavigate } from 'react-router';
import { useFoodsGateway } from '../../../di/foods-dependencies.tsx';
import {
  MENU_MEAL_GROUPS,
  cleanName,
  mealsOfGroups,
  servingOf,
  servingsFrom,
  type FoodDetail,
  type FoodForm,
  type FoodIngredient,
  type FoodsContext,
  type MenuMealGroup,
} from '../../../domain/food.ts';
import { quantityText } from './diary/diary-format.ts';
import { commandErrorText } from './error-text.ts';
import { SaveError } from './SaveError.tsx';
import { forgetFoodDraft, keepFoodDraft, loadFoodDraft } from './food-draft.ts';
import { FoodBar } from './FoodBar.tsx';
import { FoodPicker } from './FoodPicker.tsx';
import { useFoodUnits } from './food-units.ts';
import { amount, categoryOptions, menuGroupName, num } from './format.ts';
import { PlusIcon, TrashIcon } from './icons.tsx';
import { t } from './texts.ts';
import { useFoodAction } from './use-foods.ts';

/** How the values of a new food are given; `ingredients` makes a composite one. */
export type Basis = FoodForm['basis'] | 'ingredients';

/** Three options do not fit side by side on a phone: the text wraps instead of leaving the screen (DEC-1675). */
const wrapping = (text: string) => <span style={{ whiteSpace: 'normal' }}>{text}</span>;

export function BasisControl({ value, ingredients = true, onChange }: { readonly value: Basis; readonly ingredients?: boolean; readonly onChange: (value: Basis) => void }) {
  return (
    <SegmentedControl
      mode="radio"
      label={t.foods.howToEnter}
      value={value}
      onChange={onChange}
      items={[
        { id: 'per100', label: wrapping(t.foods.per100g) },
        { id: 'perServing', label: wrapping(t.foods.perLabelServing) },
        ...(ingredients ? [{ id: 'ingredients' as const, label: wrapping(t.foods.byIngredients) }] : []),
      ]}
    />
  );
}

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
  /** Where what is filled in is kept (`food-draft.ts`). */
  readonly draftKey: string;
  /** Registers the product of a barcode nobody has, without leaving this form. */
  readonly registerByCode: ComponentProps<typeof FoodPicker>['registerByCode'];
  readonly onBasis: (basis: FoodForm['basis'], typed: { readonly name: string; readonly category: string }) => void;
}) {
  const { context, editing, draftKey } = props;
  useFoodUnits();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const gateway = useFoodsGateway();
  const action = useFoodAction();
  const formId = useId();
  const [picking, setPicking] = useState(false);
  const [kept] = useState(() => loadFoodDraft(draftKey)?.composite);
  const [name, setName] = useState(kept?.name ?? editing?.name ?? props.name);
  const [category, setCategory] = useState(kept?.category ?? editing?.category ?? props.category);
  const [servingName, setServingName] = useState(kept?.servingName ?? editing?.composition?.servingName ?? '');
  const [makes, setMakes] = useState(kept?.makes ?? String(editing?.composition?.servings ?? 1));
  const [ingredients, setIngredients] = useState<readonly FoodIngredient[]>(kept?.ingredients ?? editing?.composition?.ingredients ?? []);
  const [groups, setGroups] = useState<readonly MenuMealGroup[]>(kept?.groups ?? []);
  const [submitted, setSubmitted] = useState(false);
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) keepFoodDraft(draftKey, { composite: { name, category, servingName, makes, ingredients, groups } });
    opened.current = true;
  }, [draftKey, name, category, servingName, makes, ingredients, groups]);

  if (picking) {
    return (
      <FoodPicker
        context={context}
        titles={{ search: t.recipes.chooseIngredient, quantity: t.recipes.ingredient }}
        exclude={editing?.foodId}
        refuse={(foodId) => (ingredients.some((i) => i.foodId === foodId) ? t.foods.duplicateIngredient : undefined)}
        registerByCode={props.registerByCode}
        onBack={() => setPicking(false)}
        onDone={(ingredient) => {
          setIngredients((list) => [...list, ingredient]);
          setPicking(false);
        }}
      />
    );
  }

  const input = { name: cleanName(name), servingName: cleanName(servingName) };
  const servings = servingsFrom(makes);
  const serving = servingOf(ingredients, servings);
  const servingAmount = amount(serving.amount, 'g');
  /** There is a serving to show: an invalid number of servings makes none. */
  const composed = ingredients.length > 0 && servings !== undefined;
  const servingHelp =
    servings !== undefined && servings > 1
      ? t.foods.compositeServingsHelp(amount(servingOf(ingredients).amount, 'g'), String(servings), servingAmount)
      : t.foods.compositeServingHelp(servingAmount);

  const save = async () => {
    setSubmitted(true);
    const wrong = !input.name ? 'name' : servings === undefined ? 'servings' : !input.servingName ? 'servingName' : undefined;
    if (wrong || servings === undefined) {
      document.getElementById(`${formId}-${wrong}`)?.focus();
      return;
    }
    const body = { ...input, servings, ...(category ? { category } : {}), ingredients: ingredients.map(({ foodId, measureId, quantity }) => ({ foodId, measureId, quantity })) };
    const saved = await action.run(async () => {
      if (!editing) return (await gateway.createCompositeFood(context.familyId, { ...body, ...(groups.length > 0 ? { menuMeals: mealsOfGroups(groups) } : {}) })).foodId;
      await gateway.updateCompositeFood(context.familyId, editing.foodId, body);
      return editing.foodId;
    });
    if (!saved) return;
    forgetFoodDraft();
    snackbar({ text: t.foods.saved });
    void navigate(props.done(saved), { replace: props.replace });
  };

  return (
    <Screen
      centered
      gap={4}
      topBar={<FoodBar title={props.title} back={props.back} onBack={forgetFoodDraft} />}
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
        {action.error ? <SaveError>{commandErrorText(action.error)}</SaveError> : null}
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
        <Button variant="secondary" type="button" icon={<PlusIcon />} onClick={() => setPicking(true)}>
          {t.recipes.addIngredient}
        </Button>
        <div className="mfp-nutri-fields">
          <Field
            id={`${formId}-servings`}
            label={t.recipes.yieldField}
            inputMode="numeric"
            value={makes}
            error={submitted && servings === undefined ? t.recipes.servingsInvalid : undefined}
            onChange={(e) => setMakes(e.target.value)}
          />
          <Field
            id={`${formId}-servingName`}
            label={t.foods.servingName}
            value={servingName}
            maxLength={40}
            help={composed ? servingHelp : undefined}
            error={submitted && !input.servingName ? t.foods.errorServingNameRequired : undefined}
            onChange={(e) => setServingName(e.target.value)}
          />
        </div>
        {composed ? (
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
