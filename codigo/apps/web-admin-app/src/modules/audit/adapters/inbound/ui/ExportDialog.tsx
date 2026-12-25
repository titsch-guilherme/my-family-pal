import { Banner, Button, Dialog, Field, SelectField } from '@mfp/ui';
import { useId, useState, type FormEvent } from 'react';
import type { Reason, ReasonKind } from '../../../domain/audit-trail.ts';
import { t } from './texts.ts';

export interface ExportDialogProps {
  readonly count: string;
  readonly filter: string;
  readonly busy: boolean;
  readonly error: string | null;
  readonly onExport: (reason: Reason) => void;
  readonly onClose: () => void;
}

export function ExportDialog({ count, filter, busy, error, onExport, onClose }: ExportDialogProps) {
  const formId = useId();
  const [kind, setKind] = useState<ReasonKind>('other');
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const text = reason.trim();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (text && !busy) onExport({ kind, text });
  };

  return (
    <Dialog
      open
      alert={false}
      dismissible={!busy}
      title={t.opsAudit.exportTitle}
      body={t.opsAudit.exportBody(count, filter)}
      onClose={onClose}
      actions={
        <>
          <Button variant="text" disabled={busy} onClick={onClose}>
            {t.ops.cancel}
          </Button>
          <Button type="submit" form={formId} busy={busy}>
            {t.opsAudit.exportCsv}
          </Button>
        </>
      }
    >
      <form id={formId} noValidate className="admin-audit__form" onSubmit={submit}>
        <SelectField
          label={t.ops.reasonType}
          value={kind}
          onChange={(e) => setKind(e.target.value as ReasonKind)}
          options={[
            { value: 'other', label: t.ops.reasonOther },
            { value: 'support', label: t.ops.reasonSupport },
            { value: 'privacy', label: t.ops.reasonPrivacy },
            { value: 'abuse', label: t.ops.reasonAbuse },
            { value: 'data-correction', label: t.ops.reasonDataCorrection },
          ]}
        />
        <Field label={t.ops.reason} maxLength={200} autoComplete="off" value={reason} onChange={(e) => setReason(e.target.value)} {...(submitted && !text ? { error: t.ops.reasonRequired } : {})} />
        {error ? (
          <Banner tone="danger" role="alert">
            {error}
          </Banner>
        ) : null}
      </form>
    </Dialog>
  );
}
