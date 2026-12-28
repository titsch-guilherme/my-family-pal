// The ingredients of a dish while it is logged or edited (RF-ALI-DIARIO-019, RN-ALI-DIARIO-022; prototypes Diario
// `registrarFlexivel`, `registrarOutros`, `editarFlexivel` and AdicionarAlimento `receitaFlexivel`): a bar for each
// flexible one and, closed, the list of the others to take out or change. It changes only the entry.

import { Checkbox, EnergySummaryCompact, Slider } from '@mfp/ui';
import { useState } from 'react';
import type { FoodDiary } from '../../../../domain/diary.ts';
import { backToRecipe, dishAt, ingredientBar, isChanged, isEaten, valuesOf, withAmounts, type Dish, type DishIngredient } from '../../../../domain/dish.ts';
import type { Macros } from '../../../../domain/food.ts';
import { joinNames } from '../format.ts';
import { t } from '../texts.ts';
import { ingredientNumber, ingredientText, ingredientUnit, ingredientUnitName, kcal, lowerFirst, macroLines, macroPercent, summaryNumbers, typedIngredient } from './diary-format.ts';

/** The day in one line, "Restam 953 kcal"; without a target, only what was eaten. */
export function DaySummaryCompact({ diary }: { readonly diary: Pick<FoodDiary, 'targets' | 'totals'> }) {
  const n = summaryNumbers(diary);
  if (n.target === null || n.remaining === null) {
    return <EnergySummaryCompact label={t.diary.daySummary} progress={0} main={<>{t.diary.consumed} <strong>{kcal(n.consumed)}</strong> kcal</>} />;
  }
  return (
    <EnergySummaryCompact
      label={t.diary.daySummary}
      progress={n.consumed / n.target}
      over={n.over}
      ringLabel={t.diary.consumedOf(kcal(n.consumed), kcal(n.target))}
      main={n.over ? <>{t.diary.above} <strong>+{kcal(-n.remaining)}</strong> kcal</> : <>{t.diary.remaining} <strong>{kcal(n.remaining)}</strong> kcal</>}
      sub={t.diary.kcalOf(kcal(n.consumed), kcal(n.target))}
      macros={macroLines(diary.targets, diary.totals).map((m) => ({ kind: m.kind, label: m.label, short: m.short, text: '', percent: macroPercent(m), ariaLabel: t.diary.macroOf(m.label, kcal(m.consumed), kcal(m.target)) }))}
    />
  );
}

/** The day as it will be: with what is being logged, and without what the entry had before. */
export function dayWith<D extends Pick<FoodDiary, 'targets' | 'totals'>>(diary: D, added: Macros, before?: Macros): Pick<FoodDiary, 'targets' | 'totals'> {
  const sum = (key: keyof Macros) => Math.max(0, diary.totals[key] + added[key] - (before?.[key] ?? 0));
  return { targets: diary.targets, totals: { kcal: sum('kcal'), proteinG: sum('proteinG'), carbsG: sum('carbsG'), fatG: sum('fatG') } };
}

interface DishIngredientsProps {
  readonly dish: Dish;
  readonly onChange: (dish: Dish) => void;
  /** In the sheet, one after the other; on a page, a panel for the bars and one for the others. */
  readonly inSheet?: boolean;
  /** What the menu has for the member, for the note of the bar when it is not the recipe's amount. */
  readonly planned?: { readonly dish: Dish; readonly memberName: string | null };
}

