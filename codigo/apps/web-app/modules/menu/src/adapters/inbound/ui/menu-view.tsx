// Pieces shared by the menu screens: the meal card of the family menu and the coverage panel (prototype Cardapio).

import { Badge, MealCard, ProgressBar, iconButtonClass, type AvatarTone } from '@mfp/ui';
import { getMemberPreferences, subscribeMemberPreferences } from '@mfp/web-navigation';
import { Fragment, useSyncExternalStore } from 'react';
import { Link } from 'react-router';
import { hasKcalTarget, isMet, isTargetMet, servingOf, type Coverage, type MenuContext, type MenuMeal } from '../../../domain/menu.ts';
import { foodPortion, kcalText, macroShares, mealName, memberName, ownAmounts, servingText, servingUnit } from './format.ts';
import { MoreIcon } from './icons.tsx';
import { t } from './texts.ts';
import './menu.css';

/** The units chosen by whoever uses the app: a food in grams shows in ounces in US (RN-ALI-ALIMENTO-011). */
export const unitsChoice = () => getMemberPreferences().preferences.units?.value ?? null;
/** Renders again when the units change: another tab, or the preferences read after the page opened. */
export const useMemberUnits = () => useSyncExternalStore(subscribeMemberPreferences, unitsChoice, unitsChoice);

/** Avatar tones in the family's order, as the prototype (G tone 1, M tone 2, L tone 4). */
const TONES: readonly AvatarTone[] = [1, 2, 4, 3];
export const toneOf = (context: MenuContext, memberId: string): AvatarTone => TONES[Math.max(0, context.members.findIndex((m) => m.memberId === memberId)) % TONES.length]!;

export function FamilyMealCard({ meal, context, adjustTo }: { readonly meal: MenuMeal; readonly context: MenuContext; readonly adjustTo?: string | undefined }) {
  useMemberUnits();
  const bar = macroShares(meal.perServing);
  return (
    <MealCard
      time={mealName(meal.meal)}
      name={meal.recipeName}
      kcal={meal.serving ? t.menu.foodPerServing(foodPortion(meal.serving), kcalText(meal.perServing.kcal)) : t.nutrition.kcalPerServing(kcalText(meal.perServing.kcal))}
      macros={bar.macros}
      macrosLabel={bar.label}
      servings={context.members.map((m) => {
        const servings = servingOf(meal, m.memberId);
        return { name: m.displayName, servings: servingText(servings), tone: toneOf(context, m.memberId), label: t.menu.servingChip(m.displayName, servingText(servings), servingUnit(servings)) };
      })}
      note={ownAmounts(meal.flexibleIngredients ?? [], context.memberId)}
      action={
        adjustTo ? (
          <Link to={adjustTo} className={iconButtonClass(undefined, undefined, 'mfp-meal-card__action')} aria-label={t.menu.adjustNamed(meal.recipeName)}>
            <MoreIcon />
          </Link>
        ) : undefined
      }
    />
  );
}

/** A macro of the coverage: with the check and the success colour when it is met (RN-ALI-CARDAPIO-005). */
function MacroCoverage({ percent, text }: { readonly percent: number; readonly text: string }) {
  if (!isMet(percent)) return text;
  return (
    <span className="mfp-menu-met">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={t.menu.macroMet}>
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
      {text}
    </span>
  );
}

/** "Cobertura das metas hoje": one row per member; members without target say so (RF-ALI-CARDAPIO-008 C01). */
export function CoveragePanel({ context, coverage, date, title }: { readonly context: MenuContext; readonly coverage: ReadonlyArray<Coverage>; readonly date: string; readonly title: string }) {
  const visible = context.canEdit ? context.members : context.members.filter((m) => m.memberId === context.memberId);
  const pct = (n: number | undefined) => String(Math.round(n ?? 0));
  return (
    <section className="mfp-nutri-panel" aria-label={title}>
      <h2>{title}</h2>
      {visible.map((m) => {
        const c = coverage.find((x) => x.memberId === m.memberId && x.date === date);
        const name = memberName(context.members, m.memberId, context.memberId);
        if (!c) {
          // The note follows the row as its own line of the panel (prototype Cardapio, `semana`).
          return (
            <Fragment key={m.memberId}>
              <div>
                <div className="mfp-nutri-row">
                  <span>{name}</span>
                  <span className="mfp-nutri-note">{t.menu.noTarget}</span>
                </div>
              </div>
              <p className="mfp-nutri-note">{t.menu.noTargetNote(m.displayName)}</p>
            </Fragment>
          );
        }
        const macros = [
          { percent: c.percent.protein, text: t.menu.proteinCoverage },
          { percent: c.percent.carbs, text: t.menu.carbsCoverage },
          { percent: c.percent.fat, text: t.menu.fatCoverage },
        ].flatMap(({ percent, text }) => (percent === undefined ? [] : [{ percent, text: text(pct(percent)) }]));
        const met = isTargetMet(c);
        const ofTarget = hasKcalTarget(c.percent) ? <span className="mfp-nutri-note">{t.menu.coveragePercent(pct(c.percent.kcal))}</span> : null;
        return (
          <div key={m.memberId} data-met={met ? 'true' : 'false'}>
            <div className="mfp-nutri-row">
              <span>{name}</span>
              {met ? (
                <span className="mfp-menu-seal">
                  <Badge tone="success">{t.menu.targetMet}</Badge>
                  {ofTarget}
                </span>
              ) : (
                ofTarget
              )}
            </div>
            {hasKcalTarget(c.percent) ? <ProgressBar value={Math.min(100, c.percent.kcal)} label={t.menu.memberCoverage(name, pct(c.percent.kcal))} /> : null}
            {macros.length > 0 ? (
              <p className="mfp-nutri-note mfp-nutri-note--after">
                {macros.map((macro, i) => (
                  <Fragment key={macro.text}>
                    {i > 0 ? ' · ' : null}
                    <MacroCoverage {...macro} />
                  </Fragment>
                ))}
              </p>
            ) : null}
          </div>
        );
      })}
    </section>
  );
}
