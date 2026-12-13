// Sheet, Dialog and Snackbar over the `mfp-*` classes (05-design/design-system/componentes/3-aprovado/{Sheet,Snackbar}).

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
  </svg>
);

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Modal behaviour shared by Sheet and Dialog: focus inside, Tab trapped, Esc closes, focus returns on close. */
const useModal = (open: boolean, onClose: () => void, dismissible: boolean) => {
  const ref = useRef<HTMLElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    const node = ref.current;
    const first = node?.querySelector<HTMLElement>('[data-autofocus]') ?? node?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? node)?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dismissible) {
        event.stopPropagation();
        close.current();
      }
      if (event.key === 'Tab' && node) {
        const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)];
        if (items.length === 0) return;
        const [head, tail] = [items[0], items[items.length - 1]];
        if (event.shiftKey && document.activeElement === head) {
          event.preventDefault();
          tail?.focus();
        } else if (!event.shiftKey && document.activeElement === tail) {
          event.preventDefault();
          head?.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open, dismissible]);
  return ref;
};

const portal = (node: ReactNode) => (typeof document === 'undefined' ? node : createPortal(node, document.body));

export interface SheetProps {
  readonly open: boolean;
  readonly title: ReactNode;
  readonly onClose: () => void;
  readonly children?: ReactNode;
  /** Buttons, stacked (primary first). */
  readonly actions?: ReactNode;
  /** Side panel (expanded width). */
  readonly side?: boolean;
  readonly closeLabel?: string;
  /** False while a destructive action is running. */
  readonly dismissible?: boolean;
  /** Decorative illustration above the title (a question sheet, e.g. asking for the notice permission). */
  readonly illustration?: ReactNode;
}

export function Sheet({ open, title, onClose, children, actions, side, closeLabel = 'Fechar', dismissible = true, illustration }: SheetProps) {
  const titleId = useId();
  const ref = useModal(open, onClose, dismissible);
  if (!open) return null;
  return portal(
    <>
      <div className="mfp-scrim" style={{ zIndex: 29 }} onClick={dismissible ? onClose : undefined} aria-hidden="true" />
      <section
        ref={ref}
        className={cx('mfp-sheet', side && 'mfp-sheet--side')}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        {side ? null : <div className="mfp-sheet__handle" aria-hidden="true" />}
        {illustration ? <div className="mfp-sheet__illustration">{illustration}</div> : null}
        <div className={illustration ? 'mfp-sheet__header mfp-sheet__header--centered' : 'mfp-sheet__header'}>
          <h2 className="mfp-sheet__title" id={titleId}>
            {title}
          </h2>
          <button type="button" className="mfp-icon-button" aria-label={closeLabel} onClick={onClose} disabled={!dismissible}>
            <CloseIcon />
          </button>
        </div>
        {children}
        {actions ? <div className="mfp-sheet__actions">{actions}</div> : null}
      </section>
    </>,
  );
}

export interface DialogProps {
  readonly open: boolean;
  readonly title: ReactNode;
  readonly body?: ReactNode;
  readonly onClose: () => void;
  /** Buttons, right aligned (cancel first, confirm last). */
  readonly actions: ReactNode;
  /** Confirmation: `role="alertdialog"`. */
  readonly alert?: boolean;
  readonly dismissible?: boolean;
  /** Reinforced (destructive) confirmation: alert icon in the danger color above the title. */
  readonly danger?: boolean;
  /** What changes, one item per line (`mfp-dialog__consequences`), after the body. */
  readonly consequences?: ReadonlyArray<ReactNode>;
  /** Extra class on `.mfp-dialog`, for a screen-specific width (e.g. the share dialog). */
  readonly className?: string;
  readonly children?: ReactNode;
}

