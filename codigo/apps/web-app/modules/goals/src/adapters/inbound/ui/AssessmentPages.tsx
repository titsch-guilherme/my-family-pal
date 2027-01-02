// Tela AvaliacaoCorporal (RF-SAU-PROGRESSO-007, -008): several measures on one date, free or by protocol (3 or 7
// skinfolds, full circumferences) with the "how to measure" of each; skinfolds estimate body fat for adults, from the
// sex and date of birth of the health profile, checked or entered before calculating (RN-SAU-PROGRESSO-010, -011).

import { ActionDock, Banner, Checkbox, Chip, ChipGroup, Dialog, EmptyState, Field, ListItemContent, Screen, SegmentedControl, iconButtonClass, listItemClass, useSnackbar } from '@mfp/ui';
import { routes, uiLocale } from '@mfp/web-navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useGoalsUseCases, useProtoState } from '../../../di/goals-dependencies.tsx';
import { ADULT_AGE, ageOn, entryKey, latestAdultBirthDate, parseDecimal, type AssessmentProtocolId, type HealthProfileChanges, type Household, type Sex } from '../../../domain/health.ts';
import { BODY_FAT, CATALOG, activeMeasures, isSkinfoldProtocol, measureById, protocolById, rangeOf } from '../../../domain/measures.ts';
import { GoalsDateField, HealthTopBar, LoadScreen, TrashIcon, memberQuery, useMemberParam } from './common.tsx';
import { useFormDraft } from './form-draft.ts';
import { formatDate, formatValue, howToOf, inputNumber, lowerFirst, measureName, shownSymbol, skinfoldTitle, toStored, useUnitsChange, useUnitsChoice } from './format.ts';
import { keys, useCommand, useGoals, useHealthProfile, useHistory, useHousehold } from './state.ts';
import { t } from './texts.ts';

/** Measures offered first when the person picks the measures (AvaliacaoCorporal dependente); the rest behind "Ver as 25 medidas". */
const CUSTOM_FIRST = ['body-weight', 'circumference-waist', 'circumference-hips', 'circumference-arm-relaxed-right', 'circumference-thigh-right', 'circumference-calf-right'];

type Choice = 'skinfold3' | 'skinfold7' | 'circumferences' | 'custom';
type Step = 'protocol' | 'fields' | 'profile';

/** Protocol of each choice (ART-MEDIDAS); a free assessment is `null` in the contract. */
const PROTOCOL: Record<Choice, AssessmentProtocolId | null> = {
  skinfold3: 'jackson-pollock-3-male',
  skinfold7: 'jackson-pollock-7',
  circumferences: 'circumferences-full',
  custom: null,
};

/** Values of the prototype states (AvaliacaoCorporal: dobras3, erroFaixa, circunferencias, dependente). */
const SAMPLE: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  skinfold: { 'skinfold-chest': 12.0, 'skinfold-abdominal': 22.5, 'skinfold-thigh': 15.0 },
  circumference: {
    'circumference-neck': 39.0,
    'circumference-shoulders': 118.0,
    'circumference-chest': 101.5,
    'circumference-waist': 90.5,
    'circumference-abdomen': 93.0,
    'circumference-hips': 100.0,
    'circumference-arm-relaxed-right': 34.5,
    'circumference-arm-relaxed-left': 34.0,
    'circumference-arm-flexed-right': 38.0,
    'circumference-arm-flexed-left': 37.5,
    'circumference-thigh-right': 58.5,
    'circumference-thigh-left': 58.0,
  },
  dependent: { 'circumference-waist': 62.0, 'circumference-arm-relaxed-right': 22.5 },
};

const TORSO = ['circumference-neck', 'circumference-shoulders', 'circumference-chest', 'circumference-waist', 'circumference-abdomen', 'circumference-hips'];
const LIMBS_FIRST = 6;

const list = (items: ReadonlyArray<string>) => new Intl.ListFormat(uiLocale(), { type: 'conjunction' }).format(items);
const newId = () => (globalThis.crypto?.randomUUID?.() ?? `a-${Date.now()}`).toString();

