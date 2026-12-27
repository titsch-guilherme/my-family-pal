import { addDays, Banner, Button, Checkbox, DateField, Dialog, Field, SelectField } from '@mfp/ui';
import { useId, useState, type FormEvent } from 'react';
import type { FamilyAction, FamilyCap, OpenFamily, PauseTarget } from '../../../domain/family-assistant.ts';
import { inRange, type ReasonKind } from '../../../domain/settings.ts';
import { cents, nearDay, parseSetting } from './format.ts';
import { PasskeyNote } from './PasskeyNote.tsx';
import { t } from './texts.ts';

/** What the operator chose to do. `targets`: who the action may be about; `untilOf` says until when each one is paused. */
export type FamilyRequest =
  | { readonly type: 'set-cap'; readonly cap: FamilyCap }
  | { readonly type: 'remove-cap'; readonly cap: FamilyCap }
  | { readonly type: 'pause'; readonly targets: readonly PauseTarget[]; readonly chosen: PauseTarget }
  | { readonly type: 'resume'; readonly targets: readonly (PauseTarget & { readonly until: string | null })[] };

const targetKey = ({ user }: PauseTarget): string => user?.userId ?? 'family';

/** Days are those of the API, in UTC: "tomorrow" is after today in both. */
const tomorrow = (): string => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  const utc = now.toISOString().slice(0, 10);
  return addDays(local > utc ? local : utc, 1);
};

const resumeBody = ({ user, until }: PauseTarget & { readonly until: string | null }): string => {
  if (user) return t.opsFamily.resumeBodyPerson(user.name);
  return until ? t.opsFamily.resumeBodyFamilyUntil(nearDay(until)) : t.opsFamily.resumeBodyFamily;
};

function Until(props: { readonly value: string; readonly onChange: (value: string) => void }) {
  const first = tomorrow();
  const d = t.datePicker;
  return (
    <DateField
      {...props}
      label={t.ops.until}
      optionalLabel={t.common.optional}
      today={addDays(first, -1)}
      min={first}
      shortcuts="none"
      labels={{
        choose: t.ops.noEndDate,
        today: d.today,
        yesterday: d.yesterday,
        inMonths: (count) => (count === 1 ? d.inOneMonth : d.inMonths(count)),
        use: d.use,
        previousMonth: d.previousMonth,
        nextMonth: d.nextMonth,
        previousYear: d.previousYear,
        nextYear: d.nextYear,
        chooseMonth: d.chooseMonth,
        typeDate: d.typeDate,
        calendar: d.calendar,
        mask: d.mask,
        invalid: d.invalid,
        dayToday: d.dayToday,
        noteMin: d.noteFutureOnly,
      }}
    />
  );
}

export interface FamilyActionDialogProps {
  readonly family: OpenFamily;
  readonly request: FamilyRequest;
  readonly busy: boolean;
  readonly error: string | null;
  readonly onConfirm: (action: FamilyAction) => void;
  readonly onClose: () => void;
}

