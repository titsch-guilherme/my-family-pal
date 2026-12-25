// DateField: the DatePicker of the design system (05-design/design-system/componentes/3-aprovado/DatePicker) over the
// `mfp-date-field__*`, `mfp-calendar__*` and `mfp-date-popover` classes. A button with the Field's look opens a month
// calendar: in a Sheet on compact widths (a day selects, "Use …" confirms) and in a popover anchored to the field from
// medium up (a day selects and closes). Limits, shortcuts and typing follow the README; month and weekday names, the
// short date and the first day of the week come from Intl for the locale. Every text comes from `labels`.

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Chip } from './health.tsx';
import { useKeyboardOpen } from './keyboard.ts';
import { useSheetDrag } from './sheet-drag.ts';
import { useWindowSizeClass } from './window-size-class.ts';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

/* ------------------------------------------------------------------------------------------- ISO dates (UTC) */

interface Ymd {
  readonly y: number;
  readonly m: number; // 0-11
  readonly d: number;
}

const parseIso = (iso: string): Ymd | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])];
  const date = new Date(Date.UTC(y, m, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m && date.getUTCDate() === d ? { y, m, d } : null;
};
const toDate = ({ y, m, d }: Ymd) => new Date(Date.UTC(y, m, d));
const isoOf = (date: Date) => date.toISOString().slice(0, 10);
const isoYmd = (ymd: Ymd) => isoOf(toDate(ymd));
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

/** `iso` moved by `days` days. */
export const addDays = (iso: string, days: number): string => {
  const ymd = parseIso(iso);
  return ymd ? isoOf(new Date(Date.UTC(ymd.y, ymd.m, ymd.d + days))) : iso;
};

/** `iso` moved by `months` months, keeping the day when the month has it (31 jan + 1 month = 28/29 feb). */
export const addMonths = (iso: string, months: number): string => {
  const ymd = parseIso(iso);
  if (!ymd) return iso;
  const first = new Date(Date.UTC(ymd.y, ymd.m + months, 1));
  const [y, m] = [first.getUTCFullYear(), first.getUTCMonth()];
  return isoYmd({ y, m, d: Math.min(ymd.d, daysIn(y, m)) });
};

const fmt = (locale: string, options: Intl.DateTimeFormatOptions, iso: string) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(toDate(parseIso(iso) ?? { y: 1970, m: 0, d: 1 }));

/** Short date of the locale without connectors: "8 dez 2026" (pt-BR), "Dec 8, 2026" (en-US). */
export function formatShortDate(iso: string, locale: string): string {
  const ymd = parseIso(iso);
  if (!ymd) return '';
  const parts = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).formatToParts(toDate(ymd));
  return parts
    .map((part) => (part.type === 'month' ? part.value.replace(/\.$/, '') : part.type === 'literal' ? part.value.replace(/^\s*de\s*$/, ' ') : part.value))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

const capitalize = (text: string, locale: string) => (text ? text.charAt(0).toLocaleUpperCase(locale) + text.slice(1) : text);
const lowerFirst = (text: string, locale: string) => (text ? text.charAt(0).toLocaleLowerCase(locale) + text.slice(1) : text);

/** First day of the week of the locale (0 = Sunday), from Intl.Locale week info; Sunday when the runtime has none. */
const firstDayOfWeek = (locale: string): number => {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    return info ? info.firstDay % 7 : 0;
  } catch {
    return 0;
  }
};

const uiLocale = () => (typeof document !== 'undefined' && document.documentElement.lang) || 'pt-BR';

/* ------------------------------------------------------------------------------------------------- Props */

export interface DateFieldLabels {
  /** Empty field ("Escolher data"). */
  readonly choose: string;
  readonly today: string;
  readonly yesterday: string;
  /** Deadline shortcut: "Em 1 mês", "Em 3 meses". */
  readonly inMonths: (count: number) => string;
  /** Sheet confirmation: "Usar 8 de dezembro". */
  readonly use: (date: string) => string;
  readonly previousMonth: string;
  readonly nextMonth: string;
  readonly previousYear: string;
  readonly nextYear: string;
  /** Second half of the month title's accessible name ("escolher mês e ano"). */
  readonly chooseMonth: string;
  /** Switches to typing ("Digitar") and back ("Calendário"). */
  readonly typeDate: string;
  readonly calendar: string;
  /** Typing mask of the locale ("dd/mm/aaaa"); its order (day or month first) drives the parsing. */
  readonly mask: string;
  readonly invalid: string;
  /** Accessible name of today in the grid ("terça-feira, 8 de dezembro de 2026, hoje"). */
  readonly dayToday: (day: string) => string;
  /** Note under the grid when there is a `max` ("Datas futuras não podem ser escolhidas."). */
  readonly noteMax?: string;
  /** Note under the grid when there is a `min` ("Só datas depois de hoje podem ser escolhidas."). */
  readonly noteMin?: string;
}

