// Thin React components over the `mfp-*` classes of 05-design/design-system/componentes/mfp-components.css.
// Visual and accessibility contract: README of each component in 05-design/design-system/componentes/<etapa>/<Nome>/ (only implement the ones in 3-aprovado).

import { useId, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'danger' | 'google';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly block?: boolean;
  /** Action in progress: `aria-busy`, indicator in place of the icon, and blocks repeated clicks. */
  readonly busy?: boolean;
  readonly icon?: ReactNode;
}

export function Button({ variant = 'primary', size = 'md', block, busy, icon, className, children, type, ...rest }: ButtonProps) {
  return (
    <button
      type={type ?? 'button'}
      className={cx('mfp-button', `mfp-button--${variant}`, size !== 'md' && `mfp-button--${size}`, block && 'mfp-button--block', className)}
      aria-busy={busy ? true : undefined}
      {...rest}
    >
      {busy ? (
        <span className="mfp-spinner" aria-hidden="true" />
      ) : variant === 'google' ? (
        <GoogleLogo />
      ) : icon ? (
        <span className="mfp-button__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {children}
    </button>
  );
}

/** Colored Google "G" (brand rules of the login button: official logo on a neutral background). */
function GoogleLogo() {
  return (
    <svg className="mfp-button__google-logo" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export type CardVariant = 'outlined' | 'filled' | 'elevated' | 'brand' | 'danger';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  readonly variant?: CardVariant;
  readonly overline?: ReactNode;
  readonly title?: ReactNode;
  readonly actions?: ReactNode;
  /** Root element (default `section`; use `article` for list items). */
  readonly as?: 'section' | 'article' | 'div';
  /** Title in Fraunces (`mfp-card__title--display`), for highlight cards. */
  readonly displayTitle?: boolean;
  /** Header with avatar/icon next to the title (`mfp-card__header`). */
  readonly leading?: ReactNode;
  /**
   * Whole card clickable (`mfp-card--interactive`). Prefer a single link inside the card; use this only when the
   * whole card leads to one destination and there are no other actions inside it.
   */
  readonly interactive?: boolean;
  /** Supporting text of the card (`mfp-card__body`: body-sm, secondary color). Rich content goes in `children`, straight in the card. */
  readonly body?: ReactNode;
  /** Title level (`h2` on screens, as in the prototypes; `h3` inside sections). */
  readonly titleAs?: 'h2' | 'h3';
}

export function Card({ variant = 'outlined', overline, title, actions, as: Tag = 'section', displayTitle, leading, interactive, body, titleAs: Heading = 'h3', className, children, ...rest }: CardProps) {
  const heading = title ? <Heading className={cx('mfp-card__title', displayTitle && 'mfp-card__title--display')}>{title}</Heading> : null;
  return (
    <Tag className={cx('mfp-card', variant !== 'outlined' && `mfp-card--${variant}`, interactive && 'mfp-card--interactive', className)} {...rest}>
      {overline ? <p className="mfp-card__overline">{overline}</p> : null}
      {leading ? (
        <div className="mfp-card__header">
          {leading}
          {heading}
        </div>
      ) : (
        heading
      )}
      {body ? <div className="mfp-card__body">{body}</div> : null}
      {children}
      {actions ? <div className="mfp-card__actions">{actions}</div> : null}
    </Tag>
  );
}

export interface DangerZoneAction {
  readonly key: string;
  readonly label: ReactNode;
  /** What the action deletes or takes away (`mfp-card__danger-note`). */
  readonly note: ReactNode;
  readonly onClick: () => void;
}

/**
 * Danger zone (Card `mfp-card--danger`, RN-IDF-MEMBRO-014): the last section of a screen, only with the actions that
 * delete data or take access away, each with a line saying what it deletes. Nothing is rendered without actions.
 */
export function DangerZone({ title, actions }: { readonly title: ReactNode; readonly actions: ReadonlyArray<DangerZoneAction> }) {
  const id = useId();
  if (actions.length === 0) return null;
  return (
    <section className="mfp-card mfp-card--danger" aria-labelledby={id}>
      <p className="mfp-card__overline" id={id}>
        {title}
      </p>
      {actions.map((action) => (
        <div key={action.key} className="mfp-card__danger-item">
          <Button variant="danger" block onClick={action.onClick}>
            {action.label}
          </Button>
          <p className="mfp-card__danger-note">{action.note}</p>
        </div>
      ))}
    </section>
  );
}

export type EmptyStateTone = 'alimentacao' | 'saude' | 'assistente' | 'success' | 'danger';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  readonly title: ReactNode;
  readonly body?: ReactNode;
  /** Decorative icon/illustration (SVG). */
  readonly illustration?: ReactNode;
  readonly tone?: EmptyStateTone;
  readonly actions?: ReactNode;
  /** Title level: `h1` when the empty state is the whole screen. Default `h2`. */
  readonly titleAs?: 'h1' | 'h2';
}

export function EmptyState({ title, body, illustration, tone, actions, titleAs: Heading = 'h2', className, children, ...rest }: EmptyStateProps) {
  return (
    <div className={cx('mfp-empty-state', className)} {...rest}>
      {illustration ? (
        <div className={cx('mfp-empty-state__illustration', tone && `mfp-empty-state__illustration--${tone}`)} aria-hidden="true">
          {illustration}
        </div>
      ) : null}
      <Heading className="mfp-empty-state__title">{title}</Heading>
      {body ? <p className="mfp-empty-state__body">{body}</p> : null}
      {children}
      {actions ? <div className="mfp-empty-state__actions">{actions}</div> : null}
    </div>
  );
}
