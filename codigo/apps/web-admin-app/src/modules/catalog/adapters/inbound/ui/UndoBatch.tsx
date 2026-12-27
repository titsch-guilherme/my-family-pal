import { Banner, Button, Field } from '@mfp/ui';
import { useId, useState } from 'react';
import { failureText, t } from './texts.ts';
import { useUndoBatch } from './use-batches.ts';

/** RF-BKO-CATBASE-007: asks for the inverse batch, which has a preview of its own. */
export function UndoBatch({ batchId, title, onStarted }: { readonly batchId: string; readonly title: string; readonly onStarted: (undoBatchId: string) => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const undo = useUndoBatch();
  const missing = reason.trim() === '';
  const close = () => {
    if (undo.isPending) return;
    setOpen(false);
    setSubmitted(false);
    undo.reset();
  };
  return (
    <div className="mfp-inline-confirm mfp-inline-confirm--danger mfp-inline-confirm--end" onKeyDown={(event) => event.key === 'Escape' && close()}>
      <Button variant="outline" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => (open ? close() : setOpen(true))}>
        {t.opsBatch.undoBatch}
      </Button>
      {open ? (
        <div id={id} className="mfp-inline-confirm__panel" role="dialog" aria-label={title}>
          <p className="mfp-inline-confirm__title">{title}</p>
          <p className="mfp-inline-confirm__body">{t.opsBatch.undoBody}</p>
          <form
            noValidate
            className="admin-catalog__column"
            onSubmit={(event) => {
              event.preventDefault();
              setSubmitted(true);
              if (!missing && !undo.isPending) undo.mutate({ batchId, reason: reason.trim() }, { onSuccess: onStarted });
            }}
          >
            <Field
              // The operator has just opened the panel to fill this in.
              autoFocus
              label={t.ops.reason}
              maxLength={200}
              autoComplete="off"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              {...(submitted && missing ? { error: t.ops.reasonRequired } : {})}
            />
            {undo.error ? (
              <Banner tone="danger" role="alert">
                {failureText(undo.error)}
              </Banner>
            ) : null}
            <div className="mfp-inline-confirm__actions">
              <Button variant="text" disabled={undo.isPending} onClick={close}>
                {t.ops.cancel}
              </Button>
              <Button variant="danger" type="submit" busy={undo.isPending}>
                {t.opsBatch.undoConfirm}
              </Button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
