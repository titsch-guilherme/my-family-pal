// Avatar, Badge, IconButton, ListItem and ProgressBar over the `mfp-*` classes
// (05-design/design-system/componentes/3-aprovado/<Name>/README.md).

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';
export type AvatarTone = 1 | 2 | 3 | 4;

/** Stable tone (1-4) for a member id, so the same person keeps the same color everywhere. */
export const avatarToneFor = (key: string): AvatarTone => {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return ((Math.abs(hash) % 4) + 1) as AvatarTone;
};

/** First letter of the name, upper-cased (`initialsOf` of the design system: one initial). */
export const avatarInitial = (name: string): string => (name.trim().charAt(0) || '?').toLocaleUpperCase();

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Member name: initial and accessible name. */
  readonly name: string;
  readonly size?: AvatarSize;
  readonly tone?: AvatarTone;
  readonly src?: string | undefined;
  /** Dashed placeholder (guest without account). */
  readonly placeholder?: boolean;
  /** Focus ring marking "you". */
  readonly ring?: boolean;
  /** Decorative when the name is written next to it (default). Otherwise `role="img"` with the name. */
  readonly decorative?: boolean;
  readonly label?: string;
}

export function Avatar({ name, size = 'md', tone, src, placeholder, ring, decorative = true, label, className, ...rest }: AvatarProps) {
  const a11y = decorative ? { 'aria-hidden': true as const } : { role: 'img', 'aria-label': label ?? name };
  return (
    <span
      className={cx(
        'mfp-avatar',
        size !== 'md' && `mfp-avatar--${size}`,
        placeholder ? 'mfp-avatar--placeholder' : `mfp-avatar--tone-${tone ?? avatarToneFor(name)}`,
        ring && 'mfp-avatar--ring',
        className,
      )}
      {...a11y}
      {...rest}
    >
      {placeholder ? '?' : src ? <img src={src} alt="" /> : avatarInitial(name)}
    </span>
  );
}

export interface AvatarStackPerson {
  readonly id: string;
  readonly name: string;
  readonly src?: string | undefined;
  /** Their tone on the other screens; without it, one from the id. */
  readonly tone?: AvatarTone;
}

export interface AvatarStackProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  readonly people: ReadonlyArray<AvatarStackPerson>;
  /** Accessible name of the whole group ("Ana, Bia e mais 3"). */
  readonly label: string;
  readonly size?: AvatarSize;
  /** Avatars shown before "+N" (the last slot becomes "+N"). */
  readonly max?: number;
}

/** Overlapping avatars (22 %) with "+N"; one accessible name for the group. */
export function AvatarStack({ people, label, size = 'sm', max = 4, className, ...rest }: AvatarStackProps) {
  const shown = people.slice(0, people.length > max ? max - 1 : max);
  const extra = people.length - shown.length;
  return (
    <span className={cx('mfp-avatar-stack', className)} role="img" aria-label={label} {...rest}>
      {shown.map((p) => (
        <Avatar key={p.id} name={p.name} src={p.src} size={size} tone={p.tone ?? avatarToneFor(p.id)} />
      ))}
      {extra > 0 ? (
        <span className={cx('mfp-avatar', size !== 'md' && `mfp-avatar--${size}`, 'mfp-avatar--placeholder')} aria-hidden="true">
          +{extra}
        </span>
      ) : null}
    </span>
  );
}

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'module-alimentacao' | 'module-saude' | 'module-assistente';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  readonly tone?: BadgeTone;
  readonly size?: 'md' | 'lg';
  readonly icon?: ReactNode;
}

