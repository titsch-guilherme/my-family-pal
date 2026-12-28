// The parts of "Ajustar refeição" (prototype Cardapio, states refeicao, refeicaoFlexivel and trocarReceita): who is being
// adjusted, the effect on that person's day and one bar for each thing that can change. RF-ALI-CARDAPIO-015.

import { Avatar, EnergySummaryCompact, Slider } from '@mfp/ui';
import { useEffect, useState } from 'react';
import { ingredientBar, ingredientValues, SERVING_BAR, valuesOf, withAmount, withServings, type Portion } from '../../../domain/adjust.ts';
import { isMet, parseServing, type MacroTargets, type Macros, type Member, type MenuContext, type MenuMeal } from '../../../domain/menu.ts';
import { amountNumber, amountText, amountUnit, amountUnitName, kcalText, nameOf, servingText, servingUnit, signed, typedAmount, weekdayName } from './format.ts';
import { MacroCoverage, toneOf } from './menu-view.tsx';
import { t } from './texts.ts';

/** The value once it stops changing: a screen reader hears the end of the drag, not each step. */
function useSettled(value: string, ms = 600): string {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
}

export function PeopleChips({ context, selected, onSelect }: { readonly context: MenuContext; readonly selected: string; readonly onSelect: (memberId: string) => void }) {
  return (
    <div className="mfp-nutri-members mfp-menu-people" role="group" aria-label={t.menu.adjustFor}>
      {context.members.map((m) => (
        <button key={m.memberId} type="button" className="mfp-chip" aria-pressed={m.memberId === selected} onClick={() => onSelect(m.memberId)}>
          <Avatar name={m.displayName} size="sm" tone={toneOf(context, m.memberId)} />
          {nameOf(m, context.memberId)}
        </button>
      ))}
    </div>
  );
}

const MACROS = [
  { kind: 'protein', short: 'P', key: 'proteinG', name: () => t.nutrition.protein, coverage: (p: string) => t.menu.proteinCoverage(p) },
  { kind: 'carbs', short: 'C', key: 'carbsG', name: () => t.nutrition.carbs, coverage: (p: string) => t.menu.carbsCoverage(p) },
  { kind: 'fat', short: 'G', key: 'fatG', name: () => t.nutrition.fat, coverage: (p: string) => t.menu.fatCoverage(p) },
] as const;

/** The bars go carbs, protein and fat, as in the diary; the coverage below them starts with protein. */
const BAR_ORDER = ['carbs', 'protein', 'fat'] as const;

/** The day of who is being adjusted, before and after: stays in sight while the bars move (RN-ALI-CARDAPIO-020 a). */
export function DayImpact(props: { readonly date: string; readonly member: Member; readonly me: string; readonly before: Macros; readonly now: Macros; readonly targets: MacroTargets | null; readonly swapped: boolean }) {
  const { before, now, targets } = props;
  const kcal = Math.round(now.kcal);
  const was = Math.round(before.kcal);
  const change = kcal === was ? (props.swapped ? t.menu.sameKcal : t.menu.dragToSee) : t.menu.kcalChange(kcalText(was), kcalText(kcal), signed(kcal - was));
  const heard = useSettled(kcal === was ? '' : change);
  const goal = targets?.kcal ?? 0;
  const left = goal - kcal;
  const ofTarget = t.diary.kcalOf(kcalText(kcal), kcalText(goal));
  const macros = MACROS.flatMap((m) => {
    const target = targets?.[m.key];
    return target ? [{ ...m, value: now[m.key], target, percent: Math.round((now[m.key] / target) * 100) }] : [];
  });
  const day = weekdayName(props.date);
  return (
    <section className="mfp-menu-impact" aria-label={t.menu.dayImpact}>
      <h3>{props.member.memberId === props.me ? t.menu.yourDay(day) : t.menu.dayOfMember(day, props.member.displayName)}</h3>
      {goal > 0 ? (
        <EnergySummaryCompact
          label={t.menu.dayImpact}
          progress={kcal / goal}
          ringLabel={ofTarget}
          over={left < 0}
          main={
            <>
              {left < 0 ? t.diary.above : t.diary.remaining} <strong>{left < 0 ? `+${kcalText(-left)}` : kcalText(left)}</strong> kcal
            </>
          }
          sub={ofTarget}
          macros={BAR_ORDER.flatMap((kind) => macros.filter((m) => m.kind === kind)).map((m) => ({ kind: m.kind, short: m.short, percent: m.percent, label: m.name(), text: m.coverage(String(m.percent)), ariaLabel: t.diary.macroOf(m.name(), kcalText(m.value), kcalText(m.target)) }))}
        />
      ) : (
        <p className="mfp-menu-dish">{t.menu.dayTotalKcal(kcalText(kcal))}</p>
      )}
      <div className="mfp-menu-impact__foot">
        <p className="mfp-nutri-note">
          <strong>{change}</strong>
        </p>
        {macros.length > 0 ? (
          <p className="mfp-nutri-note">
            {macros.map((m) => (
              <span key={m.kind} className="mfp-menu-macro" data-met={isMet(m.percent)}>
                <MacroCoverage percent={m.percent} text={m.coverage(String(m.percent))} />
              </span>
            ))}
          </p>
        ) : null}
        {targets ? null : <p className="mfp-nutri-note">{t.menu.noTargetTotal}</p>}
      </div>
      <p className="mfp-visually-hidden" role="status">
        {heard}
      </p>
    </section>
  );
}

