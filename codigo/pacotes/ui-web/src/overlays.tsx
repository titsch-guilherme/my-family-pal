// Sheet, Dialog and Snackbar over the `mfp-*` classes (05-design/design-system/componentes/3-aprovado/{Sheet,Snackbar}).

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type SyntheticEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { isTextField, useKeyboardOpen } from './keyboard.ts';
import { useSheetDrag } from './sheet-drag.ts';

const cx = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
  </svg>
);

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Open overlays, the last one on top: only that one answers to Esc and Tab (a question over a Sheet). */
const stack: HTMLElement[] = [];

const follows = (node: Element, other: Element | null): boolean =>
  other !== null && (node.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

/**
 * Modal behaviour shared by Sheet, Dialog and full-screen overlays: focus inside, Tab trapped, Esc closes when
 * `dismissible`, focus returns on close. Focus starts at `[data-autofocus]`, or at the first control.
 */
export const useModal = <T extends HTMLElement = HTMLElement>(open: boolean, onClose: () => void, dismissible: boolean) => {
  const ref = useRef<T>(null);
  // Read when the key arrives: an action that starts being sent must not move the focus.
  const latest = useRef({ onClose, dismissible });
  latest.current = { onClose, dismissible };
  useEffect(() => {
    const node = ref.current;
    if (!open || !node) return undefined;
    const previous = document.activeElement as HTMLElement | null;
    stack.push(node);
    (node.querySelector<HTMLElement>('[data-autofocus]') ?? node.querySelector<HTMLElement>(FOCUSABLE) ?? node).focus();
    const onKey = (event: KeyboardEvent) => {
      if (stack.at(-1) !== node) return;
      if (event.key === 'Escape' && latest.current.dismissible) {
        event.stopImmediatePropagation();
        latest.current.onClose();
      }
      if (event.key === 'Tab') {
        const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)];
        if (items.length === 0) return;
        const [head, tail] = [items[0], items[items.length - 1]];
        const active = document.activeElement;
        // Focus may be on a title (`tabindex="-1"`) before the first control or after the last one.
        if (event.shiftKey && (active === head || follows(active ?? node, head ?? null))) {
          event.preventDefault();
          tail?.focus();
        } else if (!event.shiftKey && (active === tail || follows(tail ?? node, active))) {
          event.preventDefault();
          head?.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      stack.splice(stack.indexOf(node), 1);
      previous?.focus?.();
    };
  }, [open]);
  return ref;
};

const portal = (node: ReactNode) => (typeof document === 'undefined' ? node : createPortal(node, document.body));

/** Texts of the question asked before discarding what was changed in a Sheet (RN-APP-TELA-006). */
export interface SheetTexts {
  readonly discardTitle: string;
  readonly keepEditing: string;
  readonly discard: string;
}

const SheetTextsContext = createContext<SheetTexts>({
  discardTitle: 'Descartar o que você mudou?',
  keepEditing: 'Continuar editando',
  discard: 'Descartar',
});

/** The app passes the texts in the language of the interface once, above every screen. */
export const SheetTextsProvider = SheetTextsContext.Provider;

type ValueControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/** Controls that hold a choice. Icon buttons that toggle (favorite) act at once, and tabs only switch what is shown. */
const CHOICE = 'select, input[type="checkbox"], input[type="radio"], [role="radio"], .mfp-chip[aria-pressed], .mfp-segmented__item[aria-pressed], .mfp-date-field__button';

const choiceOf = (target: EventTarget): Element | null => {
  if (!(target instanceof Element)) return null;
  const found = target.closest(CHOICE) ?? target.closest('label')?.control ?? null;
  return found?.matches(CHOICE) ? found : null;
};

/** The options of a single choice change together: leaving one and coming back has to read as no change. */
const withItsGroup = (choice: Element): Element[] => {
  if (choice instanceof HTMLInputElement && choice.type === 'radio') {
    const all = [...(choice.closest('.mfp-sheet') ?? document).querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    return all.filter((other) => other === choice || (choice.name !== '' && other.name === choice.name));
  }
  if (choice.getAttribute('role') === 'radio') return [...(choice.closest('[role="radiogroup"]')?.querySelectorAll('[role="radio"]') ?? [choice])];
  return [choice];
};

const valueOf = (control: Element): string => {
  if (control instanceof HTMLInputElement && (control.type === 'checkbox' || control.type === 'radio')) return String(control.checked);
  if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement) return control.value;
  if (control.matches('.mfp-date-field__button')) return control.getAttribute('data-value') ?? '';
  return control.getAttribute('aria-checked') ?? control.getAttribute('aria-pressed') ?? '';
};

/**
 * Something changed and not saved (RN-APP-TELA-006): a text field or a choice (option, checkbox, date) whose value is no
 * longer the one it had when the person first reached it. Search fields do not count, nor does a control that went back
 * to its first value.
 */
const useChanges = (open: boolean) => {
  const initial = useRef(new Map<Element, string>());
  useEffect(() => {
    if (!open) initial.current.clear();
  }, [open]);
  const remember = (control: Element) => {
    if (!initial.current.has(control)) initial.current.set(control, valueOf(control));
  };
  const reach = (event: SyntheticEvent) => {
    const field = event.target as Element;
    const choice = choiceOf(field);
    if (choice) withItsGroup(choice).forEach(remember);
    else if (event.type === 'focus' && isTextField(field) && 'value' in field && (field as ValueControl).type !== 'search') remember(field);
  };
  return {
    // Before the change: the press (Safari does not focus buttons and checkboxes) or the focus that leads to it.
    handlers: { onFocusCapture: reach, onPointerDownCapture: reach },
    hasChanged: () => [...initial.current].some(([control, value]) => control.isConnected && valueOf(control) !== value),
  };
};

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
  /**
   * Closing would lose something: asks before discarding. By default the Sheet finds out by itself when a text field
   * or a choice in it changed; pass `false` when each change is saved as it is made, or the screen's own answer when
   * something else counts (a row added or removed).
   */
  readonly unsaved?: boolean;
  /** Decorative illustration above the title (a question sheet, e.g. asking for the notice permission). */
  readonly illustration?: ReactNode;
}