export function Badge({ tone = 'neutral', size = 'md', icon, className, children, ...rest }: BadgeProps) {
  return (
    <span className={cx('mfp-badge', tone !== 'neutral' && `mfp-badge--${tone}`, size === 'lg' && 'mfp-badge--lg', className)} {...rest}>
      {icon ? (
        <span className="mfp-badge__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {children}
    </span>
  );
}

export type IconButtonVariant = 'standard' | 'outline' | 'tonal' | 'filled';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  /** Required and specific ("Remover Pedro", not "Remover"). */
  readonly label: string;
  readonly variant?: IconButtonVariant;
  readonly size?: 'md' | 'lg';
}

export const iconButtonClass = (variant: IconButtonVariant = 'standard', size: 'md' | 'lg' = 'md', className?: string) =>
  cx('mfp-icon-button', variant !== 'standard' && `mfp-icon-button--${variant}`, size === 'lg' && 'mfp-icon-button--lg', className);

export function IconButton({ label, variant, size, className, type, children, ...rest }: IconButtonProps) {
  return (
    <button type={type ?? 'button'} className={iconButtonClass(variant, size, className)} aria-label={label} {...rest}>
      {children}
    </button>
  );
}

interface ListItemContent {
  readonly title: ReactNode;
  readonly overline?: ReactNode | undefined;
  readonly meta?: ReactNode | undefined;
  readonly leading?: ReactNode | undefined;
  readonly trailing?: ReactNode | undefined;
  /** Shows the chevron of a row that opens a detail. */
  readonly chevron?: boolean | undefined;
  readonly compact?: boolean | undefined;
  /** Selected row (`mfp-list-item--selected`); links use `aria-current` instead. */
  readonly selected?: boolean | undefined;
}

const DANGER_TILE = { color: 'var(--mfp-danger-fg)', background: 'var(--mfp-danger-bg)' } as const;

/** Leading icon tile of a ListItem (44 px, 22 px drawing): module pair, neutral, or `danger` (a destructive row, e.g. Delete in an action sheet). */
export function ListItemIcon({
  module,
  tone,
  children,
}: {
  readonly module?: 'alimentacao' | 'saude' | 'assistente' | undefined;
  readonly tone?: 'danger' | undefined;
  readonly children: ReactNode;
}) {
  return (
    <span className={cx('mfp-list-item__icon', module && `mfp-list-item__icon--${module}`)} style={tone === 'danger' ? DANGER_TILE : undefined} aria-hidden="true">
      {children}
    </span>
  );
}

const Chevron = () => (
  <svg className="mfp-list-item__chevron" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const listItemBody = ({ title, overline, meta, leading, trailing, chevron }: ListItemContent) => (
  <>
    {leading ? <span className="mfp-list-item__leading">{leading}</span> : null}
    <span className="mfp-list-item__content">
      {overline ? <span className="mfp-list-item__overline">{overline}</span> : null}
      <span className="mfp-list-item__title">{title}</span>
      {meta ? <span className="mfp-list-item__meta">{meta}</span> : null}
    </span>
    {trailing || chevron ? (
      <span className="mfp-list-item__trailing">
        {trailing}
        {chevron ? <Chevron /> : null}
      </span>
    ) : null}
  </>
);

export const listItemClass = (compact?: boolean, className?: string, selected?: boolean) =>
  cx('mfp-list-item', compact && 'mfp-list-item--compact', selected && 'mfp-list-item--selected', className);

export type ListItemProps = ListItemContent &
  (
    | ({ readonly as?: 'div' } & Omit<HTMLAttributes<HTMLDivElement>, 'title'>)
    | ({ readonly as: 'button' } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title'>)
    | ({ readonly as: 'a' } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'title'>)
  );

/** One row of a list (`<li>` goes outside). A single link or button per row; secondary actions go to the detail. */
export function ListItem(props: ListItemProps) {
  const { title, overline, meta, leading, trailing, chevron, compact, selected, className, ...rest } = props;
  const body = listItemBody({ title, overline, meta, leading, trailing, chevron });
  const classes = listItemClass(compact, className, selected);
  if (rest.as === 'button') {
    const { as: _as, type, ...button } = rest;
    return (
      <button type={type ?? 'button'} className={classes} {...button}>
        {body}
      </button>
    );
  }
  if (rest.as === 'a') {
    const { as: _as, ...anchor } = rest;
    return (
      <a className={classes} {...anchor}>
        {body}
      </a>
    );
  }
  const { as: _as, ...div } = rest;
  return (
    <div className={classes} {...div}>
      {body}
    </div>
  );
}

/** Content of a ListItem, for rows rendered by a router link (`<NavLink className={listItemClass()}>`). */
export function ListItemContent(props: ListItemContent) {
  return listItemBody(props);
}

export interface ProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role'> {
  /** 0-100; omit for indeterminate. */
  readonly value?: number;
  readonly label: string;
  readonly valueText?: string;
  readonly tone?: 'default' | 'saude' | 'assistente';
  readonly size?: 'md' | 'lg';
  /**
   * Visible text under the bar (the README requires it next to every determinate bar): e.g. "62 g de 120 g". Above
   * 100 % the bar stays full and this text says the excess.
   */
  readonly caption?: ReactNode;
  /** Optional text on the right of the caption (e.g. "52 %"). */
  readonly captionEnd?: ReactNode;
}

export function ProgressBar({ value, label, valueText, tone = 'default', size = 'md', caption, captionEnd, className, style, ...rest }: ProgressBarProps) {
  const determinate = typeof value === 'number';
  const clamped = determinate ? Math.max(0, Math.min(100, value)) : undefined;
  const bar = (
    <div
      className={cx('mfp-progress', !determinate && 'mfp-progress--indeterminate', tone !== 'default' && `mfp-progress--${tone}`, size === 'lg' && 'mfp-progress--lg', className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={determinate ? 0 : undefined}
      aria-valuemax={determinate ? 100 : undefined}
      aria-valuenow={clamped}
      aria-valuetext={determinate ? valueText : undefined}
      style={determinate ? { ...style, ['--mfp-progress-value' as string]: `${clamped}%` } : style}
      {...rest}
    >
      <div className="mfp-progress__fill" />
    </div>
  );
  if (!caption && !captionEnd) return bar;
  return (
    <div>
      {bar}
      <p className="mfp-progress-label" aria-hidden="true">
        <span>{caption}</span>
        {captionEnd ? <span>{captionEnd}</span> : null}
      </p>
    </div>
  );
}

export type MacroKind = 'proteina' | 'carboidrato' | 'gordura';

export interface Macro {
  readonly kind: MacroKind;
  /** Legend text ("Proteína 32 g"). */
  readonly label: string;
  readonly grams: number;
}

export interface MacroBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role'> {
  readonly macros: ReadonlyArray<Macro>;
  /** Accessible summary of the split ("Proteína 32 g, carboidrato 60 g, gordura 18 g"). */
  readonly label: string;
  readonly legend?: boolean;
}

/** Proportional macro split (2 px gaps, fixed macro colors) with an optional legend; one accessible description. */
export function MacroBar({ macros, label, legend = true, className, ...rest }: MacroBarProps) {
  const total = macros.reduce((sum, m) => sum + Math.max(m.grams, 0), 0) || 1;
  return (
    <div className={className} {...rest}>
      <div className="mfp-macro-bar" role="img" aria-label={label}>
        {macros.map((m) => (
          <span
            key={m.kind}
            className={`mfp-macro-bar__seg mfp-macro-bar__seg--${m.kind}`}
            style={{ ['--mfp-macro-value' as string]: `${(Math.max(m.grams, 0) / total) * 100}%` }}
          />
        ))}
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
    </div>
  );
}

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** Accessible text; omit when the surrounding element already says it is loading (e.g. `aria-busy`). */
  readonly label?: string;
}

/** Small circular indicator in the current text color (inside buttons, inline loading). */
export function Spinner({ label, className, ...rest }: SpinnerProps) {
  return label ? (
    <span className={cx('mfp-spinner', className)} role="status" aria-label={label} {...rest} />
  ) : (
    <span className={cx('mfp-spinner', className)} aria-hidden="true" {...rest} />
  );
}

export interface SetupGuideStep {
  readonly key: string;
  readonly title: ReactNode;
  /** The step's own count ("1 de 2 adultos"). */
  readonly meta: ReactNode;
  readonly done: boolean;
  /** Action that leads to the screen that solves the step (Button `secondary sm`); a done step has none. */
  readonly action?: ReactNode;
}

export interface SetupGuideProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  readonly overline: ReactNode;
  readonly title: ReactNode;
  readonly body?: ReactNode;
  /** "Dispensar" (Button `text sm`), at the right of the header. */
  readonly dismiss?: ReactNode;
  /** One guide per area: the SegmentedControl that picks which one shows (Home, RF-INI-PASSOS-004). */
  readonly tabs?: ReactNode;
  /** Title in the display font, for a guide that opens a screen. */
  readonly displayTitle?: boolean;
  readonly steps: ReadonlyArray<SetupGuideStep>;
  /** ProgressBar label and its "N de M passos feitos" text. */
  readonly progressLabel: string;
  readonly progressText: (done: number, total: number) => string;
  /** Hidden text before the count of a done step ("Feito. "), for screen readers. */
  readonly doneText: string;
  /** The area's main action ("Gerar cardápio"), still available with steps to do. */
  readonly footer?: ReactNode;
}

const CHECK = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12l5 5 9-10" />
  </svg>
);