/** One dialog per action of the prototype FichaFamilia; the reason starts as the one that opened the record (RN-BKO-ACAO-001). */
export function FamilyActionDialog({ family, request, busy, error, onConfirm, onClose }: FamilyActionDialogProps) {
  const formId = useId();
  const [category, setCategory] = useState<ReasonKind>(family.reason.category);
  const [text, setText] = useState(family.reason.text);
  const [cap, setCap] = useState(request.type === 'set-cap' ? cents(request.cap.capUsd) : '');
  const [until, setUntil] = useState(request.type === 'set-cap' ? (request.cap.exception?.until ?? '') : '');
  const [who, setWho] = useState(request.type === 'pause' ? targetKey(request.chosen) : request.type === 'resume' ? targetKey(request.targets[0]!) : '');
  const [submitted, setSubmitted] = useState(false);

  const capUsd = parseSetting('monthlyCap', cap);
  const capAccepted = capUsd !== null && inRange('monthlyCap', capUsd);
  const accounts = family.members.filter(({ kind, userId }) => kind === 'adult' && userId !== null).map(({ displayName }) => displayName);

  const words = () => {
    switch (request.type) {
      case 'set-cap':
        return { title: t.opsFamily.capTitle, body: t.opsFamily.capBody(family.familyName, cents(request.cap.defaultUsd)), confirm: t.opsFamily.capSave };
      case 'remove-cap':
        return { title: t.opsFamily.capRemoveTitle, body: t.opsFamily.capRemoveBody(cents(request.cap.defaultUsd)), confirm: t.opsFamily.capRemove };
      case 'pause':
        return { title: t.opsFamily.pauseTitle, body: t.opsFamily.pauseBody, confirm: t.opsFamily.pause };
      case 'resume':
        return { title: t.opsFamily.resumeTitle, body: resumeBody(request.targets.find((each) => targetKey(each) === who)!), confirm: t.opsFamily.resume };
    }
  };
  const { title, body, confirm } = words();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (busy || text.trim() === '') return;
    const about = { familyId: family.familyId, familyName: family.familyName, reason: { category, text: text.trim() } };
    if (request.type === 'set-cap') {
      if (capAccepted) onConfirm({ type: 'set-cap', ...about, capUsd, until: until || null });
    } else if (request.type === 'remove-cap') onConfirm({ type: 'remove-cap', ...about });
    else {
      const { user } = request.targets.find((each) => targetKey(each) === who)!;
      onConfirm(request.type === 'pause' ? { type: 'pause', ...about, user, until: until || null } : { type: 'resume', ...about, user });
    }
  };

  const targets: readonly PauseTarget[] = request.type === 'pause' || (request.type === 'resume' && request.targets.length > 1) ? request.targets : [];
  return (
    <Dialog
      open
      alert={false}
      dismissible={!busy}
      title={title}
      body={body}
      onClose={onClose}
      className="admin-usage__dialog"
      actions={
        <>
          <Button variant="text" disabled={busy} onClick={onClose}>
            {t.ops.cancel}
          </Button>
          <Button type="submit" form={formId} busy={busy}>
            {confirm}
          </Button>
        </>
      }
    >
      <form id={formId} noValidate className="admin-usage__form" onSubmit={submit}>
        {targets.length > 0 ? (
          <div role="radiogroup" aria-label={request.type === 'pause' ? t.opsFamily.pauseWho : t.opsUsage.who} className="admin-usage__targets">
            {targets.map((target) => (
              <Checkbox
                key={targetKey(target)}
                card
                type="radio"
                name={`${formId}-who`}
                label={target.user ? t.opsFamily.pausePerson(target.user.name) : t.opsFamily.pauseFamily}
                description={target.user ? undefined : accounts.join(', ')}
                checked={who === targetKey(target)}
                onChange={() => setWho(targetKey(target))}
              />
            ))}
          </div>
        ) : null}
        {request.type === 'set-cap' ? (
          <Field
            label={t.opsFamily.capField}
            unit={t.opsUsage.currency}
            inputMode="decimal"
            autoComplete="off"
            help={t.opsFamily.capRange}
            value={cap}
            onChange={(e) => setCap(e.target.value)}
            {...(submitted && !capAccepted ? { error: t.opsUsage.capOutOfRange } : {})}
          />
        ) : null}
        {request.type === 'set-cap' || request.type === 'pause' ? <Until value={until} onChange={setUntil} /> : null}
        <SelectField
          label={t.ops.reasonType}
          value={category}
          onChange={(e) => setCategory(e.target.value as ReasonKind)}
          options={[
            { value: 'support', label: t.ops.reasonSupport },
            { value: 'privacy', label: t.ops.reasonPrivacy },
            { value: 'abuse', label: t.ops.reasonAbuse },
            { value: 'data-correction', label: t.ops.reasonDataCorrection },
            { value: 'other', label: t.ops.reasonOther },
          ]}
        />
        <Field
          label={t.ops.reason}
          maxLength={200}
          autoComplete="off"
          value={text}
          onChange={(e) => setText(e.target.value)}
          {...(submitted && text.trim() === '' ? { error: t.ops.reasonRequired } : {})}
        />
        <PasskeyNote>{t.ops.passkeyRequired}</PasskeyNote>
        {error ? (
          <Banner tone="danger" role="alert">
            {error}
          </Banner>
        ) : null}
      </form>
    </Dialog>
  );
}