export function Sheet({ open, title, onClose, children, actions, side, closeLabel = 'Fechar', dismissible = true, unsaved, illustration }: SheetProps) {
  const titleId = useId();
  const [asking, setAsking] = useState(false);
  const { handlers, hasChanged } = useChanges(open);
  /** True when the sheet closes; false when it stays (an action is being sent, or the person has to answer first). */
  const requestClose = () => {
    if (!dismissible) return false;
    if (unsaved ?? hasChanged()) {
      setAsking(true);
      return false;
    }
    onClose();
    return true;
  };
  const ref = useModal(open, requestClose, dismissible);
  useSheetDrag(ref, { enabled: open && !side && dismissible, onClose: requestClose });
  useKeyboardOpen();
  useEffect(() => {
    if (!open) setAsking(false);
  }, [open]);
  if (!open) return null;
  return portal(
    <>
      <div className="mfp-scrim" style={{ zIndex: 29 }} onClick={requestClose} aria-hidden="true" />
      <section
        ref={ref}
        className={cx('mfp-sheet', side && 'mfp-sheet--side')}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        {...handlers}
      >
        {side ? null : <div className="mfp-sheet__handle" aria-hidden="true" />}
        {illustration ? <div className="mfp-sheet__illustration">{illustration}</div> : null}
        <div className={illustration ? 'mfp-sheet__header mfp-sheet__header--centered' : 'mfp-sheet__header'}>
          <h2 className="mfp-sheet__title" id={titleId}>
            {title}
          </h2>
          <button type="button" className="mfp-icon-button" aria-label={closeLabel} onClick={requestClose} disabled={!dismissible}>
            <CloseIcon />
          </button>
        </div>
        <div className="mfp-sheet__content">{children}</div>
        {actions ? <div className="mfp-sheet__actions">{actions}</div> : null}
      </section>
      <DiscardDialog
        open={asking}
        onKeep={() => setAsking(false)}
        onDiscard={() => {
          setAsking(false);
          onClose();
        }}
      />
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
  /** False when a tap outside must not count as an answer; Esc still closes. */
  readonly closesOutside?: boolean;
  /** Reinforced (destructive) confirmation: alert icon in the danger color above the title. */
  readonly danger?: boolean;
  /** What changes, one item per line (`mfp-dialog__consequences`), after the body. */
  readonly consequences?: ReadonlyArray<ReactNode>;
  /** Extra class on `.mfp-dialog`, for a screen-specific width (e.g. the share dialog). */
  readonly className?: string;
  readonly children?: ReactNode;
}

/**
 * The row of actions sticks to the bottom of a dialog that scrolls: its height, which changes with the font and with the
 * line breaks, keeps the control in focus above it. A row taller than half of the dialog leaves no room to read, so it
 * scrolls with the text (`data-actions-flow`).
 */
const useStickyActions = (open: boolean, dialog: { readonly current: HTMLElement | null }) => {
  const actions = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const [node, row] = [dialog.current, actions.current];
    if (!open || !node || !row) return undefined;
    const measure = () => {
      node.style.setProperty('--mfp-dialog-actions', `${row.offsetHeight}px`);
      node.toggleAttribute('data-actions-flow', row.offsetHeight * 2 > node.clientHeight && node.scrollHeight > node.clientHeight);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    observer.observe(row);
    return () => observer.disconnect();
  }, [open, dialog]);
  return actions;
};