/** A bar for each flexible ingredient and one for the serving (RN-ALI-CARDAPIO-020 b). */
export function AmountBars(props: {
  readonly context: MenuContext;
  readonly meal: MenuMeal;
  readonly portion: Portion;
  /** Everyone's portion, for what there is to prepare. */
  readonly portionFor: (memberId: string) => Portion;
  readonly servingNote?: string | undefined;
  readonly onChange: (portion: Portion) => void;
}) {
  const { context, meal, portion, onChange } = props;
  const flexible = meal.flexibleIngredients ?? [];
  const amountOf = (memberId: string, foodId: string) => props.portionFor(memberId).amounts[foodId] ?? 0;
  const kcalLabel = (kcal: number) => t.menu.kcalAmount(kcalText(kcal));
  const inRecipe = t.menu.inRecipe(`${servingText(1)} ${servingUnit(1)}`);
  return (
    <>
      {flexible.map((i) => {
        const amount = portion.amounts[i.foodId] ?? 0;
        const bar = ingredientBar(i, portion.servings);
        const kcal = ingredientValues(meal, i.foodId, amount)?.kcal;
        // Who left the family is not named, and still counts in what the menu, and so the shopping list, asks for (DIV-2121).
        const away = i.members.filter((m) => !context.members.some((x) => x.memberId === m.memberId));
        // Someone who joined after the menu was made only counts once their amount is chosen.
        const recipeAmount = (memberId: string) => amountOf(memberId, i.foodId) === i.amountPerServing;
        const eaters = context.members.filter((m) => i.members.some((x) => x.memberId === m.memberId) || !recipeAmount(m.memberId));
        const total = eaters.reduce((sum, m) => sum + amountOf(m.memberId, i.foodId), away.reduce((sum, m) => sum + m.amount, 0));
        const people = eaters.map((m) => `${nameOf(m, context.memberId)} ${amountNumber(amountOf(m.memberId, i.foodId), i)}`).join(' · ');
        return (
          <Slider
            key={`${i.foodId}:${amountUnitName(i)}`}
            label={i.name}
            {...bar}
            value={amount}
            unit={amountUnit(amount, i)}
            format={(v) => amountNumber(v, i)}
            parse={(text) => typedAmount(text, i)}
            numberLabel={t.menu.foodInUnit(i.name, amountUnitName(i))}
            valueText={t.menu.barValue(amountText(amount, i), amountText(bar.mark, i))}
            reference={t.menu.inRecipe(amountText(bar.mark, i))}
            effect={amount === 0 ? t.menu.notIncluded : kcal === undefined ? null : kcalLabel(kcal)}
            note={t.menu.toPrepare(amountText(total, i), people)}
            noteClassName="mfp-nutri-note"
            onChange={(v) => onChange(withAmount(portion, i.foodId, v))}
          />
        );
      })}
      <Slider
        label={t.menu.portion}
        {...SERVING_BAR}
        value={portion.servings}
        unit={servingUnit(portion.servings)}
        format={servingText}
        parse={parseServing}
        numberLabel={t.menu.foodInUnit(t.menu.portion, servingUnit(2))}
        valueText={t.menu.barValue(`${servingText(portion.servings)} ${servingUnit(portion.servings)}`, `${servingText(1)} ${servingUnit(1)}`)}
        reference={inRecipe}
        effect={kcalLabel(valuesOf(meal, portion).kcal)}
        note={props.servingNote}
        noteClassName="mfp-nutri-note"
        onChange={(v) => onChange(withServings(portion, v))}
      />
      {flexible.length > 0 ? <p className="mfp-nutri-note">{t.menu.othersFollow}</p> : null}
    </>
  );
}