/** Shortcut chips: record (Today, Yesterday), deadline (In 1, 3 and 6 months) or none. */
export type DateFieldShortcuts = 'record' | 'deadline' | 'none';

export interface DateFieldProps {
  readonly label: string;
  /** ISO date (`yyyy-mm-dd`) or '' when empty. */
  readonly value: string;
  readonly onChange: (value: string) => void;
  /** Today in the family's time zone (ISO), for "Hoje"/"Ontem", the ring in the grid and the shortcuts. */
  readonly today: string;
  readonly min?: string | undefined;
  readonly max?: string | undefined;
  readonly shortcuts?: DateFieldShortcuts;
  readonly labels: DateFieldLabels;
  /** An optional field gets one more shortcut, which empties it ("Sem data"); only when there is a date to take out. */
  readonly clearLabel?: string | undefined;
  readonly error?: ReactNode;
  readonly help?: ReactNode;
  readonly optionalLabel?: string;
  /** Locale of the names and formats; defaults to `<html lang>`. */
  readonly locale?: string;
  /** Sheet (compact) or anchored popover (medium and up); defaults to the window size class. */
  readonly presentation?: 'sheet' | 'popover';
  readonly disabled?: boolean;
  readonly id?: string;
  readonly className?: string;
}

const CalendarIcon = () => (
  <svg className="mfp-date-field__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 10h18" />
  </svg>
);
const ErrorIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 11v5M12 8v.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0" />
  </svg>
);
const Arrow = ({ d }: { readonly d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const inLimits = (iso: string, min?: string, max?: string) => !(min && iso < min) && !(max && iso > max);

/** Typed text → ISO, in the mask's order; null when it is not a real date. */
export function parseTypedDate(text: string, mask: string): string | null {
  const numbers = text.match(/\d+/g);
  if (!numbers || numbers.length !== 3) return null;
  const order = mask.toLowerCase().split(/[^a-z]+/).filter(Boolean).map((token) => token.charAt(0));
  const at = (letter: string) => order.indexOf(letter);
  const [di, mi] = [at('d'), at('m')];
  if (di < 0 || mi < 0) return null;
  const yi = [0, 1, 2].find((index) => index !== di && index !== mi) ?? 2;
  const [d, m, y] = [Number(numbers[di]), Number(numbers[mi]), Number(numbers[yi])];
  if ((numbers[yi] ?? '').length !== 4) return null;
  const ymd = parseIso(`${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  return ymd ? isoYmd(ymd) : null;
}

const typedOf = (iso: string, mask: string) => {
  const ymd = parseIso(iso);
  if (!ymd) return '';
  const values: Record<string, string> = { d: String(ymd.d).padStart(2, '0'), m: String(ymd.m + 1).padStart(2, '0') };
  const separator = /[^a-z]/i.exec(mask)?.[0] ?? '/';
  return mask
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter(Boolean)
    .map((token) => values[token.charAt(0)] ?? String(ymd.y))
    .join(separator);
};

/* ---------------------------------------------------------------------------------------------- Calendar */

interface CalendarProps {
  readonly selected: string;
  readonly today: string;
  readonly min?: string | undefined;
  readonly max?: string | undefined;
  readonly locale: string;
  readonly labels: DateFieldLabels;
  readonly onPick: (iso: string) => void;
}

function Calendar({ selected, today, min, max, locale, labels, onPick }: CalendarProps) {
  const start = parseIso(selected) ?? parseIso(today) ?? { y: 2026, m: 0, d: 1 };
  const [focused, setFocused] = useState(isoYmd(start));
  const [mode, setMode] = useState<'days' | 'months'>('days');
  const [year, setYear] = useState(start.y);
  const moveFocus = useRef(true);
  const gridRef = useRef<HTMLTableElement>(null);
  const view = parseIso(focused) ?? start;

  useEffect(() => {
    if (!moveFocus.current || mode !== 'days') return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus();
  }, [focused, mode]);

  const monthTitle = capitalize(fmt(locale, { month: 'long', year: 'numeric' }, isoYmd({ ...view, d: 1 })), locale);
  const firstDay = firstDayOfWeek(locale);
  const weekdays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const iso = isoYmd({ y: 2026, m: 11, d: 6 + ((firstDay + index) % 7) }); // 6 dec 2026 is a Sunday
        return { short: fmt(locale, { weekday: 'short' }, iso).replace(/\.$/, '').toLocaleLowerCase(locale), long: fmt(locale, { weekday: 'long' }, iso) };
      }),
    [locale, firstDay],
  );

  const lead = (toDate({ ...view, d: 1 }).getUTCDay() - firstDay + 7) % 7;
  const count = daysIn(view.y, view.m);
  const cells: Array<string | null> = [...Array.from({ length: lead }, () => null), ...Array.from({ length: count }, (_, i) => isoYmd({ ...view, d: i + 1 }))];
  while (cells.length % 7) cells.push(null);
  const rows = Array.from({ length: cells.length / 7 }, (_, row) => cells.slice(row * 7, row * 7 + 7));

  const firstOfView = isoYmd({ ...view, d: 1 });
  const lastOfView = isoYmd({ ...view, d: count });
  const prevDisabled = Boolean(min && addDays(firstOfView, -1) < min);
  const nextDisabled = Boolean(max && addDays(lastOfView, 1) > max);

  const go = (iso: string) => {
    moveFocus.current = true;
    setFocused(iso);
  };
  const shiftMonth = (months: number, keyboard = false) => {
    moveFocus.current = keyboard;
    setFocused(addMonths(focused, months));
  };

  const onGridKey = (event: KeyboardEvent<HTMLTableElement>) => {
    const dow = (toDate(view).getUTCDay() - firstDay + 7) % 7;
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => addDays(focused, -dow),
      End: () => addDays(focused, 6 - dow),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    go(move());
  };

  const fullLabel = (iso: string) => {
    const full = fmt(locale, { dateStyle: 'full' }, iso);
    return iso === today ? labels.dayToday(full) : full;
  };

  if (mode === 'months') {
    const months = Array.from({ length: 12 }, (_, m) => m);
    const monthOff = (m: number) => Boolean((min && isoYmd({ y: year, m, d: daysIn(year, m) }) < min) || (max && isoYmd({ y: year, m, d: 1 }) > max));
    return (
      <>
        <div className="mfp-calendar__head">
          <button type="button" className="mfp-calendar__title" aria-live="polite" onClick={() => setMode('days')}>
            {year}
            <Arrow d="M6 15l6-6 6 6" />
          </button>
          <button type="button" className="mfp-icon-button" aria-label={labels.previousYear} disabled={Boolean(min && `${year - 1}-12-31` < min)} onClick={() => setYear(year - 1)}>
            <Arrow d="M15 6l-6 6 6 6" />
          </button>
          <button type="button" className="mfp-icon-button" aria-label={labels.nextYear} disabled={Boolean(max && `${year + 1}-01-01` > max)} onClick={() => setYear(year + 1)}>
            <Arrow d="M9 6l6 6-6 6" />
          </button>
        </div>
        <div className="mfp-calendar__months" role="group" aria-label={String(year)}>
          {months.map((m) => (
            <button
              key={m}
              type="button"
              className="mfp-calendar__month"
              aria-pressed={year === view.y && m === view.m}
              disabled={monthOff(m)}
              onClick={() => {
                moveFocus.current = true;
                setFocused(isoYmd({ y: year, m, d: Math.min(view.d, daysIn(year, m)) }));
                setMode('days');
              }}
            >
              {fmt(locale, { month: 'short' }, isoYmd({ y: year, m, d: 1 })).replace(/\.$/, '')}
            </button>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="mfp-calendar__head">
        <button
          type="button"
          className="mfp-calendar__title"
          aria-live="polite"
          aria-label={`${lowerFirst(monthTitle, locale)}, ${lowerFirst(labels.chooseMonth, locale)}`}
          onClick={() => {
            setYear(view.y);
            setMode('months');
          }}
        >
          {monthTitle}
          <Arrow d="M6 9l6 6 6-6" />
        </button>
        <button type="button" className="mfp-icon-button" aria-label={labels.previousMonth} disabled={prevDisabled} onClick={() => shiftMonth(-1)}>
          <Arrow d="M15 6l-6 6 6 6" />
        </button>
        <button type="button" className="mfp-icon-button" aria-label={labels.nextMonth} disabled={nextDisabled} onClick={() => shiftMonth(1)}>
          <Arrow d="M9 6l6 6-6 6" />
        </button>
      </div>
      <table
        ref={gridRef}
        className="mfp-calendar__grid"
        role="grid"
        aria-label={lowerFirst(monthTitle, locale)}
        onKeyDown={onGridKey}
      >
        <thead>
          <tr>
            {weekdays.map((day) => (
              <th key={day.long} className="mfp-calendar__weekday" scope="col">
                <abbr title={day.long}>{day.short}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((iso, c) =>
                iso ? (
                  <td key={iso} className="mfp-calendar__cell" role="gridcell" aria-selected={iso === selected}>
                    <button
                      type="button"
                      className="mfp-calendar__day"
                      data-date={iso}
                      aria-label={fullLabel(iso)}
                      aria-current={iso === today ? 'date' : undefined}
                      aria-disabled={inLimits(iso, min, max) ? undefined : true}
                      tabIndex={iso === focused ? 0 : -1}
                      onFocus={() => setFocused(iso)}
                      onClick={() => {
                        if (inLimits(iso, min, max)) onPick(iso);
                      }}
                    >
                      {Number(iso.slice(8))}
                    </button>
                  </td>
                ) : (
                  <td key={`e${c}`} className="mfp-calendar__cell" role="gridcell" />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/* --------------------------------------------------------------------------------------------- DateField */

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function DateField({
  label,
  value,
  onChange,
  today,
  min,
  max,
  shortcuts = 'none',
  labels,
  clearLabel,
  error,
  help,
  optionalLabel,
  locale: localeProp,
  presentation: presentationProp,
  disabled,
  id,
  className,
}: DateFieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const titleId = `${fieldId}-title`;
  const locale = localeProp ?? uiLocale();
  const sizeClass = useWindowSizeClass();
  const presentation = presentationProp ?? (sizeClass === 'compact' ? 'sheet' : 'popover');
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(value);
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState('');
  const [typedError, setTypedError] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);

  const note = max && labels.noteMax ? labels.noteMax : min && labels.noteMin ? labels.noteMin : undefined;

  const close = (refocus = true) => {
    setOpen(false);
    setTyping(false);
    if (refocus) buttonRef.current?.focus();
  };
  const commit = (iso: string) => {
    onChange(iso);
    close();
  };

  useKeyboardOpen();
  useSheetDrag(sheetRef, {
    enabled: open && presentation === 'sheet',
    onClose: () => {
      close();
      return true;
    },
  });

  // Popover: a click outside closes it.
  useEffect(() => {
    if (!open || presentation !== 'popover') return undefined;
    const onDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) close(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  });

  // Sheet: Tab stays inside.
  const onSheetKey = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
    }
    if (event.key !== 'Tab' || !sheetRef.current) return;
    const items = [...sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const [head, tail] = [items[0], items[items.length - 1]];
    if (event.shiftKey && document.activeElement === head) {
      event.preventDefault();
      tail?.focus();
    } else if (!event.shiftKey && document.activeElement === tail) {
      event.preventDefault();
      head?.focus();
    }
  };

  const openPicker = () => {
    setPending(value);
    setTyping(false);
    setTypedError(null);
    setOpen(true);
  };

  const shortcutList: ReadonlyArray<{ readonly label: string; readonly iso: string }> =
    shortcuts === 'record'
      ? [
          { label: labels.today, iso: today },
          { label: labels.yesterday, iso: addDays(today, -1) },
        ]
      : shortcuts === 'deadline'
        ? [1, 3, 6].map((n) => ({ label: labels.inMonths(n), iso: addMonths(today, n) }))
        : [];

  const pick = (iso: string) => (presentation === 'sheet' ? setPending(iso) : commit(iso));

  const submitTyped = () => {
    const iso = parseTypedDate(typed, labels.mask);
    if (!iso) return setTypedError(labels.invalid);
    // Out of the limits still fills the field, whose owner shows the error there (README: "com o erro no campo").
    commit(iso);
  };

  const startTyping = () => {
    setTyped(typedOf(presentation === 'sheet' ? pending : value, labels.mask));
    setTypedError(null);
    setTyping(true);
  };

  const typingField = (
    <div className={cx('mfp-field', typedError && 'mfp-field--error')}>
      <label className="mfp-field__label" htmlFor={`${fieldId}-typed`}>
        {label}
      </label>
      <input
        className="mfp-field__input"
        id={`${fieldId}-typed`}
        inputMode="numeric"
        placeholder={labels.mask}
        value={typed}
        aria-invalid={typedError ? true : undefined}
        aria-describedby={typedError ? `${fieldId}-typed-error` : undefined}
        ref={(node) => node?.focus()}
        onChange={(event) => {
          setTyped(event.target.value);
          setTypedError(null);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            submitTyped();
          }
        }}
      />
      {typedError ? (
        <p className="mfp-field__error" id={`${fieldId}-typed-error`} role="alert">
          <ErrorIcon />
          {typedError}
        </p>
      ) : null}
    </div>
  );

  const clearable = Boolean(clearLabel && value);
  const selected = presentation === 'sheet' ? pending : value;
  const calendarBody = (
    <>
      <Calendar selected={selected} today={today} min={min} max={max} locale={locale} labels={labels} onPick={pick} />
      {shortcutList.length > 0 || clearable ? (
        <div className="mfp-calendar__shortcuts">
          {shortcutList.map((shortcut) => (
            <Chip key={shortcut.label} selected={selected === shortcut.iso} disabled={!inLimits(shortcut.iso, min, max)} onClick={() => pick(shortcut.iso)}>
              {shortcut.label}
            </Chip>
          ))}
          {clearable ? <Chip onClick={() => commit('')}>{clearLabel}</Chip> : null}
        </div>
      ) : null}
      {note ? <p className="mfp-calendar__note">{note}</p> : null}
    </>
  );

  const relative = value && value === today ? labels.today : value && value === addDays(today, -1) ? labels.yesterday : null;
  const describedBy = error ? `${fieldId}-error` : help ? `${fieldId}-help` : undefined;

  const sheet =
    open && presentation === 'sheet'
      ? createPortal(
          <>
            <div className="mfp-scrim" style={{ zIndex: 39 }} onClick={() => close()} aria-hidden="true" />
            <section ref={sheetRef} className="mfp-sheet" style={{ zIndex: 40 }} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} onKeyDown={onSheetKey}>
              <div className="mfp-sheet__handle" aria-hidden="true" />
              <div className="mfp-sheet__header">
                <h2 className="mfp-sheet__title" id={titleId}>
                  {label}
                </h2>
                <button type="button" className="mfp-button mfp-button--text" onClick={() => (typing ? setTyping(false) : startTyping())}>
                  {typing ? labels.calendar : labels.typeDate}
                </button>
              </div>
              <div className="mfp-sheet__content">{typing ? typingField : <div className="mfp-calendar">{calendarBody}</div>}</div>
              <div className="mfp-sheet__actions">
                <button
                  type="button"
                  className="mfp-button mfp-button--primary mfp-button--lg"
                  disabled={!typing && !pending}
                  onClick={() => (typing ? submitTyped() : commit(pending))}
                >
                  {labels.use(pending && !typing ? fmt(locale, { day: 'numeric', month: 'long' }, pending) : typing ? typed || labels.mask : labels.choose)}
                </button>
              </div>
            </section>
          </>,
          document.body,
        )
      : null;

  return (
    <div ref={wrapRef} className={cx('mfp-field', Boolean(error) && 'mfp-field--error', className)} style={presentation === 'popover' ? { position: 'relative' } : undefined}>
      <span className="mfp-field__label" id={`${fieldId}-label`}>
        {label}
        {optionalLabel ? <span className="mfp-field__optional"> {optionalLabel}</span> : null}
      </span>
      <button
        ref={buttonRef}
        type="button"
        className="mfp-date-field__button"
        id={fieldId}
        data-value={value}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${fieldId}-label ${fieldId}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={() => (open ? close() : openPicker())}
      >
        <span className={cx('mfp-date-field__value', !value && 'mfp-date-field__value--empty')}>
          {value ? (
            relative ? (
              <>
                <span className="mfp-date-field__relative">{relative}</span> · {formatShortDate(value, locale)}
              </>
            ) : (
              formatShortDate(value, locale)
            )
          ) : (
            labels.choose
          )}
        </span>
        <CalendarIcon />
      </button>
      {error ? (
        <p className="mfp-field__error" id={`${fieldId}-error`} role="alert">
          <ErrorIcon />
          {error}
        </p>
      ) : help ? (
        <p className="mfp-field__help" id={`${fieldId}-help`}>
          {help}
        </p>
      ) : null}
      {open && presentation === 'popover' ? (
        <div
          className="mfp-date-popover"
          role="dialog"
          aria-label={label}
          style={{ position: 'absolute', top: 'calc(100% + 8px)', left: 0, zIndex: 40 }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.stopPropagation();
              close();
            }
          }}
        >
          {typing ? typingField : <div className="mfp-calendar">{calendarBody}</div>}
          <button type="button" className="mfp-button mfp-button--text mfp-button--sm" style={{ alignSelf: 'flex-end' }} onClick={() => (typing ? setTyping(false) : startTyping())}>
            {typing ? labels.calendar : labels.typeDate}
          </button>
        </div>
      ) : null}
      {sheet}
    </div>
  );
}
