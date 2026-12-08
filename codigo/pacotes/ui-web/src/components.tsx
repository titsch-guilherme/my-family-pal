// Componentes React finos sobre as classes `mfp-*` de 05-design/design-system/componentes/mfp-components.css.
// Contrato visual e de acessibilidade: README de cada componente em 05-design/design-system/componentes/<etapa>/<Nome>/ (só implementar os de 3-aprovado).

import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'text' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly block?: boolean;
  /** Ação em andamento: `aria-busy` e bloqueia cliques repetidos. */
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
      {icon ? (
        <span className="mfp-button__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {children}
    </button>
  );
}

export type CardVariant = 'outlined' | 'filled' | 'elevated' | 'brand';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  readonly variant?: CardVariant;
  readonly overline?: ReactNode;
  readonly title?: ReactNode;
  readonly actions?: ReactNode;
  /** Elemento raiz (padrão `section`; use `article` para itens de lista). */
  readonly as?: 'section' | 'article' | 'div';
}

export function Card({ variant = 'outlined', overline, title, actions, as: Tag = 'section', className, children, ...rest }: CardProps) {
  return (
    <Tag className={cx('mfp-card', variant !== 'outlined' && `mfp-card--${variant}`, className)} {...rest}>
      {overline ? <p className="mfp-card__overline">{overline}</p> : null}
      {title ? <h3 className="mfp-card__title">{title}</h3> : null}
      {children ? <div className="mfp-card__body">{children}</div> : null}
      {actions ? <div className="mfp-card__actions">{actions}</div> : null}
    </Tag>
  );
}

export type EmptyStateTone = 'alimentacao' | 'saude' | 'assistente' | 'success' | 'danger';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  readonly title: ReactNode;
  readonly body?: ReactNode;
  /** Ícone/ilustração decorativa (SVG). */
  readonly illustration?: ReactNode;
  readonly tone?: EmptyStateTone;
  readonly actions?: ReactNode;
}

export function EmptyState({ title, body, illustration, tone, actions, className, ...rest }: EmptyStateProps) {
  return (
    <div className={cx('mfp-empty-state', className)} {...rest}>
      {illustration ? (
        <div className={cx('mfp-empty-state__illustration', tone && `mfp-empty-state__illustration--${tone}`)} aria-hidden="true">
          {illustration}
        </div>
      ) : null}
      <h2 className="mfp-empty-state__title">{title}</h2>
      {body ? <p className="mfp-empty-state__body">{body}</p> : null}
      {actions ? <div className="mfp-empty-state__actions">{actions}</div> : null}
    </div>
  );
}
