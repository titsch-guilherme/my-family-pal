// Confirmation, name and share dialogs of the family screens (decision 7 of 05-design/telas/identidade-e-familia.md:
// simple = title and one sentence; reinforced = alert icon, list of what changes, danger button with the verb).

import { Button, Dialog, Field, useSnackbar } from '@mfp/ui';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NAME_MAX_LENGTH, isValidName } from '../../../domain/family.ts';
import { AlertIcon, CheckIcon } from './icons.tsx';
import { problemCode } from './state.ts';
import { t } from './texts.ts';

export interface ConfirmSpec {
  readonly title: string;
  readonly body?: string;
  /** Reinforced confirmation (destructive). */
  readonly items?: ReadonlyArray<string>;
  readonly confirm: string;
  readonly cancel?: string;
  readonly tone?: 'primary' | 'danger';
  readonly onConfirm: () => Promise<unknown> | void;
}

export function ConfirmDialog(props: { readonly spec: ConfirmSpec | null; readonly onClose: () => void; readonly error?: ReactNode }) {
  const { spec, onClose } = props;
  const [busy, setBusy] = useState(false);
  if (!spec) return null;
  const danger = spec.tone === 'danger' || !!spec.items;
  return (
    <Dialog
      open
      title={spec.title}
      body={spec.body}
      onClose={onClose}
      dismissible={!busy}
      actions={
        <>
          <Button variant="text" onClick={onClose} disabled={busy}>
            {spec.cancel ?? t.common.cancel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            busy={busy}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await spec.onConfirm();
              } finally {
                setBusy(false);
              }
            }}
          >
            {spec.confirm}
          </Button>
        </>
      }
    >
      {spec.items ? (
        <>
          <span className="mfp-dialog__icon" style={{ color: 'var(--mfp-danger-fg)' }}>
            <AlertIcon />
          </span>
          <ul className="mfp-dialog__body" style={{ margin: 0, paddingInlineStart: 20 }}>
            {spec.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      ) : null}
      {props.error ? (
        <p className="mfp-field__error" role="alert" style={{ display: 'flex' }}>
          {props.error}
        </p>
      ) : null}
    </Dialog>
  );
}

export function NameDialog(props: {
  readonly open: boolean;
  readonly title: string;
  readonly initial: string;
  readonly help: (value: string) => string;
  readonly label?: string;
  readonly onSave: (name: string) => Promise<boolean>;
  readonly onClose: () => void;
  readonly error?: unknown;
}) {
  const [value, setValue] = useState(props.initial);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (props.open) setValue(props.initial);
  }, [props.open, props.initial]);
  const valid = isValidName(value);
  const code = problemCode(props.error);
  const save = async () => {
    if (!valid || busy) return;
    setBusy(true);
    const ok = await props.onSave(value);
    setBusy(false);
    if (ok) props.onClose();
  };
  return (
    <Dialog
      open={props.open}
      alert={false}
      title={props.title}
      onClose={props.onClose}
      dismissible={!busy}
      actions={
        <>
          <Button variant="text" onClick={props.onClose} disabled={busy}>
            {t.common.cancel}
          </Button>
          <Button busy={busy} disabled={!valid || busy} onClick={() => void save()}>
            {t.common.save}
          </Button>
        </>
      }
    >
      <Field
        label={props.label ?? t.common.nameLabel}
        value={value}
        maxLength={NAME_MAX_LENGTH}
        onChange={(event) => setValue(event.target.value)}
        help={props.help(value.trim() || '…')}
        error={code ? (code === 'invalid-name' ? t.common.nameInvalid : t.common.network) : undefined}
        enterKeyHint="done"
        // Field "Envio pelo teclado": Enter saves, like the dialog's main button; an invalid name sends nothing.
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
          event.preventDefault();
          void save();
        }}
        data-autofocus
      />
    </Dialog>
  );
}

/**
 * Web-app share (RF-IDF-CONVITE-015): the browser has no system share sheet for the app, so the link is copied.
 * "✓ Link copiado" for 2 s, a Snackbar and an announcement; on failure the field shows how to copy by hand.
 */
export function ShareInviteDialog(props: {
  readonly open: boolean;
  readonly name: string;
  readonly url: string | null;
  readonly validityDays?: number;
  readonly title?: string;
  readonly onClose: () => void;
}) {
  const snackbar = useSnackbar();
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    if (!props.url) return;
    try {
      await navigator.clipboard.writeText(props.url);
      setFailed(false);
      setCopied(true);
      snackbar({ text: t.share.copiedSnack(props.name) });
    } catch {
      setFailed(true);
      input.current?.select();
    }
  };
  return (
    <Dialog
      open={props.open}
      alert={false}
      title={props.title ?? t.share.title}
      body={props.url ? t.share.body(props.name, props.validityDays ?? 7) : t.share.unknownLink}
      onClose={props.onClose}
      actions={
        <>
          <Button variant="text" onClick={props.onClose}>
            {t.common.close}
          </Button>
          {props.url ? (
            <Button onClick={() => void copy()} aria-live="polite" icon={copied ? <CheckIcon /> : undefined}>
              {copied ? t.share.copied : t.share.copy}
            </Button>
          ) : null}
        </>
      }
    >
      {props.url ? (
        <Field
          ref={input}
          label={t.share.linkLabel}
          value={props.url}
          readOnly
          onFocus={(event) => event.currentTarget.select()}
          error={failed ? t.share.copyFailed : undefined}
        />
      ) : null}
    </Dialog>
  );
}