function protoSetup(proto: string | null) {
  const values = (sample: Readonly<Record<string, number>>, measureIds: ReadonlyArray<string>) =>
    Object.fromEntries(measureIds.map((id) => [id, sample[id] !== undefined ? inputNumber(sample[id]!, measureById(id)?.unit ?? '') : '']));
  const jp3 = protocolById('jackson-pollock-3-male')!.measures;
  switch (proto) {
    case 'dobras3':
    case 'perfil':
    case 'confirmar':
      return { choice: 'skinfold3' as Choice, step: (proto === 'perfil' ? 'profile' : 'fields') as Step, values: values(SAMPLE.skinfold!, jp3), confirm: proto === 'confirmar' };
    case 'erroFaixa':
      return { choice: 'skinfold3' as Choice, step: 'fields' as Step, values: { ...values(SAMPLE.skinfold!, jp3), 'skinfold-abdominal': '95' }, confirm: false };
    case 'circunferencias':
      return { choice: 'circumferences' as Choice, step: 'fields' as Step, values: values(SAMPLE.circumference!, protocolById('circumferences-full')!.measures), confirm: false };
    case 'dependente':
      return { choice: 'custom' as Choice, step: 'fields' as Step, values: values(SAMPLE.dependent!, Object.keys(SAMPLE.dependent!)), confirm: false };
    default:
      return { choice: 'skinfold3' as Choice, step: 'protocol' as Step, values: {} as Record<string, string>, confirm: false };
  }
}

