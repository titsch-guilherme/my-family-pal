// Components of the nutrition screens (module 02) over the `mfp-*` classes of mfp-components.css: FoodItem, FoodBadge,
// MacroSplit, NutritionFacts and Fab (05-design/design-system/componentes/3-aprovado/<Name>/README.md; specs in
// 11-especificacoes/00-design-system/<Name>/web-app.md). Texts always come from the caller (catalog).

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, HTMLAttributes, ReactNode } from 'react';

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
}

export function NutritionFacts({ rows, className }: { readonly rows: ReadonlyArray<NutritionFactsRow>; readonly className?: string }) {
  const cls = (r: NutritionFactsRow) => (r.level === 'core' ? 'is-core' : r.level === 'child' ? 'is-child' : undefined);
  return (
    <dl className={cx('mfp-nutrition-facts', className)}>
      {rows.map((r) => (
        <div key={r.id} style={{ display: 'contents' }}>
          <dt className={cls(r)}>{r.label}</dt>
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