export function Dialog({ open, title, body, onClose, actions, alert = true, dismissible = true, danger, consequences, className, children }: DialogProps) {
  const titleId = useId();
  const bodyId = useId();
  const ref = useModal(open, onClose, dismissible);
  if (!open) return null;
  return portal(
    <div className="mfp-scrim" style={{ zIndex: 30, display: 'grid', placeItems: 'center' }} onClick={(e) => e.target === e.currentTarget && dismissible && onClose()}>
      <section
        ref={ref}
        className={className ? `mfp-dialog ${className}` : 'mfp-dialog'}
        role={alert ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={body ? bodyId : undefined}
        tabIndex={-1}
      >
        {danger ? (
          <svg className="mfp-dialog__icon" style={{ color: 'var(--mfp-danger-fg)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3 2 21h20z" />
            <path d="M12 10v5M12 18v.5" />
          </svg>
        ) : null}
        <h2 className="mfp-dialog__title" id={titleId}>
          {title}
        </h2>
        {body ? (
          <p className="mfp-dialog__body" id={bodyId}>
            {body}
          </p>
        ) : null}
        {consequences ? (
          <ul className="mfp-dialog__consequences">
            {consequences.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        ) : null}
        {children}
        <div className="mfp-dialog__actions">{actions}</div>
      </section>
    </div>,
  );
}

export interface SnackbarMessage {
  readonly text: string;
  readonly tone?: 'status' | 'error';
  readonly action?: { readonly label: string; readonly onAction: () => void };
  /** Milliseconds; 0 keeps it until closed. Default 4000 (6000 with action). */
  readonly duration?: number;
}

export interface SnackbarProps extends SnackbarMessage {
  readonly onClose: () => void;
  readonly closeLabel?: string;
  /** Shows the close button: only the error snackbar (with "Tentar de novo") has one; the others dismiss themselves (approved component). */
  readonly closable?: boolean;
}

/** Inverse surface; `role="status"` (polite) or `role="alert"` for errors. Never steals focus. */
export function Snackbar({ text, tone = 'status', action, onClose, closeLabel = 'Fechar', closable = false }: SnackbarProps) {
  return (
    <div className="mfp-snackbar" role={tone === 'error' ? 'alert' : 'status'}>
      <span className="mfp-snackbar__text">{text}</span>
      {action ? (
        <button
          type="button"
          className="mfp-snackbar__action"
          onClick={() => {
            action.onAction();
            onClose();
          }}
        >
          {action.label}
        </button>
      ) : null}
      {closable ? (
        <button type="button" className="mfp-icon-button mfp-snackbar__close" aria-label={closeLabel} onClick={onClose}>
          <CloseIcon />
        </button>
      ) : null}
    </div>
  );
}

type Show = (message: SnackbarMessage) => void;
const SnackbarContext = createContext<Show | null>(null);

/** One snackbar at a time; a new one replaces the current. */
export function SnackbarProvider({ children, closeLabel }: { readonly children: ReactNode; readonly closeLabel?: string }) {
  const [current, setCurrent] = useState<(SnackbarMessage & { key: number }) | null>(null);
  const show = useCallback<Show>((message) => setCurrent({ ...message, key: Date.now() }), []);
  useEffect(() => {
    if (!current) return undefined;
    const duration = current.duration ?? (current.action ? 6000 : 4000);
    if (duration === 0) return undefined;
    const timer = setTimeout(() => setCurrent(null), duration);
    return () => clearTimeout(timer);
  }, [current]);
  const value = useMemo(() => show, [show]);
  return (
    <SnackbarContext.Provider value={value}>
      {children}
      <div className="mfp-snackbar-host">{current ? <Snackbar {...current} key={current.key} closable={current.tone === 'error'} onClose={() => setCurrent(null)} {...(closeLabel ? { closeLabel } : {})} /> : null}</div>
    </SnackbarContext.Provider>
  );
}

/** Shows a snackbar; outside a provider it is a no-op (standalone pages, tests). */
export const useSnackbar = (): Show => useContext(SnackbarContext) ?? noop;
const noop: Show = () => undefined;