/** /measurements/assessment — a new body assessment. */
export function AssessmentPage() {
  const household = useHousehold();
  const [paramMember, familyRead] = useMemberParam(household);
  const proto = useProtoState();
  const member = proto === 'dependente' && household.data ? (household.data.members.find((m) => m.kind === 'dependent') ?? paramMember) : paramMember;
  const uc = useGoalsUseCases();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const save = useCommand(uc.recordBodyAssessment);
  const sent = useRef<{ readonly content: string; readonly assessmentId: string } | null>(null);
  const saveProfile = useCommand(uc.updateHealthProfile);
  const [setup] = useState(() => protoSetup(proto));
  const [choice, setChoice] = useState<Choice>(setup.choice);
  const [step, setStep] = useState<Step>(setup.step);
  const [values, setValues] = useState<Record<string, string>>(setup.values);
  const [date, setDate] = useState(uc.today());
  // Sex that picks the 3-skinfold sites, and the sex and date of birth of the "Antes de calcular" step.
  const [fieldSex, setFieldSex] = useState<Sex>('male');
  const [sex, setSex] = useState<Sex | ''>('');
  const [birthDate, setBirthDate] = useState('');
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [confirm, setConfirm] = useState(setup.confirm);
  const [moreLimbs, setMoreLimbs] = useState(false);
  const [allMeasures, setAllMeasures] = useState(false);
  const [tried, setTried] = useState(false);
  useUnitsChange((changed) => {
    const typed = Object.keys(values).filter((id) => values[id] && changed(measureById(id)?.unit ?? ''));
    if (typed.length === 0) return;
    // The measures chosen stay chosen, empty; the confirmation listed the numbers that are gone.
    setValues((v) => ({ ...v, ...Object.fromEntries(typed.map((id) => [id, ''])) }));
    setConfirm(false);
  });
  // Skinfolds of an adult: the health profile fills the step before the estimate (RF-SAU-PROGRESSO-008 C02, C03).
  const wantsProfile = !!member && member.kind === 'adult' && (choice === 'skinfold3' || choice === 'skinfold7');
  const profile = useHealthProfile(wantsProfile ? member?.memberId : undefined);
  useEffect(() => {
    if (profileLoaded || !profile.data) return;
    setProfileLoaded(true);
    if (profile.data.sex) {
      setSex(profile.data.sex);
      setFieldSex(profile.data.sex);
    }
    if (profile.data.birthDate) setBirthDate(profile.data.birthDate);
  }, [profile.data, profileLoaded]);
  const draftKey = household.data && member && !proto ? [household.data.viewerMemberId, member.memberId].join('|') : null;
  const forgetDraft = useFormDraft('new-assessment', draftKey, { choice, step, values, date, fieldSex, sex, birthDate, profileLoaded, moreLimbs, allMeasures }, (kept, changed) => {
    setChoice(kept.choice);
    setStep(kept.step);
    setValues(Object.fromEntries(Object.entries(kept.values).map(([id, value]) => [id, changed(measureById(id)?.unit ?? '') ? '' : value])));
    setDate(kept.date);
    setFieldSex(kept.fieldSex);
    setSex(kept.sex);
    setBirthDate(kept.birthDate);
    setProfileLoaded(kept.profileLoaded);
    setMoreLimbs(kept.moreLimbs);
    setAllMeasures(kept.allMeasures);
  });

  if (!household.data || !member) return <LoadScreen of={[familyRead]} overline={t.health.overlineMeasurements} title={t.assessment.new} back={routes.measurements.root()} />;
  const hh: Household = household.data;
  const forMember = memberQuery(hh, member);
  const dependent = member.kind === 'dependent';
  const protocolId: AssessmentProtocolId | null = choice === 'skinfold3' ? (fieldSex === 'female' ? 'jackson-pollock-3-female' : 'jackson-pollock-3-male') : PROTOCOL[choice];
  const protocol = protocolId ? protocolById(protocolId) : undefined;
  const measureIds = protocol ? protocol.measures : Object.keys(values);
  const estimates = !!protocolId && isSkinfoldProtocol(protocolId) && !dependent;
  // Typed in the unit of whoever uses the app, kept in cm (RN-SAU-PROGRESSO-012); skinfolds stay in mm.
  const storedOf = (id: string): number | null => {
    const v = parseDecimal(values[id] ?? '');
    return v === null ? null : toStored(v, measureById(id)?.unit ?? '');
  };
  const parsed = measureIds.map((id) => ({ id, value: storedOf(id) }));
  const errorOf = (id: string) => {
    const v = storedOf(id);
    const range = rangeOf(id);
    if (v === null) return null;
    if (v <= 0) return t.progress.errorPositive;
    return range && (v < range.min || v > range.max) ? (measureById(id)?.group === 'skinfold' ? t.assessment.rangeError(range.min, range.max) : t.progress.errorPositive) : null;
  };
  const anyError = measureIds.some((id) => errorOf(id));
  const complete = protocol ? parsed.every((p) => p.value !== null) : parsed.some((p) => p.value !== null);
  // B10: a date of birth under 18 on the assessment date is refused here, not by the service.
  const birthDateError = !birthDate ? null : birthDate > uc.today() ? t.datePicker.invalid : ageOn(birthDate, date) < ADULT_AGE ? t.assessment.errorUnder18 : null;
  const estimateInputs = estimates && sex && birthDate && !birthDateError ? { sex, birthDate } : undefined;
  const stepLabel = (name: string) => t.health.step(2, 2, name);
  const protocolLabel =
    choice === 'skinfold3' ? (fieldSex === 'female' ? t.assessment.skinfold3Female : t.assessment.skinfold3Male) : choice === 'custom' ? t.assessment.protocolCustom : (protocol?.name[uiLocale()] ?? '');
  const shortLabel = !protocolId ? t.assessment.protocolCustomName : isSkinfoldProtocol(protocolId) ? t.assessment.skinfoldShort(measureIds.length) : (protocol?.name[uiLocale()] ?? '');
  const confirmValues = list(parsed.filter((p) => p.value !== null).map((p) => `${lowerFirst(measureName(p.id))} ${formatValue(p.value!, measureById(p.id)?.unit ?? '')}`));
  const back = `${routes.measurements.root()}${forMember}`;

  const submit = async () => {
    // Only one of the two informed: it still goes into the health profile, and the skinfolds are saved without the estimate.
    const partial: HealthProfileChanges = estimates && !estimateInputs ? { ...(sex && sex !== profile.data?.sex ? { sex } : {}), ...(birthDate && !birthDateError && birthDate !== profile.data?.birthDate ? { birthDate } : {}) } : {};
    if (Object.keys(partial).length > 0) await saveProfile.mutateAsync([member.memberId, partial]);
    const assessment = {
      memberId: member.memberId,
      protocolId: protocol ? protocolId : null,
      date,
      measures: parsed.filter((p) => p.value !== null).map((p) => ({ measureId: p.id, value: p.value! })),
      ...(estimateInputs ? { estimateInputs } : {}),
    };
    // The same assessment saved again after a lost answer is the same one. With other values it is another: for a known id
    // the service answers with what it had saved, and the correction would be lost.
    const content = JSON.stringify(assessment);
    if (sent.current?.content !== content) sent.current = { content, assessmentId: newId() };
    const { assessmentId } = sent.current;
    await save.mutateAsync([{ assessmentId, ...assessment }]);
    forgetDraft();
    navigate(`${routes.measurements.root()}/assessment/${assessmentId}${forMember}`);
  };
  const onDock = (event?: FormEvent) => {
    event?.preventDefault();
    if (step === 'protocol') return setStep('fields');
    if (step === 'profile') {
      if (birthDateError) return undefined;
      // The 3 skinfolds of the other sex are other sites: back to the fields to measure them.
      if (choice === 'skinfold3' && sex && sex !== fieldSex) {
        setFieldSex(sex);
        setTried(true);
        return setStep('fields');
      }
      setStep('fields');
      return setConfirm(true);
    }
    if (!complete) return setTried(true);
    if (anyError) return undefined;
    if (estimates) return setStep('profile');
    return setConfirm(true);
  };

  const field = (id: string) => {
    const m = measureById(id);
    const missing = tried && !!protocol && parseDecimal(values[id] ?? '') === null;
    const error = errorOf(id) ?? (missing ? t.assessment.requiredInProtocol : null);
    return (
      <Field
        key={id}
        id={`f-${id}`}
        label={measureName(id)}
        inputMode="decimal"
        unit={shownSymbol(m?.unit ?? '')}
        value={values[id] ?? ''}
        onChange={(e) => setValues({ ...values, [id]: e.target.value })}
        help={howToOf(m)}
        error={error ?? undefined}
      />
    );
  };
  const limbs = (protocol?.measures ?? []).filter((id) => !TORSO.includes(id));

  return (
    <Screen
      centered
      gap={4}
      aria-labelledby="assessment-title"
      bodyAs="form"
      bodyProps={{ id: 'assessment-form', onSubmit: onDock, noValidate: true } as never}
      topBar={
        <HealthTopBar
          overline={dependent ? t.health.overlineMember(member.displayName) : t.health.overlineMeasurements}
          title={<span id="assessment-title">{t.assessment.new}</span>}
          back={back}
        />
      }
      dock={
        <ActionDock aria-label={t.common.mainAction} role="group">
          <div className="mfp-goals-dock">
            <button type="submit" form="assessment-form" className="mfp-button mfp-button--primary mfp-button--lg" disabled={step === 'fields' && anyError}>
              {step === 'protocol' ? t.common.continue : step === 'profile' ? t.assessment.calcAndSave : t.assessment.save}
            </button>
          </div>
        </ActionDock>
      }
    >
      <p className="mfp-text-overline mfp-text-secondary" style={{ margin: 0 }}>
        {step === 'protocol' ? t.health.step(1, 2, t.assessment.stepProtocol) : step === 'profile' ? t.assessment.beforeCalc : stepLabel(protocolLabel)}
      </p>
      {step === 'protocol' ? (
        <div className="mfp-goals-form mfp-goals-opt">
          <div className="mfp-goals-opt" role="radiogroup" aria-label={t.assessment.stepProtocol}>
            <Checkbox card type="radio" name="protocol" label={t.assessment.protocolSkinfold3} description={t.assessment.protocolSkinfold3Help} checked={choice === 'skinfold3'} onChange={() => setChoice('skinfold3')} />
            <Checkbox card type="radio" name="protocol" label={protocolById('jackson-pollock-7')!.name[uiLocale()]} description={t.assessment.protocolSkinfold7Help} checked={choice === 'skinfold7'} onChange={() => setChoice('skinfold7')} />
            <Checkbox card type="radio" name="protocol" label={protocolById('circumferences-full')!.name[uiLocale()]} description={t.assessment.protocolCircumferencesHelp} checked={choice === 'circumferences'} onChange={() => setChoice('circumferences')} />
            <Checkbox card type="radio" name="protocol" label={t.assessment.protocolCustom} description={t.assessment.protocolCustomHelp(CATALOG.measures.length)} checked={choice === 'custom'} onChange={() => setChoice('custom')} />
          </div>
          <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
            {t.assessment.skinfoldHint}
          </p>
        </div>
      ) : null}
      {step === 'fields' ? (
        <div className="mfp-goals-form mfp-goals-opt">
          {dependent ? <Banner>{t.assessment.dependentBanner(member.displayName)}</Banner> : null}
          {choice === 'circumferences' ? (
            <>
              <p className="mfp-goals-group">{t.assessment.groupTorso}</p>
              <div className="mfp-goals-fields">{TORSO.map(field)}</div>
              <p className="mfp-goals-group">{t.assessment.groupLimbs}</p>
              <div className="mfp-goals-fields">{(moreLimbs ? limbs : limbs.slice(0, LIMBS_FIRST)).map(field)}</div>
              {moreLimbs ? null : (
                <button type="button" className="mfp-button mfp-button--text" onClick={() => setMoreLimbs(true)}>
                  {t.assessment.moreMeasures(limbs.length - LIMBS_FIRST, list(limbs.slice(LIMBS_FIRST).map((id) => lowerFirst(measureName(id)))))}
                </button>
              )}
            </>
          ) : (
            <>
              {choice === 'custom' ? (
                <div className="mfp-goals-opt">
                  <p className="mfp-field__label" style={{ margin: 0 }}>
                    {t.assessment.measuresLabel}
                  </p>
                  <ChipGroup label={t.assessment.measuresLabel} className="mfp-goals-chips">
                    {(allMeasures ? activeMeasures().filter((m) => m.id !== BODY_FAT).map((m) => m.id) : CUSTOM_FIRST).map((id) => (
                      <Chip
                        key={id}
                        selected={values[id] !== undefined}
                        onClick={() => {
                          const next = { ...values };
                          if (next[id] === undefined) next[id] = '';
                          else delete next[id];
                          setValues(next);
                        }}
                      >
                        {skinfoldTitle(id)}
                      </Chip>
                    ))}
                  </ChipGroup>
                  {allMeasures ? null : (
                    <button type="button" className="mfp-button mfp-button--text mfp-button--sm" style={{ alignSelf: 'flex-start' }} onClick={() => setAllMeasures(true)}>
                      {t.goals.viewAllMeasures(CATALOG.measures.length)}
                    </button>
                  )}
                </div>
              ) : null}
              <div className="mfp-goals-fields">{measureIds.map(field)}</div>
            </>
          )}
          {tried && protocol && !complete && parsed.some((p) => p.value !== null) ? (
            <button
              type="button"
              className="mfp-button mfp-button--outline"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => {
                setChoice('custom');
                setValues(Object.fromEntries(Object.entries(values).filter(([, v]) => parseDecimal(v) !== null)));
                setTried(false);
                setConfirm(true);
              }}
            >
              {t.assessment.saveAsCustom}
            </button>
          ) : null}
          <GoalsDateField label={t.assessment.date} value={date} today={uc.today()} max={uc.today()} shortcuts="record" onChange={setDate} />
        </div>
      ) : null}
      {step === 'profile' ? (
        <div className="mfp-goals-form mfp-goals-opt">
          <Banner>{t.assessment.profileBanner}</Banner>
          <div>
            <p className="mfp-field__label" style={{ margin: '0 0 8px' }}>
              {t.assessment.sex}
            </p>
            <SegmentedControl<Sex | ''>
              mode="radio"
              label={t.assessment.sex}
              value={sex}
              onChange={setSex}
              items={[
                { id: 'male', label: t.assessment.male },
                { id: 'female', label: t.assessment.female },
              ]}
            />
          </div>
          <GoalsDateField
            label={t.assessment.birthDate}
            value={birthDate}
            today={uc.today()}
            max={latestAdultBirthDate(date)}
            shortcuts="none"
            notes={false}
            onChange={setBirthDate}
            error={birthDateError ?? undefined}
          />
        </div>
      ) : null}
      <Dialog
        open={confirm}
        alert={false}
        title={t.assessment.confirmTitle(formatDate(date))}
        body={estimateInputs ? t.assessment.confirmBody(shortLabel, confirmValues) : t.assessment.confirmBodyNoEstimate(shortLabel, confirmValues)}
        onClose={() => setConfirm(false)}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={() => setConfirm(false)}>
              {t.assessment.review}
            </button>
            <button type="button" className="mfp-button mfp-button--primary" disabled={save.isPending || saveProfile.isPending} onClick={() => void submit().catch(() => snackbar({ text: t.workouts.saveFailed, tone: 'error' }))}>
              {t.common.save}
            </button>
          </>
        }
      />
    </Screen>
  );
}

