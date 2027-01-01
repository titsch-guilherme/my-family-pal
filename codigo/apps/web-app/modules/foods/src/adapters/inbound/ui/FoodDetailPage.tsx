// Food detail (RF-ALI-ALIMENTO-003, -004, -009, -013, -014, -015, -019; RF-ALI-RESTRICAO-006): a base item is read only
// and can be added to the family; a family food has the actions sheet (edit, measures, allergens, delete).
// Prototype Alimentos, states `detalheBase`, `detalheFamilia`, `acoes` and `excluir`.

import { ActionDock, Banner, Button, Dialog, EmptyState, FoodBadge, IconButton, ListItem, Screen, Sheet, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { authorName, defaultMeasureOf, markedGroups, type FoodDetail, type Measure } from '../../../domain/food.ts';
import { useFoodsGateway } from '../../../di/foods-dependencies.tsx';
import { FoodBar, Loading } from './FoodBar.tsx';
import { CaloriePanel, FactsPanel, RestrictionBadges, RestrictionNotes, isBranded, sourceLine } from './food-view.tsx';
import { useRestrictions } from './diary/use-diary.ts';
import { amount, categoryName, measureName, menuGroupName, num, scaleKcal, shortDate, unitOf } from './format.ts';
import { EditIcon, LeafIcon, MeasureIcon, MoreIcon, TrashIcon } from './icons.tsx';
import { t } from './texts.ts';
import { useFoodFormsOver } from './food-draft.ts';
import { commandErrorText } from './error-text.ts';
import { errorCode, firstRead, foodsKeys, useFood, useFoodAction, useFoodsContext } from './use-foods.ts';
import { useFoodUnits } from './food-units.ts';

export const foodPaths = {
  create: () => `${routes.foods.root()}/new`,
  edit: (foodId: string) => `${routes.foods.food(foodId)}/edit`,
  measures: (foodId: string) => `${routes.foods.food(foodId)}/measures`,
  allergens: (foodId: string) => `${routes.foods.food(foodId)}/allergens`,
  menuMeals: (foodId: string) => `${routes.foods.food(foodId)}/menu`,
};

const GRAMS_100 = 'per-100';

export function FoodDetailPage() {
  useFoodFormsOver();
  useFoodUnits();
  const { foodId = '' } = useParams();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const gateway = useFoodsGateway();
  const context = useFoodsContext();
  const food = useFood(context.data, foodId);
  const restrictions = useRestrictions(context.data?.familyId, context.data?.memberId ?? '');
  const action = useFoodAction();
  const [sheet, setSheet] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [chosen, setChosen] = useState<string | undefined>();
  const canEdit = context.data?.canEdit ?? false;

  const first = firstRead(context, food);
  if (first.loading) return <Screen centered topBar={<FoodBar title={t.nav.foods} back={routes.foods.root()} />}><Loading shape="item" /></Screen>;
  if (food.isError || !food.data || !context.data) {
    const gone = errorCode(food.error) === 'food-not-found';
    return (
      <Screen centered topBar={<FoodBar title={t.nav.foods} back={routes.foods.root()} />}>
        <EmptyState
          role="alert"
          tone={gone ? 'alimentacao' : 'danger'}
          title={gone ? t.foods.notFound : t.common.loadError}
          actions={gone ? undefined : <Button variant="outline" onClick={first.retry}>{t.common.retry}</Button>}
        />
      </Screen>
    );
  }

  const f = food.data;
  const family = f.source === 'family';
  const familyId = context.data.familyId;
  const notes = (
    <RestrictionNotes
      food={f}
      excluded={restrictions.data?.excludedAllergens ?? []}
      restrictions={restrictions.data?.restrictions ?? []}
      memberName={context.data.memberNames[context.data.memberId] ?? ''}
    />
  );
  const measures = f.measures;
  const defaultMeasure = defaultMeasureOf(f);
  // RF-ALI-ALIMENTO-004 C02: known from the read; the refusal covers a copy made by someone else meanwhile.
  const already = f.inFamily === true || action.error === 'already-in-family';

  const addToFamily = async () => {
    const choice = chosen && chosen !== defaultMeasure?.measureId ? choiceMeasure(f, chosen) : undefined;
    const pick = choice ? { ...(choice.measureId ? { measureId: choice.measureId } : {}), kind: choice.kind, ...(choice.name ? { name: choice.name } : {}), baseAmount: choice.baseAmount } : undefined;
    const done = await action.run(() => (pick ? gateway.addFoodToFamilyCatalog(familyId, f.foodId, pick) : gateway.addFoodToFamilyCatalog(familyId, f.foodId)));
    if (done) {
      snackbar({ text: t.foods.addedToFamily(f.name) });
      void navigate(routes.foods.root());
    }
  };
  const remove = async () => {
    const done = await action.run(async () => {
      await gateway.deleteFood(familyId, f.foodId);
      return true;
    }, foodsKeys.food(familyId, foodId));
    if (done) {
      setConfirmDelete(false);
      snackbar({ text: t.foods.deleted });
      void navigate(routes.foods.root());
    }
  };

  const author = f.createdBy ? authorName(context.data, f.createdBy) : undefined;
  const createdBy = author ? t.foods.createdBy(author, shortDate(f.createdAt ?? '')) : '';
  const topBar = (
    <FoodBar
      title={f.name}
      back={routes.foods.root()}
      actions={family && canEdit ? <IconButton label={t.nutrition.moreActions} onClick={() => setSheet(true)}><MoreIcon /></IconButton> : undefined}
    />
  );
  const dock =
    !family && canEdit && !already ? (
      <ActionDock className="mfp-nutri-action-dock" role="group" aria-label={t.common.mainAction}>
        <Button size="lg" busy={action.busy} onClick={() => void addToFamily()}>
          {t.foods.addToFamily}
        </Button>
      </ActionDock>
    ) : undefined;

  const overlays = (
    <>
      <Sheet open={sheet} title={f.name} onClose={() => setSheet(false)} closeLabel={t.common.close}>
        <ul className="mfp-list">
          <li>
            <ListItem as="button" leading={<EditIcon />} title={t.nutrition.edit} onClick={() => void navigate(foodPaths.edit(f.foodId))} />
          </li>
          <li>
            <ListItem as="button" leading={<MeasureIcon />} title={t.foods.measures} onClick={() => void navigate(foodPaths.measures(f.foodId))} />
          </li>
          {/* The allergens and diets of a composite food come from its ingredients (RN-ALI-ALIMENTO-020). */}
          {f.composition ? null : (
            <li>
              <ListItem as="button" leading={<LeafIcon />} title={t.foods.allergensAndDiets} onClick={() => void navigate(foodPaths.allergens(f.foodId))} />
            </li>
          )}
          <li>
            <ListItem
              as="button"
              leading={<TrashIcon />}
              title={t.nutrition.delete}
              style={{ color: 'var(--mfp-danger-fg)' }}
              onClick={() => {
                setSheet(false);
                setConfirmDelete(true);
              }}
            />
          </li>
        </ul>
      </Sheet>
      <Dialog
        open={confirmDelete}
        alert
        title={t.nutrition.deleteNamed(f.name)}
        body={t.foods.deleteBody}
        onClose={() => setConfirmDelete(false)}
        dismissible={!action.busy}
        actions={
          <>
            <Button variant="text" onClick={() => setConfirmDelete(false)} disabled={action.busy}>
              {t.common.cancel}
            </Button>
            <Button variant="danger" busy={action.busy} onClick={() => void remove()}>
              {t.nutrition.delete}
            </Button>
          </>
        }
      >
        {action.error && confirmDelete ? <p className="mfp-field__error" role="alert" style={{ display: 'flex' }}>{commandErrorText(action.error, action.details)}</p> : null}
      </Dialog>
    </>
  );

  return (
    <Screen centered gap={4} topBar={topBar} dock={dock} overlays={overlays}>
      <div className="mfp-nutri-stack">
        {family ? (
          <>
            <p className="mfp-nutri-note">{[f.category ? categoryName(f.category) : null, isBranded(f) ? f.brand : null, createdBy, f.barcode ? t.foods.barcodeLine(f.barcode) : null].filter(Boolean).join(' · ')}</p>
            <RestrictionBadges food={f} />
            {notes}
          </>
        ) : (
          <>
            <p className="mfp-nutri-note mfp-nutri-note--inline">
              {[t.foods.detailNoteBase(categoryName(f.category)), f.brand].filter(Boolean).join(' · ')}
              {f.barcode ? ` · ${t.foods.barcodeLine(f.barcode)}` : null}
              {f.verified ? (
                <>
                  {' · '}
                  <FoodBadge kind="verified">{t.foods.verified}</FoodBadge>
                </>
              ) : null}
            </p>
            {notes}
            {already ? <Banner tone="success">{t.foods.alreadyInFamily}</Banner> : <Banner tone="info">{t.foods.baseReadOnly}</Banner>}
            {action.error && !already ? <Banner tone="danger" role="alert">{commandErrorText(action.error)}</Banner> : null}
          </>
        )}
        <CaloriePanel food={f} measure={family ? defaultMeasure : (choiceMeasure(f, chosen ?? defaultMeasure?.measureId ?? GRAMS_100) ?? defaultMeasure)} />
        {family ? null : (
          <section className="mfp-nutri-panel" aria-labelledby="food-measures">
            <h2 id="food-measures">{t.foods.measures}</h2>
            <ul className="mfp-list" role={canEdit ? 'radiogroup' : undefined} aria-labelledby="food-measures">
              {measures.map((m) => (
                <li key={m.measureId}>
                  <MeasureRow food={f} measure={m} selected={(chosen ?? defaultMeasure?.measureId) === m.measureId} onPick={canEdit ? () => setChosen(m.measureId) : undefined} />
                </li>
              ))}
              <li>
                <ListItem
                  {...(canEdit ? { as: 'button' as const, role: 'radio', 'aria-checked': chosen === GRAMS_100, onClick: () => setChosen(GRAMS_100) } : {})}
                  title={amount(100, unitOf(f))}
                  meta={`${num(f.per100.kcal, 0)} kcal`}
                  selected={chosen === GRAMS_100}
                />
              </li>
            </ul>
          </section>
        )}
        <MenuMealsPanel food={f} onOpen={canEdit && !already ? () => void navigate(foodPaths.menuMeals(f.foodId)) : undefined} />
        <FactsPanel food={f} note={sourceLine(f) ?? (Object.keys(f.nutrientsPer100 ?? {}).length ? undefined : t.foods.otherNutrientsMissing)} />
      </div>
    </Screen>
  );
}

/** "No cardápio" (RF-ALI-ALIMENTO-019): the meals the generated menu can use the food in; a dependent only reads them. */
function MenuMealsPanel({ food, onOpen }: { readonly food: FoodDetail; readonly onOpen?: (() => void) | undefined }) {
  const meta = markedGroups(food.menuMeals).map(menuGroupName).join(' · ') || t.foods.menuMealsNone;
  return (
    <section className="mfp-nutri-panel" aria-labelledby="food-menu">
      <h2 id="food-menu">{t.diary.onTheMenu}</h2>
      <ul className="mfp-list">
        <li>{onOpen ? <ListItem as="button" title={t.foods.menuMeals} meta={meta} onClick={onOpen} /> : <ListItem title={t.foods.menuMeals} meta={meta} />}</li>
      </ul>
    </section>
  );
}

function MeasureRow({ food, measure, selected, onPick }: { readonly food: FoodDetail; readonly measure: Measure; readonly selected: boolean; readonly onPick?: (() => void) | undefined }) {
  const title = t.foods.measureLine('1', measureName(measure));
  const meta = amount(measure.baseAmount, unitOf(food));
  return onPick ? (
    <ListItem as="button" role="radio" aria-checked={selected} selected={selected} title={title} meta={meta} onClick={onPick} />
  ) : (
    <ListItem title={title} meta={meta} aria-label={`${title}, ${meta}, ${scaleKcal(food, measure.baseAmount)} kcal`} />
  );
}

/** The measure picked on the base detail, as the `defaultMeasure` of AddFoodToFamilyCatalog (RF-ALI-ALIMENTO-004 C01). */
function choiceMeasure(food: FoodDetail, measureId: string): Measure | undefined {
  if (measureId === GRAMS_100) return { measureId: '', kind: 'serving', name: amount(100, unitOf(food)), baseAmount: 100 };
  return food.measures.find((m) => m.measureId === measureId);
}