export function Dialog({ open, title, body, onClose, actions, alert = true, dismissible = true, closesOutside = true, danger, consequences, className, children }: DialogProps) {
  const titleId = useId();
  const bodyId = useId();
  const ref = useModal(open, onClose, dismissible);
  const actionsRef = useStickyActions(open, ref);
  if (!open) return null;
  return portal(
    <div className="mfp-scrim" style={{ zIndex: 30, display: 'grid', placeItems: 'center' }} onClick={(e) => e.target === e.currentTarget && dismissible && closesOutside && onClose()}>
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
        <div className="mfp-dialog__actions" ref={actionsRef}>
          {actions}
        </div>
      </section>
    </div>,
  );
}

/** The question asked before leaving what was changed and not saved (RN-APP-TELA-006); its texts come from `SheetTextsProvider`. */
export function DiscardDialog({ open, onKeep, onDiscard }: { readonly open: boolean; readonly onKeep: () => void; readonly onDiscard: () => void }) {
  const texts = useContext(SheetTextsContext);
  return (
    <Dialog
      open={open}
      title={texts.discardTitle}
      onClose={onKeep}
      actions={
        <>
          <button type="button" className="mfp-button mfp-button--text" data-autofocus onClick={onKeep}>
            {texts.keepEditing}
          </button>
          <button type="button" className="mfp-button mfp-button--danger" onClick={onDiscard}>
            {texts.discard}
          </button>
        </>
      }
    />
  );
}

export interface SnackbarMessage {
  readonly text: string;
  readonly tone?: 'status' | 'error';
  readonly action?: { readonly label: string; readonly onAction: () => void };
  /** Milliseconds; 0 keeps it until closed. Default 4000 (6000 with action). */
  readonly duration?: number;
  /** Set when the message has its own height in the prototype, whatever screen it shows on (`data-message` on the host). */
  readonly message?: 'navigation-order';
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
      <div className="mfp-snackbar-host" data-message={current?.message}>{current ? <Snackbar {...current} key={current.key} closable={current.tone === 'error'} onClose={() => setCurrent(null)} {...(closeLabel ? { closeLabel } : {})} /> : null}</div>
    </SnackbarContext.Provider>
  );
}

/** Shows a snackbar; outside a provider it is a no-op (standalone pages, tests). */
export const useSnackbar = (): Show => useContext(SnackbarContext) ?? noop;
const noop: Show = () => undefined;