/** /measurements/assessment/:assessmentId — what an assessment recorded, with the estimated body fat. */
export function AssessmentResultPage() {
  useUnitsChoice();
  const { assessmentId } = useParams();
  const household = useHousehold();
  const [member, familyRead] = useMemberParam(household);
  const proto = useProtoState();
  const history = useHistory(member ? { memberId: member.memberId } : null);
  const goals = useGoals(member?.memberId, 'active');
  const uc = useGoalsUseCases();
  const navigate = useNavigate();
  const remove = useCommand(uc.deleteBodyAssessment, undefined, keys.history({ memberId: member?.memberId ?? '' }));
  const snackbar = useSnackbar();
  const [deleting, setDeleting] = useState(proto === 'excluir');
  const hh = household.data;
  if (!hh || !member || !history.data) return <LoadScreen of={[familyRead, history]} overline={t.nav.health} title={t.nav.measurements} back={routes.measurements.root()} />;
  const entries = history.data.items.filter((e) => e.assessmentId === assessmentId);
  const forMember = memberQuery(hh, member);
  const measuresHref = `${routes.measurements.root()}${forMember}`;
  const first = entries[0];
  if (!first) return <EmptyState role="alert" tone="danger" title={t.common.loadError} />;
  const estimate = entries.find((e) => e.source === 'estimated_from_skinfolds');
  const recorded = entries.filter((e) => e !== estimate);
  const sites = recorded.filter((e) => measureById(e.measureId)?.group === 'skinfold').length;
  const ordered = [...recorded, ...(estimate ? [estimate] : [])];
  const titleOf = (id: string | null | undefined) => skinfoldTitle(id);
  const goalFor = (key: string) => goals.data?.find((g) => entryKey(g) === key);
  return (
    <Screen
      centered
      gap={4}
      aria-labelledby="assessment-result-title"
      topBar={<HealthTopBar overline={member.kind === 'dependent' ? t.health.overlineMember(member.displayName) : t.health.overlineMeasurements} title={<span id="assessment-result-title">{t.assessment.title(formatDate(first.date))}</span>} back={measuresHref} />}
      dock={
        <ActionDock aria-label={t.common.mainAction} role="group">
          <div className="mfp-goals-dock">
            <button type="button" className={iconButtonClass('outline', 'lg')} aria-label={t.assessment.delete} onClick={() => setDeleting(true)}>
              <TrashIcon />
            </button>
            <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" onClick={() => navigate(measuresHref)}>
              {t.assessment.viewMeasures}
            </button>
          </div>
        </ActionDock>
      }
    >
      <div className="mfp-goals-form mfp-goals-opt mfp-goals-result-page">
        {estimate ? (
          <div className="mfp-goals-result" role="status">
            <p className="mfp-text-overline">{t.assessment.resultLabel(measureName(BODY_FAT).replace(/\s*\(%\)$/, ''))}</p>
            <p className="mfp-goals-result__value">{formatValue(estimate.value, estimate.unit)}</p>
            <p className="mfp-text-body-sm" style={{ marginTop: 4 }}>
              {t.assessment.resultNote(sites)}
            </p>
          </div>
        ) : null}
        <h2 className="mfp-text-title" style={{ margin: 0 }}>
          {t.assessment.recordedOn(formatDate(first.date))}
        </h2>
        <ul className="mfp-list mfp-list--divided">
          {ordered.map((e) => {
            const goal = goalFor(entryKey(e));
            const kind = e === estimate ? t.progress.estimatedFromSkinfolds : measureById(e.measureId)?.group === 'skinfold' ? t.assessment.kindSkinfold : null;
            const meta = [kind, goal ? t.progress.countsForLower(goal.title) : null].filter((x): x is string => !!x);
            return (
              <li key={e.entryId}>
                <div className={listItemClass()}>
                  <ListItemContent title={titleOf(e.measureId)} meta={meta.length ? meta.reduce((a, b) => t.health.joinDot(a, b)) : undefined} trailing={<span className="mfp-goals-value">{formatValue(e.value, e.unit)}</span>} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <Dialog
        open={deleting}
        alert={false}
        title={t.assessment.deleteTitle(formatDate(first.date))}
        body={t.assessment.deleteBody(entries.length, list(ordered.map((e) => lowerFirst(titleOf(e.measureId)))))}
        onClose={() => setDeleting(false)}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={() => setDeleting(false)}>
              {t.common.cancel}
            </button>
            <button
              type="button"
              className="mfp-button mfp-button--danger"
              onClick={async () => {
                setDeleting(false);
                try {
                  await remove.mutateAsync([assessmentId!]);
                } catch {
                  return snackbar({ text: t.workouts.saveFailed, tone: 'error' });
                }
                navigate(measuresHref);
              }}
            >
              {t.common.delete}
            </button>
          </>
        }
      />
    </Screen>
  );
}

