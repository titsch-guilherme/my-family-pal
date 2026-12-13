// Field, Checkbox and Banner over the `mfp-*` classes (05-design/design-system/componentes/3-aprovado/).

import { useId, type InputHTMLAttributes, type ReactNode, type Ref, type SelectHTMLAttributes } from 'react';

/** The info-circle the approved prototypes draw before a field error. */
function ErrorIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 11v5M12 8v.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0" />
    </svg>
  );
}

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> {
  readonly label: string;
  readonly help?: ReactNode;
  /** Error message; sets `aria-invalid` and replaces the help text. */
  readonly error?: ReactNode;
  readonly optionalLabel?: string;
  readonly unit?: string;
  /** Leading icon inside the input (`mfp-field--leading`), e.g. the search glass. */
  readonly leading?: ReactNode;
  /** Label kept for screen readers only (a search field whose placeholder says the same). */
  readonly hideLabel?: boolean;
  readonly className?: string;
  readonly ref?: Ref<HTMLInputElement>;
}

export function Field({ label, help, error, optionalLabel, unit, leading, hideLabel, className, id, ...input }: FieldProps) {
  const generated = useId();
  const inputId = id ?? generated;
  const describedBy = [error ? `${inputId}-error` : help ? `${inputId}-help` : null, unit ? `${inputId}-unit` : null]
    .filter(Boolean)
    .join(' ');
  const control = (
    <input
      className="mfp-field__input"
      id={inputId}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy || undefined}
      {...input}
    />
  );
  return (
    <div className={cx('mfp-field', Boolean(unit) && 'mfp-field--unit', Boolean(leading) && 'mfp-field--leading', Boolean(error) && 'mfp-field--error', className)}>
      <label className={cx('mfp-field__label', hideLabel && 'mfp-visually-hidden')} htmlFor={inputId}>
        {label}
        {optionalLabel ? <span className="mfp-field__optional"> {optionalLabel}</span> : null}
      </label>
      {leading ? (
        <div className="mfp-field__control">
          <span className="mfp-field__leading" aria-hidden="true">
            {leading}
          </span>
          {control}
        </div>
      ) : unit ? (
        <div className="mfp-field__control">
          {control}
          <span className="mfp-field__unit" id={`${inputId}-unit`}>
            {unit}
          </span>
        </div>
      ) : (
        control
      )}
      {error ? (
        <p className="mfp-field__error" id={`${inputId}-error`} role="alert">
          <ErrorIcon />
          {error}
        </p>
      ) : help ? (
        <p className="mfp-field__help" id={`${inputId}-help`}>
          {help}
        </p>
      ) : null}
    </div>
  );
}

export interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> {
  readonly label: string;
  readonly options: ReadonlyArray<{ readonly value: string; readonly label: string }>;
  readonly optionalLabel?: string;
  readonly help?: ReactNode;
  readonly className?: string;
}

/** Field with a native `<select>` (same `mfp-field__input` look), e.g. the food category. */
export function SelectField({ label, options, optionalLabel, help, className, id, ...select }: SelectFieldProps) {
  const generated = useId();
  const selectId = id ?? generated;
  return (
    <div className={cx('mfp-field', className)}>
      <label className="mfp-field__label" htmlFor={selectId}>
        {label}
        {optionalLabel ? <span className="mfp-field__optional"> {optionalLabel}</span> : null}
      </label>
      <select className="mfp-field__input" id={selectId} aria-describedby={help ? `${selectId}-help` : undefined} {...select}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {help ? (
        <p className="mfp-field__help" id={`${selectId}-help`}>
          {help}
        </p>
      ) : null}
    </div>
  );
}

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'> {
  readonly label: ReactNode;
  readonly description?: ReactNode;
  readonly card?: boolean;
  /** `radio` for a single choice among cards; the checked box shows the check, as every checked box (r11). */
  readonly type?: 'checkbox' | 'radio';
  readonly className?: string;
}

export function Checkbox({ label, description, card, type = 'checkbox', className, ...input }: CheckboxProps) {
  return (
    <label className={cx('mfp-checkbox', card && 'mfp-checkbox--card', className)}>
      <input className="mfp-checkbox__input" type={type} {...input} />
      <span className="mfp-checkbox__box" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 12 5 5 9-10" />
        </svg>
      </span>
      <span className="mfp-checkbox__text">
        <span className="mfp-checkbox__label">{label}</span>
        {description ? <span className="mfp-checkbox__description">{description}</span> : null}
      </span>
    </label>
  );
}

export type BannerTone = 'info' | 'success' | 'warning' | 'danger';

export interface BannerProps {
  readonly tone?: BannerTone;
  readonly title?: ReactNode;
  readonly children?: ReactNode;
  readonly actions?: ReactNode;
  /** `status` (polite) by default; `alert` for errors that need immediate attention. */
  readonly role?: 'status' | 'alert' | 'region';
  /**
   * 20 px icon in the tone color (Banner anatomy: mandatory, color is never the only signal). Defaults to the
   * tone's icon, as the approved prototypes draw it; pass another (e.g. a clock for "expired") to replace it.
   */
  readonly icon?: ReactNode;
  readonly className?: string;
}

const BANNER_ICON: Readonly<Record<BannerTone, string>> = {
  info: 'M12 11v5M12 7.5v.5',
  success: 'M8 12.5l2.5 2.5L16 9.5',
  warning: 'M12 7v6M12 16.5v.5',
  danger: 'M12 7v6M12 16.5v.5',
};

/** Line icon of the banner (circle + mark), `mfp-banner__icon`. */
export function BannerIcon({ path, circle = true }: { readonly path: string; readonly circle?: boolean }) {
  return (
    <svg className="mfp-banner__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {circle ? <circle cx="12" cy="12" r="9" /> : null}
      <path d={path} />
    </svg>
  );
}

export function Banner({ tone = 'info', title, children, actions, role = 'status', icon, className }: BannerProps) {
  return (
    <section className={cx('mfp-banner', `mfp-banner--${tone}`, className)} role={role}>
      {icon ?? <BannerIcon path={BANNER_ICON[tone]} />}
      <div className="mfp-banner__content">
        {title ? <p className="mfp-banner__title">{title}</p> : null}
        {children ? <div className="mfp-banner__body">{children}</div> : null}
        {actions ? <div className="mfp-banner__actions">{actions}</div> : null}
      </div>
    </section>
  );
}