/**
 * SetupGuide (design system, `3-aprovado/SetupGuide`): the steps that make an area ready for use, each with its own
 * count. Steps to do keep their order and the done ones go to the end, so the next action stays on top; the first
 * step to do is the current one.
 */
export function SetupGuide({ overline, title, body, dismiss, tabs, displayTitle, steps, progressLabel, progressText, doneText, footer, className, id, ...rest }: SetupGuideProps) {
  const titleId = `${id ?? 'mfp-setup-guide'}-title`;
  const done = steps.filter((s) => s.done).length;
  const ordered = [...steps.filter((s) => !s.done), ...steps.filter((s) => s.done)];
  const text = progressText(done, steps.length);
  return (
    <section className={cx('mfp-card', 'mfp-setup-guide', className)} aria-labelledby={titleId} id={id} {...rest}>
      <div className="mfp-setup-guide__head">
        <div>
          <p className="mfp-card__overline">{overline}</p>
          <h2 className={cx('mfp-card__title', displayTitle && 'mfp-card__title--display')} id={titleId}>
            {title}
          </h2>
        </div>
        {dismiss}
      </div>
      {body ? (
        <p className="mfp-card__body" style={{ margin: 0 }}>
          {body}
        </p>
      ) : null}
      {tabs}
      <div>
        <div
          className="mfp-progress"
          role="progressbar"
          aria-label={progressLabel}
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={done}
          aria-valuetext={text}
          style={{ ['--mfp-progress-value' as string]: `${steps.length ? (done / steps.length) * 100 : 0}%` }}
        >
          <div className="mfp-progress__fill" />
        </div>
        <p className="mfp-progress-label">
          <span>{text}</span>
        </p>
      </div>
      <ol className="mfp-setup-guide__steps">
        {ordered.map((s, i) => (
          <li key={s.key} className={cx('mfp-setup-guide__step', s.done && 'mfp-setup-guide__step--done', !s.done && i === 0 && 'mfp-setup-guide__step--current')}>
            <span className="mfp-setup-guide__marker">{s.done ? CHECK : null}</span>
            <div className="mfp-setup-guide__content">
              <p className="mfp-setup-guide__title">{s.title}</p>
              <p className="mfp-setup-guide__meta">
                {s.done ? <span className="mfp-visually-hidden">{doneText}</span> : null}
                {s.meta}
              </p>
            </div>
            {s.done ? null : s.action}
          </li>
        ))}
      </ol>
      {footer}
    </section>
  );
}
