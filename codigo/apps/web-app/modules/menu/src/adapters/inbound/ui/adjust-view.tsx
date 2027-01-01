// The parts of "Ajustar refeição" (prototype Cardapio, states refeicao, refeicaoFlexivel, refeicaoVarios and trocarReceita): who is being
// adjusted, the effect on that person's day and one bar for each thing that can change. RF-ALI-CARDAPIO-015.

import { Avatar, Button, EnergySummaryCompact, Slider } from '@mfp/ui';
import { useEffect, useState } from 'react';
import { flexibleKey, ingredientBar, ingredientValues, itemBar, itemValues, quantityAt, SERVING_BAR, valuesOf, withAmount, withQuantity, withServings, type Portion } from '../../../domain/adjust.ts';
import { isMet, parseServing, type FlexibleIngredient, type MacroTargets, type Macros, type Member, type MenuContext, type MenuItem, type MenuMeal } from '../../../domain/menu.ts';
import { amountNumber, amountText, amountUnit, amountUnitName, itemMeasure, kcalText, nameInText, nameOf, servingText, servingUnit, signed, typedAmount, typedQuantity, weekdayName } from './format.ts';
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

interface AmountBarsProps {
  readonly context: MenuContext;
  readonly meal: MenuMeal;
  readonly portion: Portion;
  /** Everyone's portion, for what there is to prepare. */
  readonly portionFor: (memberId: string) => Portion;
  readonly servingNote?: string | undefined;
  /** The service is calculating other items. */
  readonly busy: boolean;
  /** `key`: the item or the ingredient the person changed; without it, the bar of the serving, which the others follow. */
  readonly onChange: (portion: Portion, key?: string) => void;
  readonly onSwap: (itemId: string) => void;
  readonly onRemove: (itemId: string) => void;
}

const kcalLabel = (kcal: number) => t.menu.kcalAmount(kcalText(kcal));
const oneServing = () => `${servingText(1)} ${servingUnit(1)}`;

/**
 * What there is to prepare of something: who left the family is not named, and still counts in what the menu, and so the
 * shopping list, asks for (DIV-2121). Someone who joined after the menu was made only counts once their amount is chosen.
 */
function toPrepare({ context, portionFor }: AmountBarsProps, key: string, amounts: ReadonlyArray<{ readonly memberId: string; readonly amount: number }>, usual: number) {
  const amountOf = (memberId: string) => portionFor(memberId).amounts[key] ?? 0;
  const away = amounts.filter((m) => !context.members.some((x) => x.memberId === m.memberId));
  const eaters = context.members.filter((m) => amounts.some((x) => x.memberId === m.memberId) || amountOf(m.memberId) !== usual).map((member) => ({ member, amount: amountOf(member.memberId) }));
  return { eaters, total: [...away, ...eaters].reduce((sum, m) => sum + m.amount, 0) };
}

/** The bar of a flexible ingredient, of the dish or of one of the items. */
function IngredientBar(props: AmountBarsProps & { readonly dish: Pick<MenuItem, 'ingredients'>; readonly ingredient: FlexibleIngredient; readonly amountKey: string; readonly servings: number; /** Servings of the dish in one portion of the meal: what someone without an amount would have. */ readonly picked: number }) {
  const { ingredient: i, amountKey, portion } = props;
  const amount = portion.amounts[amountKey] ?? 0;
  const bar = ingredientBar(i, props.servings);
  const kcal = ingredientValues(props.dish, i.foodId, amount)?.kcal;
  const { eaters, total } = toPrepare(props, amountKey, i.members, Math.round(i.amountPerServing * props.picked * 100) / 100);
  const people = eaters.map((e) => `${nameOf(e.member, props.context.memberId)} ${amountNumber(e.amount, i)}`).join(' · ');
  return (
    <Slider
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
      onChange={(v) => props.onChange(withAmount(portion, amountKey, v), amountKey)}
    />
  );
}

