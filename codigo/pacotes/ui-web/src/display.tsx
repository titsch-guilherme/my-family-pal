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
      {src && !placeholder ? <img src={src} alt="" /> : avatarInitial(name)}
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
}

const Chevron = () => (
  <svg className="mfp-list-item__chevron" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M8 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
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

export const listItemClass = (compact?: boolean, className?: string) => cx('mfp-list-item', compact && 'mfp-list-item--compact', className);

export type ListItemProps = ListItemContent &
  (
    | ({ readonly as?: 'div' } & Omit<HTMLAttributes<HTMLDivElement>, 'title'>)
    | ({ readonly as: 'button' } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title'>)
    | ({ readonly as: 'a' } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'title'>)
  );

/** One row of a list (`<li>` goes outside). A single link or button per row; secondary actions go to the detail. */
export function ListItem(props: ListItemProps) {
  const { title, overline, meta, leading, trailing, chevron, compact, className, ...rest } = props;
  const body = listItemBody({ title, overline, meta, leading, trailing, chevron });
  const classes = listItemClass(compact, className);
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
}

export function ProgressBar({ value, label, valueText, tone = 'default', size = 'md', className, style, ...rest }: ProgressBarProps) {
  const determinate = typeof value === 'number';
  const clamped = determinate ? Math.max(0, Math.min(100, value)) : undefined;
  return (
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
}
