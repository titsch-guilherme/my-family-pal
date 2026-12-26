import { Banner, Button, Dialog, Field } from '@mfp/ui';
import { useId, useState } from 'react';
import { t } from './texts.ts';

export interface ReasonDialogProps {
  readonly title: string;
  readonly body: string;
  readonly confirm: string;
  readonly danger?: boolean;
  readonly busy: boolean;
  readonly error: string | null;
  readonly onConfirm: (reason: string) => void;
  readonly onClose: () => void;
}

/** A change that only asks why. */
export function ReasonDialog({ title, body, confirm, danger = false, busy, error, onConfirm, onClose }: ReasonDialogProps) {
  const formId = useId();
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const missing = reason.trim() === '';
  return (
    <Dialog
      open
      alert={danger}
      dismissible={!busy}
      title={title}
      body={body}
      onClose={onClose}
      actions={
        <>
          <Button variant="text" disabled={busy} onClick={onClose}>
            {t.ops.cancel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} type="submit" form={formId} busy={busy}>
            {confirm}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        className="admin-catalog__column"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
          if (!missing && !busy) onConfirm(reason.trim());
        }}
      >
        <Field label={t.ops.reason} maxLength={200} autoComplete="off" value={reason} onChange={(e) => setReason(e.target.value)} {...(submitted && missing ? { error: t.ops.reasonRequired } : {})} />
        {error ? (
          <Banner tone="danger" role="alert">
            {error}
          </Banner>
        ) : null}
      </form>
    </Dialog>
  );
}
