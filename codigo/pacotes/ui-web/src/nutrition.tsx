// Components of the nutrition screens (module 02) over the `mfp-*` classes of mfp-components.css: FoodItem, FoodBadge,
// MacroSplit, NutritionFacts, Fab and MealCard (05-design/design-system/componentes/3-aprovado/<Name>/README.md; specs in
// 11-especificacoes/00-design-system/<Name>/web-app.md). Texts always come from the caller (catalog).

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { useState } from 'react';
import { Avatar, type AvatarTone, type Macro } from './display.tsx';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

const VERIFIED = 'M12 3l2.4 1.8 3-.2.8 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.8 2.9-3-.2L12 21l-2.4-1.8-3 .2-.8-2.9-2.4-1.8 1-2.8-1-2.8 2.4-1.8.8-2.9 3 .2zM8.5 12l2.5 2.5 4.5-5';
const FAVORITE = 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z';
const PLUS = 'M12 5v14M5 12h14';

function Glyph({ d }: { readonly d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------- FoodBadge */

export type FoodBadgeKind = 'verified' | 'favorite' | 'recipe';

/** Seal inside the FoodItem meta line or a detail header: "Verificado", "Favorito", "Receita". */
export function FoodBadge({ kind, children }: { readonly kind: FoodBadgeKind; readonly children: ReactNode }) {
  return (
    <span className={cx('mfp-food-item__badge', kind === 'favorite' && 'mfp-food-item__badge--favorite', kind === 'recipe' && 'mfp-food-item__badge--recipe')}>
      {kind === 'recipe' ? null : <Glyph d={kind === 'verified' ? VERIFIED : FAVORITE} />}
      {children}
    </span>
  );
}

/* -------------------------------------------------------------------------------------------- FoodItem */

export type MacroKind3 = 'carbs' | 'protein' | 'fat';

export interface FoodItemMacro {
  /** Colored dot of the macro; absent for other nutrients ("Fibras 2 g"). */
  readonly kind?: MacroKind3;
  readonly text: string;
}

export interface FoodItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  readonly name: string;
  /** "1 unidade · 40 g · 120 kcal". */
  readonly meta: ReactNode;
  readonly badges?: ReactNode;
  readonly macros: ReadonlyArray<FoodItemMacro>;
  /** Accessible name of the macro list ("Macros"). */
  readonly macrosLabel: string;
  /** Wraps the content in a link (router-agnostic): receives the content, returns the link element. */
  readonly link?: (content: ReactNode) => ReactNode;
  /** Optional trailing button (`mfp-food-item__action`), e.g. "+" to choose. */
  readonly action?: ReactNode;
  readonly selected?: boolean;
}

const MACRO_CLASS: Record<MacroKind3, string> = { carbs: 'is-carboidrato', protein: 'is-proteina', fat: 'is-gordura' };

export function FoodItem({ name, meta, badges, macros, macrosLabel, link, action, selected, className, ...rest }: FoodItemProps) {
  const content = (
    <>
      <p className="mfp-food-item__name">{name}</p>
      <p className="mfp-food-item__meta">
        {meta}
        {badges}
      </p>
      <ul className="mfp-food-item__macros" aria-label={macrosLabel}>
        {macros.map((m, i) => (
          <li key={i} className={m.kind ? MACRO_CLASS[m.kind] : undefined}>
            {m.text}
          </li>
        ))}
      </ul>
    </>
  );
  return (
    <div className={cx('mfp-food-item', selected && 'mfp-food-item--selected', className)} {...rest}>
      {link ? link(content) : content}
      {action}
    </div>
  );
}

/** Style of the link that wraps a FoodItem's content (keeps the grid of the item). */
export const foodItemLinkStyle: CSSProperties = { color: 'inherit', textDecoration: 'none', display: 'contents' };

/* ------------------------------------------------------------------------------------------ MacroSplit */

export interface MacroSplitRow {
  readonly kind: MacroKind3;
  readonly label: string;
  /** Whole percent of the calories (RN-ALI-ALIMENTO-016). */
  readonly percent: number;
  /** "25 g". */
  readonly amount: string;
  /** "89%" (formatted by the caller, locale aware). */
  readonly percentText: string;
}

export interface MacroSplitProps {
  readonly rows: readonly [MacroSplitRow, MacroSplitRow, MacroSplitRow];
  /** "Carboidrato 89%, proteína 8%, gordura 3% das calorias". */
  readonly label: string;
  readonly className?: string;
}

/** Donut of the calorie split per macro with its legend. Hide it when the three are 0 (RF-ALI-ALIMENTO-014 C02). */
export function MacroSplit({ rows, label, className }: MacroSplitProps) {
  const pct = (k: MacroKind3) => rows.find((r) => r.kind === k)?.percent ?? 0;
  const style = { '--mfp-split-carbs': pct('carbs'), '--mfp-split-protein': pct('protein') } as CSSProperties;
  return (
    <div className={cx('mfp-macro-split', className)}>
      <div className="mfp-macro-split__donut" role="img" aria-label={label} style={style} />
      <dl className="mfp-macro-split__legend">
        {rows.map((r) => (
          <div key={r.kind} style={{ display: 'contents' }}>
            <dt className={MACRO_CLASS[r.kind]}>{r.label}</dt>
            <dd>{r.percentText}</dd>
            <dd>{r.amount}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* -------------------------------------------------------------------------------------- NutritionFacts */

export interface NutritionFactsRow {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  /** `core`: calories and the three macros (bold); `child`: indented under its parent (fiber under carbs). */
  readonly level?: 'core' | 'child';
  /** Some item lacks the value: the label gets the " *" of the component (RN-ALI-DIARIO-007). */
  readonly partial?: boolean;
}

export function NutritionFacts({ rows, className }: { readonly rows: ReadonlyArray<NutritionFactsRow>; readonly className?: string }) {
  const cls = (r: NutritionFactsRow) => (r.level === 'core' ? 'is-core' : r.level === 'child' ? 'is-child' : undefined);
  return (
    <dl className={cx('mfp-nutrition-facts', className)}>
      {rows.map((r) => (
        <div key={r.id} style={{ display: 'contents' }}>
          <dt className={cx(cls(r), r.partial && 'is-partial') || undefined}>{r.label}</dt>
          <dd className={cls(r)}>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------------------------------------------- Fab */

interface FabBase {
  readonly label: string;
  /** Icon path (24×24); defaults to "+". */
  readonly icon?: string;
  readonly floating?: boolean;
  /** Only when the text is already obvious from the context (`mfp-fab--icon`); the label stays as aria-label. */
  readonly iconOnly?: boolean;
}

export type FabProps = FabBase &
  (
    | ({ readonly href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>)
    | ({ readonly href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>)
  );

/** Main creation action of a screen. When creating is not possible, hide it (no disabled state). */
export function Fab(props: FabProps) {
  const { label, icon = PLUS, floating, iconOnly, className, ...rest } = props;
  const cls = cx('mfp-fab', floating && 'mfp-fab--floating', iconOnly && 'mfp-fab--icon', className);
  const body = (
    <>
      <Glyph d={icon} />
      {iconOnly ? null : label}
    </>
  );
  if (typeof rest.href === 'string') {
    return (
      <a className={cls} aria-label={iconOnly ? label : undefined} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {body}
      </a>
    );
  }
  const { type, ...button } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={type ?? 'button'} className={cls} aria-label={iconOnly ? label : undefined} {...button}>
      {body}
    </button>
  );
}

/* ------------------------------------------------------------------------------------------ EnergySummary */

const MACRO_MODIFIER: Record<MacroKind3, string> = { carbs: 'carboidrato', protein: 'proteina', fat: 'gordura' };
const clampPercent = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export interface EnergyMacro {
  readonly kind: MacroKind3;
  /** "Carboidrato". */
  readonly label: string;
  /** "172 / 248 g" (EnergySummary) — formatted by the caller. */
  readonly text: string;
  /** Consumed share of the macro target, 0–100+ (clamped to 100 on the bar). */
  readonly percent: number;
  /** "Carboidrato: 172 de 248 g". */
  readonly ariaLabel: string;
}

export interface EnergySummaryProps {
  /** Region name ("Resumo do dia"). */
  readonly label: string;
  /** Consumed share of the calorie target, 0–1 (≥1 fills the ring). Ignored without a target. */
  readonly progress: number;
  /** Ring description ("Consumido 1.247 de 2.200 kcal"); absent without a target. */
  readonly ringLabel?: string;
  /** Center of the ring: "Restam" / "Acima" / "Consumido" (no target). */
  readonly centerLabel: string;
  /** "953" / "+150" / "610". */
  readonly centerValue: string;
  /** "kcal" / "kcal hoje". */
  readonly centerUnit: string;
  /** Left and right sides ("Consumido 1.247", "Meta 2.200"); absent without a target. */
  readonly sides?: { readonly start: { readonly label: string; readonly value: string }; readonly end: { readonly label: string; readonly value: string } };
  /** Consumed past the target: full ring, still no error color (RN-ALI-DIARIO-003). */
  readonly over?: boolean;
  /** One bar per macro of the target; empty without a target. */
  readonly macros?: ReadonlyArray<EnergyMacro>;
  /** Text under the ring when there is no target ("Defina uma meta para ver quanto falta."). */
  readonly hint?: ReactNode;
  /** "Ajustar meta" or "Definir meta" (link or button with `mfp-energy-summary__action`). */
  readonly action?: ReactNode;
  readonly className?: string;
}

/** Day summary of the diary: ring of the calories and one bar per macro (EnergySummary, 3-aprovado). */
export function EnergySummary({ label, progress, ringLabel, centerLabel, centerValue, centerUnit, sides, over, macros = [], hint, action, className }: EnergySummaryProps) {
  const value = sides ? (over ? 1 : Math.max(0, Math.min(1, progress))) : 0;
  return (
    <section className={cx('mfp-energy-summary', over && 'mfp-energy-summary--over', className)} aria-label={label}>
      <div className="mfp-energy-summary__top">
        {sides ? (
          <p className="mfp-energy-summary__side">
            {sides.start.label}
            <strong>{sides.start.value}</strong>
          </p>
        ) : (
          <span />
        )}
        <div className="mfp-energy-summary__ring" {...(ringLabel ? { role: 'img', 'aria-label': ringLabel } : {})} style={{ '--mfp-energy-value': value.toFixed(2) } as CSSProperties}>
          <div className="mfp-energy-summary__center">
            <p className="mfp-energy-summary__label">{centerLabel}</p>
            <p className="mfp-energy-summary__value">{centerValue}</p>
            <p className="mfp-energy-summary__goal">{centerUnit}</p>
          </div>
        </div>
        {sides ? (
          <p className="mfp-energy-summary__side">
            {sides.end.label}
            <strong>{sides.end.value}</strong>
          </p>
        ) : (
          <span />
        )}
      </div>
      {macros.length > 0 ? (
        <dl className="mfp-energy-summary__macros">
          {macros.map((m) => (
            <div key={m.kind} className={`mfp-energy-summary__macro mfp-energy-summary__macro--${MACRO_MODIFIER[m.kind]}`}>
              <dt>{m.label}</dt>
              <dd>{m.text}</dd>
              <div className="mfp-energy-summary__bar" role="progressbar" aria-valuenow={clampPercent(m.percent)} aria-valuemin={0} aria-valuemax={100} aria-label={m.ariaLabel}>
                <span style={{ '--mfp-macro-value': `${clampPercent(m.percent)}%` } as CSSProperties} />
              </div>
            </div>
          ))}
        </dl>
      ) : null}
      {hint ? <p style={{ margin: 0, textAlign: 'center', font: '400 14px/1.4 var(--mfp-font-sans)' }}>{hint}</p> : null}
      {action}
    </section>
  );
}

/** Class of the EnergySummary action ("Ajustar meta" as a text button, "Definir meta" as a secondary one). */
export const energySummaryActionClass = (variant: 'text' | 'secondary') => `mfp-button mfp-button--${variant} mfp-energy-summary__action`;

/* ----------------------------------------------------------------------------------- EnergySummaryCompact */

export interface EnergySummaryCompactProps {
  readonly label: string;
  readonly progress: number;
  readonly ringLabel?: string;
  /** "Restam <strong>953</strong> kcal" — the caller formats it. */
  readonly main: ReactNode;
  /** "1.247 de 2.200 kcal". */
  readonly sub?: ReactNode;
  readonly over?: boolean;
  /** Bars only (no numbers), with a one-letter mark ("C", "P", "G"). */
  readonly macros?: ReadonlyArray<EnergyMacro & { readonly short: string }>;
  readonly className?: string;
}

/** One-line day summary at the top of "Adicionar alimento" (RF-ALI-DIARIO-014 C05). */
export function EnergySummaryCompact({ label, progress, ringLabel, main, sub, over, macros = [], className }: EnergySummaryCompactProps) {
  const value = over ? 1 : Math.max(0, Math.min(1, progress));
  return (
    <section className={cx('mfp-energy-summary-compact', over && 'mfp-energy-summary-compact--over', className)} aria-label={label}>
      <div className="mfp-energy-summary-compact__ring" {...(ringLabel ? { role: 'img', 'aria-label': ringLabel } : {})} style={{ '--mfp-energy-value': value.toFixed(2) } as CSSProperties} />
      <div className="mfp-energy-summary-compact__text">
        <p className="mfp-energy-summary-compact__main">{main}</p>
        {sub ? <p className="mfp-energy-summary-compact__sub">{sub}</p> : null}
      </div>
      <div className="mfp-energy-summary-compact__macros">
        {macros.map((m) => (
          <div key={m.kind} className={`mfp-energy-summary-compact__macro mfp-energy-summary-compact__macro--${MACRO_MODIFIER[m.kind]}`}>
            <span aria-hidden="true">{m.short}</span>
            <div className="mfp-energy-summary-compact__bar" role="progressbar" aria-valuenow={clampPercent(m.percent)} aria-valuemin={0} aria-valuemax={100} aria-label={m.ariaLabel}>
              <span style={{ '--mfp-macro-value': `${clampPercent(m.percent)}%` } as CSSProperties} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------ MealLog */

export interface MealLogItem {
  readonly id: string;
  readonly name: string;
  /** "2 fatias · 100 g" / "1 porção · do cardápio". */
  readonly meta?: ReactNode;
  /** "228 kcal". */
  readonly kcal: string;
  /** Opens the item actions (button) — the MealLog draws a button with the item content. */
  readonly onOpen?: () => void;
  /** Accessible name of the item button (defaults to the visible text). */
  readonly label?: string;
  /** What the dish is made of, under it. */
  readonly ingredients?: MealLogIngredients;
}

export interface MealLogIngredients {
  /** Accessible name of the list: "Ingredientes". */
  readonly label: string;
  readonly items: ReadonlyArray<{ readonly id: string; readonly name: string; readonly amount: string; readonly kcal: string }>;
  /** How many show before "Mais N ingredientes"; all of them when there are no more. */
  readonly shown: number;
  readonly more: string;
  readonly less: string;
}

export interface MealLogProps {
  /** "Café da manhã" (h3). */
  readonly name: string;
  /** "Recomendado 440 a 660 kcal"; absent without a calorie target. */
  readonly range?: ReactNode;
  /** "462". */
  readonly total: string;
  /** "kcal". */
  readonly unit: string;
  /** Situation: "Dentro da faixa" (success colors), "Abaixo/Acima da faixa" (neutral). */
  readonly status?: { readonly text: string; readonly within: boolean };
  readonly items: ReadonlyArray<MealLogItem>;
  /** Wraps the head in a link to the meal detail (router-agnostic). */
  readonly headLink?: (content: ReactNode, className: string) => ReactNode;
  /** Strip "No cardápio: Omelete · 1 porção · 410 kcal" with "Comi o planejado". */
  readonly planned?: { readonly text: ReactNode; readonly action?: ReactNode };
  /** Buttons of the bottom bar ("Adicionar", "Copiar de outro dia"); empty hides the bar. */
  readonly actions?: ReactNode;
  readonly className?: string;
}

const itemButtonStyle: CSSProperties = { width: '100%', font: 'inherit', textAlign: 'left', background: 'none', border: 0, cursor: 'pointer' };

/** One meal of the diary: name, range, total, situation, items, planned strip and actions (MealLog, 3-aprovado). */
export function MealLog({ name, range, total, unit, status, items, headLink, planned, actions, className }: MealLogProps) {
  const head = (
    <>
      <h3 className="mfp-meal-log__name">{name}</h3>
      {range ? <p className="mfp-meal-log__range">{range}</p> : null}
      <span className="mfp-meal-log__total">
        {total}
        <small>{unit}</small>
      </span>
      {status ? <span className={cx('mfp-meal-log__status', status.within && 'mfp-meal-log__status--within')}>{status.text}</span> : null}
    </>
  );
  return (
    <article className={cx('mfp-meal-log', className)} aria-label={name}>
      {headLink ? headLink(head, 'mfp-meal-log__head') : <div className="mfp-meal-log__head">{head}</div>}
      {items.length > 0 ? <MealLogItems items={items} /> : null}
      {planned ? (
        <div className="mfp-meal-log__planned">
          <span>{planned.text}</span>
          {planned.action}
        </div>
      ) : null}
      {actions ? <div className="mfp-meal-log__actions">{actions}</div> : null}
    </article>
  );
}

/** Item list of a MealLog (also used alone on the meal detail). */
export function MealLogItems({ items, style }: { readonly items: ReadonlyArray<MealLogItem>; readonly style?: CSSProperties }) {
  return (
    <ul className="mfp-meal-log__items" style={style}>
      {items.map((item) => {
        const content = (
          <>
            <span className="mfp-meal-log__item-name">{item.name}</span>
            {item.meta ? <span className="mfp-meal-log__item-meta">{item.meta}</span> : null}
            <span className="mfp-meal-log__item-kcal">{item.kcal}</span>
          </>
        );
        return (
          <li key={item.id}>
            {item.onOpen ? (
              <button type="button" className="mfp-meal-log__item" style={itemButtonStyle} onClick={item.onOpen} aria-label={item.label}>
                {content}
              </button>
            ) : (
              <div className="mfp-meal-log__item">{content}</div>
            )}
            {item.ingredients ? <Ingredients of={item.name} {...item.ingredients} /> : null}
          </li>
        );
      })}
    </ul>
  );
}

function Ingredients({ of, label, items, shown, more, less }: MealLogIngredients & { readonly of: string }) {
  const [open, setOpen] = useState(false);
  return (
    <ul className="mfp-meal-log__ingredients" aria-label={label}>
      {(open ? items : items.slice(0, shown)).map((i, n) => (
        <li key={`${i.id}-${n}`} className="mfp-meal-log__ingredient">
          <span className="mfp-meal-log__ingredient-name">{i.name}</span>
          <span>{i.amount}</span>
          <span className="mfp-meal-log__ingredient-kcal">{i.kcal}</span>
        </li>
      ))}
      {items.length > shown ? (
        <li>
          <button type="button" className="mfp-meal-log__more" aria-expanded={open} aria-label={`${of}: ${open ? less : more}`} onClick={() => setOpen(!open)}>
            {open ? less : more}
          </button>
        </li>
      ) : null}
    </ul>
  );
}

export interface MealCardServing {
  /** Member name: initial of the avatar. */
  readonly name: string;
  /** Written serving, e.g. "1,5" (the caller formats it in the UI language). */
  readonly servings: ReactNode;
  readonly tone?: AvatarTone;
  /** Accessible text of the chip, e.g. "Guilherme, 1,5 porção". */
  readonly label?: string;
}

export interface MealCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Meal (overline), e.g. "Almoço". */
  readonly time: ReactNode;
  /** Recipe name (a link to the recipe may be passed). */
  readonly name: ReactNode;
  /** Calories per serving, e.g. "620 kcal por porção". */
  readonly kcal: ReactNode;
  /** Protein, carbs and fat (grams or %), with the accessible label of the bar. */
  readonly macros?: ReadonlyArray<Macro>;
  readonly macrosLabel?: string;
  /** Legend under the bar (the prototype's family menu shows only the bar). */
  readonly legend?: boolean;
  /** Servings of each member (family menu variant). */
  readonly servings?: ReadonlyArray<MealCardServing>;
  /** Line under the servings, e.g. what the reader eats differently from the recipe ("Para você: 60 g de arroz"). */
  readonly note?: ReactNode;
  /** Swap/adjust button (`mfp-meal-card__action`); absent when the menu is read-only. */
  readonly action?: ReactNode;
  readonly nameAs?: 'h2' | 'h3' | 'h4';
}

/** MealCard (DS-COMP-MEALCARD): a meal of the weekly menu, `.mfp-card.mfp-meal-card`. */
export function MealCard({ time, name, kcal, macros, macrosLabel, legend = false, servings, note, action, nameAs: Name = 'h3', className, ...rest }: MealCardProps) {
  return (
    <article className={cx('mfp-card', 'mfp-meal-card', className)} {...rest}>
      <div>
        <p className="mfp-meal-card__time">{time}</p>
        <Name className="mfp-meal-card__name">{name}</Name>
        <p className="mfp-meal-card__kcal">{kcal}</p>
      </div>
      {action ?? <span />}
      {macros && macros.length > 0 ? (
        <>
          <div className="mfp-macro-bar" role="img" aria-label={macrosLabel}>
            {macros.map((m) => {
              const total = macros.reduce((sum, x) => sum + Math.max(x.grams, 0), 0) || 1;
              return <span key={m.kind} className={`mfp-macro-bar__seg mfp-macro-bar__seg--${m.kind}`} style={{ ['--mfp-macro-value' as string]: `${(Math.max(m.grams, 0) / total) * 100}%` }} />;
            })}
          </div>
          {legend ? (
            <ul className="mfp-macro-legend" aria-hidden="true">
              {macros.map((m) => (
                <li key={m.kind} className={`mfp-macro-legend__item mfp-macro-legend__item--${m.kind}`}>
                  {m.label}
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : null}
      {servings && servings.length > 0 ? (
        <div className="mfp-meal-card__servings">
          {servings.map((s) => (
            <span key={s.name} className="mfp-meal-card__serving" aria-label={s.label}>
              <Avatar name={s.name} size="sm" {...(s.tone ? { tone: s.tone } : {})} />
              <span aria-hidden={s.label ? true : undefined}>{s.servings}</span>
            </span>
          ))}
        </div>
      ) : null}
      {note ? <p className="mfp-nutri-note mfp-meal-card__note">{note}</p> : null}
    </article>
  );
}
