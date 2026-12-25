import { Banner, Button, Card, Field, SelectField, useSnackbar } from '@mfp/ui';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useAssistantMonitoring } from '../../../di/assistant-monitoring-dependencies.tsx';
import { changedValues, inRange, LIMITS, SettingsRefusal, type ReasonKind, type SettingName, type SettingValues, type UsageSettings } from '../../../domain/settings.ts';
import { cents, fullDate, parseSetting, settingRange, settingValue, whole } from './format.ts';
import { LoadFailed } from './LoadFailed.tsx';
import { SettingsHistory } from './SettingsHistory.tsx';
import { SettingsPreview } from './SettingsPreview.tsx';
import { limitName, t } from './texts.ts';
import { CONFIRMED_PARAM, useConfirmChange, usePrepareChange, useResumeChange, useSettings } from './use-assistant-usage.ts';

const NAMES: readonly SettingName[] = ['monthlyCap', ...LIMITS];

const failureText = (error: unknown): string => {
  switch (error instanceof SettingsRefusal ? error.reason : 'not-done') {
    case 'role-not-allowed':
      return t.ops.notAllowed;
    case 'saved-in-part':
      return t.opsUsage.savedInPart;
    case 'outcome-unknown':
      return t.opsUsage.outcomeUnknown;
    default:
      return t.ops.actionFailed;
  }
};

const lastChange = (settings: UsageSettings, name: SettingName): string => {
  const change = settings.lastChanges[name];
  return change ? t.opsUsage.changedBy(change.by, fullDate(change.at)) : t.opsUsage.initialValue;
};

function ExceptionsLink({ count }: { readonly count: number }) {
  const navigate = useNavigate();
  return (
    <Button variant="text" size="sm" className="admin-usage__exceptions" onClick={() => void navigate('/assistant-monitoring/exceptions')}>
      {t.opsUsage.exceptionCount(whole(count))}
    </Button>
  );
}

/** Suporte and Leitura: the same values, with nothing to change (RF-BKO-USOIA-001 C02). */
function SettingsInForce({ settings }: { readonly settings: UsageSettings }) {
  const inForce = (name: SettingName, value: string) => (
    <dd>
      {value}{' '}
      <span className="mfp-text-secondary">
        ({name === 'monthlyCap' ? t.opsUsage.capRange : settingRange(name).toLowerCase()} · {lastChange(settings, name)})
      </span>
    </dd>
  );
  return (
    <Card titleAs="h2" title={t.opsUsage.defaultCapTitle} className="admin-usage__card">
      <dl className="admin-usage__facts admin-usage__facts--in-force">
        <dt>{t.opsUsage.cap}</dt>
        {inForce('monthlyCap', `${t.opsUsage.currency} ${cents(settings.values.monthlyCap)}`)}
      </dl>
      <ExceptionsLink count={settings.exceptions.length} />
      <h3 className="mfp-text-h3 admin-usage__limits-title">{t.opsUsage.limitsTitle}</h3>
      <dl className="admin-usage__facts admin-usage__facts--in-force">
        {LIMITS.map((name) => (
          <div key={name} className="admin-usage__fact">
            <dt>{limitName(name)}</dt>
            {inForce(name, `${settingValue(name, settings.values[name])}${name === 'durationSeconds' ? ' s' : ''}`)}
          </div>
        ))}
      </dl>
    </Card>
  );
}

const PasskeyNote = () => (
  <p className="mfp-inline-confirm__passkey admin-usage__passkey">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="8" cy="15" r="4" />
      <path d="M10.8 12.2 20 3M17 6l3 3" />
    </svg>
    {t.opsUsage.saveNote}
  </p>
);

/** What the operator typed over the value in force; a field that was not touched follows it. */
type Draft = Partial<Readonly<Record<SettingName, string>>>;

