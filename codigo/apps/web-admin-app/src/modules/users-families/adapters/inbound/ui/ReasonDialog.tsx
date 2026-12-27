import { Banner, Button, Dialog, Field, SelectField } from '@mfp/ui';
import { useId, useState, type FormEvent } from 'react';
import { REASON_KINDS, REASON_TEXT_LIMIT, type Reason, type ReasonKind } from '../../../domain/reason.ts';
import { t } from './texts.ts';

const REASON = {
  support: 'reasonSupport',
  privacy: 'reasonPrivacy',
  abuse: 'reasonAbuse',
  'data-correction': 'reasonDataCorrection',
  other: 'reasonOther',
} as const satisfies Record<ReasonKind, string>;
export const reasonName = (kind: ReasonKind): string => t.ops[REASON[kind]];

/** Asks why before something that goes to the audit trail. `initial`: the reason already given for the same family. */
export function ReasonDialog(props: {
  readonly title: string;
  readonly body: string;
  readonly confirm: string;
  readonly initial?: Reason | null;
  readonly busy?: boolean;
  readonly failed?: boolean;
  readonly onGive: (reason: Reason) => void;
  readonly onClose: () => void;
}) {
  const formId = useId();
  const [kind, setKind] = useState<ReasonKind>(props.initial?.kind ?? 'support');
  const [typed, setTyped] = useState(props.initial?.text ?? '');
  const [submitted, setSubmitted] = useState(false);
  const text = typed.trim();
  // What was confirmed is already on its way: closing would hide that it happened.
  const close = () => {
    if (!props.busy) props.onClose();
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (text) props.onGive({ kind, text });
  };
  return (
    <Dialog
      open
      alert={false}
      title={props.title}
      body={props.body}
      onClose={close}
      actions={
        <>
          <Button variant="text" disabled={props.busy ?? false} onClick={close}>
            {t.ops.cancel}
          </Button>
          <Button type="submit" form={formId} busy={props.busy ?? false}>
            {props.confirm}
          </Button>
        </>
      }
    >
      <form id={formId} noValidate className="admin-reason" onSubmit={submit}>
        <SelectField
          label={t.ops.reasonType}
          options={REASON_KINDS.map((value) => ({ value, label: reasonName(value) }))}
          value={kind}
          onChange={(event) => setKind(event.target.value as ReasonKind)}
        />
        <Field
          label={t.ops.reason}
          maxLength={REASON_TEXT_LIMIT}
          autoComplete="off"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          {...(submitted && !text ? { error: t.ops.reasonRequired } : {})}
        />
        {props.failed ? (
          <div role="alert">
            <Banner tone="danger">{t.ops.actionFailed}</Banner>
          </div>
        ) : null}
      </form>
    </Dialog>
  );
}
