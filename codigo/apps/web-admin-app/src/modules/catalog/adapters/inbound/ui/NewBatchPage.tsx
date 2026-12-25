import { Banner, Button, Card, Field, SelectField } from '@mfp/ui';
import { useId, useState, type DragEvent } from 'react';
import { Navigate, useLocation, useNavigate, useNavigationType } from 'react-router';
import { useCatalogDependencies } from '../../../di/catalog-dependencies.tsx';
import { TEMPLATES, templateFile, type Template } from '../../../domain/batch-template.ts';
import { fileProblem } from '../../../domain/catalog-batch.ts';
import { BatchesHeader } from './BatchesHeader.tsx';
import { failureTitle, templateName } from './batch-text.ts';
import { failureText, numberText, t } from './texts.ts';
import { saveFile } from './use-base-catalog.ts';
import { useSendBatch } from './use-batches.ts';

const KB = 1024;

/** The reason of the batch whose preview expired, to send the same file again. */
export interface NewBatchState {
  readonly reason: string;
}

const downloadTemplate = (template: Template): void => {
  const { fileName, content } = templateFile(template);
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  saveFile({ url, fileName });
  setTimeout(() => URL.revokeObjectURL(url));
};

function FilePicker(props: { readonly file: File | null; readonly error: string | null; readonly disabled: boolean; readonly onPick: (file: File) => void }) {
  const { file, error, disabled, onPick } = props;
  const id = useId();
  const [over, setOver] = useState(false);
  const drag = (event: DragEvent, inside: boolean) => {
    event.preventDefault();
    setOver(inside && !disabled);
  };
  return (
    <div className={error ? 'mfp-field mfp-field--error' : 'mfp-field'}>
      <label
        className={over ? 'mfp-card mfp-card--filled admin-batch__drop admin-batch__drop--over' : 'mfp-card mfp-card--filled admin-batch__drop'}
        onDragOver={(event) => drag(event, true)}
        onDragLeave={(event) => drag(event, false)}
        onDrop={(event) => {
          drag(event, false);
          const dropped = event.dataTransfer.files[0];
          if (dropped && !disabled) onPick(dropped);
        }}
      >
        <b>{file ? t.opsBatch.fileChosen(file.name, numberText(Math.max(1, Math.ceil(file.size / KB)))) : t.opsBatch.dropFile}</b>
        <span className="mfp-text-body-sm mfp-text-secondary">{t.opsBatch.dropHelp}</span>
        <input
          type="file"
          className="mfp-visually-hidden"
          accept=".csv,.jsonl,.ndjson"
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id : undefined}
          onChange={(event) => {
            const picked = event.target.files?.[0];
            // The same file, corrected, can be picked again.
            event.target.value = '';
            if (picked) onPick(picked);
          }}
        />
      </label>
      {error ? (
        <p className="mfp-field__error" id={id} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function NewBatchForm() {
  const navigate = useNavigate();
  // Only when the operator came from the expired batch: a page opened again starts empty.
  const cameHere = useNavigationType() === 'PUSH';
  const before = useLocation().state as NewBatchState | null;
  const [template, setTemplate] = useState<Template>('nutrients');
  const [file, setFile] = useState<File | null>(null);
  const [reason, setReason] = useState((cameHere && before?.reason) || '');
  const [submitted, setSubmitted] = useState(false);
  const send = useSendBatch();

  const problem = file ? fileProblem(file) : null;
  const fileError = problem ? failureTitle({ code: problem, column: null }) : submitted && !file ? t.opsBatch.fileRequired : null;
  const missingReason = reason.trim() === '';

  return (
    <Card className="admin-batch__narrow" titleAs="h2" title={t.opsBatch.newBatch}>
      <form
        noValidate
        className="admin-catalog__column admin-catalog__form"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
          if (!file || problem || missingReason || send.isPending) return;
          send.mutate({ file, reason: reason.trim() }, { onSuccess: (batchId) => navigate(`../${batchId}`, { replace: true }) });
        }}
      >
        <SelectField
          label={t.opsBatch.fileTemplate}
          value={template}
          onChange={(event) => setTemplate(event.target.value as Template)}
          options={TEMPLATES.map((value) => ({ value, label: templateName(value) }))}
          help={
            <>
              {t.opsBatch.templateHelp}{' '}
              <button type="button" className="admin-batch__link" onClick={() => downloadTemplate(template)}>
                {t.opsBatch.downloadTemplate}
              </button>
            </>
          }
        />
        <FilePicker
          file={file}
          error={fileError}
          disabled={send.isPending}
          onPick={(picked) => {
            send.reset();
            setFile(picked);
          }}
        />
        <Field label={t.ops.reason} maxLength={200} autoComplete="off" value={reason} onChange={(event) => setReason(event.target.value)} {...(submitted && missingReason ? { error: t.ops.reasonRequired } : {})} />
        {send.error ? (
          <Banner tone="danger" role="alert">
            {failureText(send.error)}
          </Banner>
        ) : null}
        <div className="admin-catalog__row admin-catalog__row--end">
          <Button variant="text" disabled={send.isPending} onClick={() => navigate('..', { relative: 'path' })}>
            {t.ops.cancel}
          </Button>
          <Button type="submit" busy={send.isPending}>
            {send.isPending ? t.opsBatch.uploading : t.opsBatch.submit}
          </Button>
        </div>
      </form>
    </Card>
  );
}

/** RF-BKO-CATBASE-002. */
export function NewBatchPage() {
  const { canChange } = useCatalogDependencies();
  if (!canChange) return <Navigate to=".." relative="path" replace />;
  return (
    <>
      <BatchesHeader />
      <NewBatchForm />
    </>
  );
}