/** The bar of an item of the meal, in its measure, with "Trocar" and "Tirar" (RN-ALI-CARDAPIO-026 e). */
function ItemBar(props: AmountBarsProps & { readonly item: MenuItem; readonly alone: boolean }) {
  const { item, portion, busy } = props;
  const of = itemMeasure(item);
  const quantity = portion.amounts[item.itemId] ?? 0;
  const { total } = toPrepare(props, item.itemId, item.members.map((m) => ({ memberId: m.memberId, amount: m.quantity })), quantityAt(item, 1));
  const picked = amountText(item.quantity, of);
  const name = nameInText(item.name);
  return (
    <div className="mfp-menu-bars__item">
      <Slider
        label={item.name}
        {...itemBar(item)}
        value={quantity}
        unit={amountUnit(quantity, of)}
        format={(v) => amountNumber(v, of)}
        parse={(text) => typedQuantity(text, of)}
        numberLabel={t.menu.foodInUnit(item.name, amountUnitName(of))}
        valueText={t.menu.barValueInPortion(amountText(quantity, of), picked)}
        reference={t.menu.inPortion(picked)}
        effect={quantity === 0 ? t.menu.notIncluded : kcalLabel(itemValues(item, portion).kcal)}
        note={t.menu.toPrepareTotal(amountText(total, of))}
        noteClassName="mfp-nutri-note"
        onChange={(v) => props.onChange(withQuantity(portion, item, v), item.itemId)}
      />
      {props.alone ? null : (
        <div className="mfp-menu-plan__actions">
          <Button variant="text" size="sm" aria-label={t.diary.swapFor(name)} disabled={busy} onClick={() => props.onSwap(item.itemId)}>
            {t.diary.swap}
          </Button>
          <Button variant="text" size="sm" aria-label={t.menu.removeItemNamed(name)} disabled={busy} onClick={() => props.onRemove(item.itemId)}>
            {t.menu.removeItem}
          </Button>
        </div>
      )}
      {/* Who does not eat the item has nothing to change in it (ADR-0096). */}
      {(quantity > 0 ? (item.flexibleIngredients ?? []) : []).map((i) => (
        <IngredientBar key={`${i.foodId}:${amountUnitName(i)}`} {...props} dish={item} ingredient={i} amountKey={flexibleKey(item.itemId, i.foodId)} servings={quantity} picked={item.quantity} />
      ))}
    </div>
  );
}

/** A bar for each item or flexible ingredient and one for the serving, or for the whole plate (RN-ALI-CARDAPIO-020 b, -026 e). */
export function AmountBars(props: AmountBarsProps) {
  const { meal, portion, onChange } = props;
  const { items } = meal;
  const flexible = meal.flexibleIngredients ?? [];
  const label = items ? t.menu.platePortion : t.menu.portion;
  return (
    <>
      {items
        ? items.map((item) => <ItemBar key={`${item.itemId}:${amountUnitName(itemMeasure(item))}`} {...props} item={item} alone={items.length === 1} />)
        : flexible.map((i) => <IngredientBar key={`${i.foodId}:${amountUnitName(i)}`} {...props} dish={meal} ingredient={i} amountKey={i.foodId} servings={portion.servings} picked={1} />)}
      {items?.length === 1 ? null : (
        <Slider
          label={label}
          {...SERVING_BAR}
          value={portion.servings}
          unit={servingUnit(portion.servings)}
          format={servingText}
          parse={parseServing}
          numberLabel={t.menu.foodInUnit(label, servingUnit(2))}
          valueText={t.menu.barValue(`${servingText(portion.servings)} ${servingUnit(portion.servings)}`, oneServing())}
          reference={(items ? t.menu.pickedPortion : t.menu.inRecipe)(oneServing())}
          effect={kcalLabel(valuesOf(meal, portion).kcal)}
          note={items ? t.menu.platePortionHint : props.servingNote}
          noteClassName="mfp-nutri-note"
          onChange={(v) => onChange(withServings(portion, v, items))}
        />
      )}
      {!items && flexible.length > 0 ? <p className="mfp-nutri-note">{t.menu.othersFollow}</p> : null}
    </>
  );
}