/** Two steps: "Salvar" previews what the change does, "Confirmar" makes it (RF-BKO-USOIA-002, -004 and -006). */
function EditSettings({ settings }: { readonly settings: UsageSettings }) {
  const { pathname } = useLocation();
  const notify = useSnackbar();
  const prepare = usePrepareChange();
  const confirm = useConfirmChange(pathname);
  const [draft, setDraft] = useState<Draft>({});
  const [kind, setKind] = useState<ReasonKind>('other');
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [unchanged, setUnchanged] = useState(false);
  const reasonField = useRef<HTMLInputElement>(null);

  const typed = (name: SettingName): string => draft[name] ?? settingValue(name, settings.values[name]);
  const parsed = Object.fromEntries(NAMES.map((name) => [name, parseSetting(name, typed(name))])) as Record<SettingName, number | null>;
  const accepted = (name: SettingName): boolean => parsed[name] !== null && inRange(name, parsed[name]);
  const busy = prepare.isPending || confirm.isPending || confirm.data === false;
  const preview = prepare.data;

  /** A preview is only of what was previewed: any change to the form asks for a new one. */
  const backToEditing = () => {
    prepare.reset();
    confirm.reset();
    setUnchanged(false);
  };
  const edit = (name: SettingName, value: string) => {
    backToEditing();
    setDraft({ ...draft, [name]: value });
  };
  const discard = () => {
    backToEditing();
    setDraft({});
    setKind('other');
    setReason('');
    setSubmitted(false);
  };
  const revert = (name: SettingName, value: number) => {
    discard();
    setDraft({ [name]: settingValue(name, value) });
    reasonField.current?.focus();
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (preview) {
      confirm.mutate(preview, {
        onSuccess: (made) => {
          if (!made) return;
          discard();
          notify({ text: t.opsUsage.saved });
        },
        // The API spends a confirmation on the attempt: trying again starts from a new preview.
        onError: () => prepare.reset(),
      });
      return;
    }
    setSubmitted(true);
    if (!NAMES.every(accepted)) return;
    const values = changedValues(settings.values, parsed as SettingValues);
    setUnchanged(Object.keys(values).length === 0);
    if (Object.keys(values).length === 0 || reason.trim() === '') return;
    confirm.reset();
    prepare.mutate({ values, reason: { kind, text: reason.trim() } });
  };
  const errorOf = (name: SettingName) => {
    if (!submitted || accepted(name)) return {};
    return { error: name === 'monthlyCap' ? t.opsUsage.capOutOfRange : `${t.opsUsage.outOfRange} ${settingRange(name)}` };
  };
  const failure = confirm.error ?? prepare.error;

  return (
    <>
      <Card titleAs="h2" title={t.opsUsage.defaultCapTitle} className="admin-usage__card">
        <form noValidate onSubmit={submit}>
          <p className="mfp-text-body-sm mfp-text-secondary admin-usage__lead">{t.opsUsage.defaultCapBody}</p>
          <Field
            className="admin-usage__cap"
            label={t.opsUsage.cap}
            unit={t.opsUsage.currency}
            inputMode="decimal"
            autoComplete="off"
            readOnly={busy}
            help={`${t.opsUsage.defaultCapHelp(cents(settings.values.monthlyCap))} · ${lastChange(settings, 'monthlyCap')}`}
            value={typed('monthlyCap')}
            onChange={(e) => edit('monthlyCap', e.target.value)}
            {...errorOf('monthlyCap')}
          />
          <ExceptionsLink count={settings.exceptions.length} />
          <h3 className="mfp-text-h3 admin-usage__limits-title">{t.opsUsage.limitsTitle}</h3>
          <div className="admin-usage__limits">
            {LIMITS.map((name) => (
              <Field
                key={name}
                label={limitName(name)}
                inputMode="numeric"
                autoComplete="off"
                readOnly={busy}
                help={`${settingRange(name)} · ${lastChange(settings, name)}`}
                value={typed(name)}
                onChange={(e) => edit(name, e.target.value)}
                {...(name === 'durationSeconds' ? { unit: 's' } : {})}
                {...errorOf(name)}
              />
            ))}
          </div>
          <div className="admin-usage__reason">
            <SelectField
              label={t.ops.reasonType}
              value={kind}
              disabled={busy}
              onChange={(e) => {
                backToEditing();
                setKind(e.target.value as ReasonKind);
              }}
              options={[
                { value: 'other', label: t.ops.reasonOther },
                { value: 'support', label: t.ops.reasonSupport },
                { value: 'privacy', label: t.ops.reasonPrivacy },
                { value: 'abuse', label: t.ops.reasonAbuse },
                { value: 'data-correction', label: t.ops.reasonDataCorrection },
              ]}
            />
            <Field
              ref={reasonField}
              label={t.ops.reason}
              maxLength={200}
              autoComplete="off"
              readOnly={busy}
              value={reason}
              onChange={(e) => {
                backToEditing();
                setReason(e.target.value);
              }}
              {...(submitted && reason.trim() === '' ? { error: t.ops.reasonRequired } : {})}
            />
          </div>
          <div className="admin-usage__preview" role="status">
            {preview ? <SettingsPreview change={preview} inForce={settings.values} /> : null}
            {unchanged ? <Banner tone="info">{t.opsUsage.nothingChanged}</Banner> : null}
          </div>
          {failure ? (
            <Banner tone="danger" role="alert">
              {failureText(failure)}
            </Banner>
          ) : null}
          <PasskeyNote />
          <div className="admin-usage__actions">
            <Button variant="text" disabled={busy} onClick={discard}>
              {t.ops.discard}
            </Button>
            <Button type="submit" busy={busy}>
              {preview ? t.ops.confirm : t.ops.save}
            </Button>
          </div>
        </form>
      </Card>
      <SettingsHistory exceptions={settings.exceptions} onRevert={busy ? null : revert} />
    </>
  );
}

/** The change confirmed before the sign-in runs when the operator comes back from it. */
function useReturnFromSignIn() {
  const [params, setParams] = useSearchParams();
  const { waiting, resume } = useResumeChange();
  const notify = useSnackbar();
  const confirmed = params.get(CONFIRMED_PARAM);
  const handled = useRef<string | null>(null);
  useEffect(() => {
    // Always read, so a change the operator gave up on is forgotten.
    const change = waiting(confirmed);
    // React may repeat the effect: each confirmation is handled once.
    if (!confirmed || handled.current === confirmed) return;
    handled.current = confirmed;
    setParams({}, { replace: true });
    const failed = (error: unknown) => notify({ text: failureText(error), tone: 'error', duration: 0 });
    if (change) resume(change).then(() => notify({ text: t.opsUsage.saved }), failed);
    // The sign-in took longer than the confirmation lasts: without this the operator would think the change was made.
    else failed(new SettingsRefusal('not-done'));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the arrival from the sign-in matters
  }, [confirmed]);
}

export function LimitsTab() {
  const { canChange } = useAssistantMonitoring();
  const settings = useSettings();
  useReturnFromSignIn();
  if (!settings.data) return settings.isError ? <LoadFailed busy={settings.isFetching} onRetry={() => void settings.refetch()} /> : null;
  if (canChange) return <EditSettings settings={settings.data} />;
  return (
    <>
      <SettingsInForce settings={settings.data} />
      <SettingsHistory exceptions={settings.data.exceptions} onRevert={null} />
    </>
  );
}