export function DishIngredients({ dish, onChange, inSheet = false, planned }: DishIngredientsProps) {
  /** Where the last ingredient was about to leave the dish, which it cannot. */
  const [refused, setRefused] = useState<'bars' | 'others' | null>(null);
  const change = (from: 'bars' | 'others', foodId: string, amount: number) => {
    const next = withAmounts(dish, [{ foodId, amount }]);
    setRefused(next ? null : from);
    if (next) onChange(next);
  };
  const flexible = dish.ingredients.filter((i) => i.flexible);
  const others = dish.ingredients.filter((i) => !i.flexible);
  const refusal = (from: 'bars' | 'others') =>
    refused === from ? (
      <p className="mfp-nutri-note" role="alert">
        {inSheet ? t.diary.uncheckDishInstead : t.diary.keepOneIngredient}
      </p>
    ) : null;
  const inMenu = planned ? dishAt(planned.dish, dish.portion).ingredients : [];
  const bars = flexible.map((i) => {
    const menu = inMenu.find((x) => x.foodId === i.foodId);
    const bar = ingredientBar(i);
    const mark = ingredientText(i.recipeAmount, i);
    const inTheMenu = menu && isChanged(menu) ? ingredientText(menu.amount, i) : null;
    return (
      <Slider
        key={i.foodId}
        label={i.name}
        {...bar}
        value={i.amount}
        unit={ingredientUnit(i.amount, i)}
        format={(v) => ingredientNumber(v, i)}
        parse={(text) => typedIngredient(text, i)}
        numberLabel={t.menu.foodInUnit(i.name, ingredientUnitName(i))}
        valueText={t.menu.barValue(ingredientText(i.amount, i), mark)}
        reference={t.menu.inRecipe(mark)}
        effect={i.amount > 0 ? t.menu.kcalAmount(kcal(valuesOf(i).kcal)) : t.menu.notIncluded}
        note={inTheMenu === null ? null : planned!.memberName === null ? t.diary.plannedForYou(inTheMenu) : t.diary.plannedForMember(planned!.memberName, inTheMenu)}
        noteClassName="mfp-nutri-note"
        onChange={(v) => change('bars', i.foodId, v)}
      />
    );
  });
  const list =
    others.length > 0 ? (
      <OtherIngredients title={flexible.length > 0 ? t.diary.otherIngredients : t.recipes.ingredients} ingredients={others} onAmount={(foodId, amount) => change('others', foodId, amount)} onReset={() => { setRefused(null); onChange(backToRecipe(dish)); }}>
        {refusal('others')}
      </OtherIngredients>
    ) : null;
  if (inSheet) {
    return (
      <>
        {bars}
        {refusal('bars')}
        {list}
      </>
    );
  }
  return (
    <>
      {bars.length > 0 ? (
        <section className="mfp-nutri-panel mfp-nutri-bars" aria-labelledby="flexible-ingredients">
          <h3 id="flexible-ingredients">{t.menu.flexibleIngredients}</h3>
          {bars}
          {refusal('bars')}
        </section>
      ) : null}
      {list ? <section className="mfp-nutri-panel">{list}</section> : null}
    </>
  );
}

/** What changed among the others, in the closed line: "Sem creme de leite. Azeite em outra quantidade". */
function changesText(ingredients: readonly DishIngredient[]): string | null {
  const gone = ingredients.filter((i) => !isEaten(i)).map((i) => lowerFirst(i.name));
  const moved = ingredients.filter((i) => isEaten(i) && isChanged(i)).map((i) => i.name);
  const parts = [
    ...(gone.length > 0 ? [t.diary.withoutIngredients(joinNames(gone))] : []),
    ...(moved.length === 1 ? [t.diary.ingredientChanged(moved[0]!)] : moved.length > 1 ? [t.diary.ingredientsChanged(joinNames(moved))] : []),
  ];
  return parts.length > 0 ? parts.join('. ') : null;
}

function OtherIngredients(props: {
  readonly title: string;
  readonly ingredients: readonly DishIngredient[];
  readonly onAmount: (foodId: string, amount: number) => void;
  readonly onReset: () => void;
  readonly children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const changes = changesText(props.ingredients);
  return (
    <div className="mfp-nutri-others">
      <button type="button" className="mfp-nutri-others__head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>
          <strong>{props.title}</strong>
          <span className="mfp-nutri-note">{changes ?? t.diary.ingredientMissing}</span>
        </span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open ? (
        <>
          <ul className="mfp-nutri-others__list">
            {props.ingredients.map((i) => {
              const eaten = isEaten(i);
              return (
                <li key={i.foodId}>
                  <Checkbox
                    label={i.name}
                    description={eaten ? t.menu.kcalAmount(kcal(valuesOf(i).kcal)) : t.diary.notUsed}
                    checked={eaten}
                    disabled={i.recipeAmount === 0}
                    onChange={() => props.onAmount(i.foodId, eaten ? 0 : i.recipeAmount)}
                  />
                  {eaten && i.recipeAmount > 0 ? <AmountField ingredient={i} onAmount={(amount) => props.onAmount(i.foodId, amount)} /> : null}
                </li>
              );
            })}
          </ul>
          <p className="mfp-nutri-note">{t.diary.onlyThisEntry}</p>
        </>
      ) : null}
      {props.children}
      {changes ? (
        <button type="button" className="mfp-button mfp-button--text mfp-button--sm" onClick={props.onReset}>
          {t.diary.backToRecipe}
        </button>
      ) : null}
    </div>
  );
}

/** Zero takes the ingredient out only when the field loses the focus: it may be the start of "0,5". */
function AmountField({ ingredient, onAmount }: { readonly ingredient: DishIngredient; readonly onAmount: (amount: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const typed = draft === null ? null : typedIngredient(draft, ingredient);
  return (
    <span className="mfp-slider__value">
      <input
        className="mfp-slider__number"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        aria-label={t.diary.amountOfIngredient(lowerFirst(ingredient.name))}
        aria-invalid={draft !== null && typed === null ? true : undefined}
        value={draft ?? ingredientNumber(ingredient.amount, ingredient)}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setDraft(e.target.value);
          const next = typedIngredient(e.target.value, ingredient);
          if (next !== null && next > 0) onAmount(next);
        }}
        onBlur={() => {
          setDraft(null);
          if (typed === 0) onAmount(0);
        }}
      />
      <span>{ingredientUnit(ingredient.amount, ingredient)}</span>
    </span>
  );
}
