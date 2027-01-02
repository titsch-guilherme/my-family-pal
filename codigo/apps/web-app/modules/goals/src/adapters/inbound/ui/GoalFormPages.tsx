// Criar objetivo (RF-SAU-OBJETIVO-002, -007; RF-SAU-PROGRESSO-005) in three steps (type, measure, values) and
// Editar objetivo (RF-SAU-OBJETIVO-004): title, target and deadline; start value, type and unit do not change.

import { ActionDock, Checkbox, DiscardDialog, Field, Screen, addDays, useSnackbar } from '@mfp/ui';
import { routes, uiLocale } from '@mfp/web-navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useGoalsUseCases, useProtoState } from '../../../di/goals-dependencies.tsx';
import { entryKey, goalFromCreation, parseDecimal, type GoalType, type NewGoal, type Household, type Member, type ProgressEntry } from '../../../domain/health.ts';
import { BODY_FAT, BODY_WEIGHT, CATALOG, activeMeasures, groupName, measureById, type MeasureDef } from '../../../domain/measures.ts';
import { GoalsDateField, HealthHeader, HealthTopBar, LoadScreen, SearchIcon, memberQuery, overlineFor, useMemberParam } from './common.tsx';
import { DependentNotice } from './dependent-notice.tsx';
import { useFormDraft } from './form-draft.ts';
import { useFormSteps } from './form-steps.ts';
import { useLeaveQuestion } from './leave-question.ts';
import { formatDate, formatNumber, formatValue, lowerFirst, measureName, measureSubject, shownSymbol, skinfoldTitle, toStored, useUnitsChange } from './format.ts';
import { goalReadBack, rememberCreatedGoal, useCommand, useGoal, useHistory, useHousehold, useUpdateGoal } from './state.ts';
import { t } from './texts.ts';

const STEP_OF: Record<string, number> = { criarTipo: 1, criarMedida: 2, criarValores: 3 };
/** Measures offered before "Ver as 25 medidas" (Objetivos, estado criarMedida). */
const FEATURED: Readonly<Record<string, ReadonlyArray<string>>> = {
  circumference: ['circumference-waist', 'circumference-abdomen', 'circumference-arm-flexed-right'],
  composition: [BODY_FAT, 'skinfold-abdominal'],
};

/** Name of a measure in the picker: skinfolds read "Dobra abdominal". */
const pickerName = (m: MeasureDef) => skinfoldTitle(m.id);

const isoOk = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

function MeasureOption(props: { readonly measure: MeasureDef; readonly latest: ProgressEntry | undefined; readonly checked: boolean; readonly onPick: () => void }) {
  const { measure, latest } = props;
  const description = !latest
    ? t.goals.noEntries
    : latest.source === 'estimated_from_skinfolds'
      ? t.goals.lastEstimated(formatValue(latest.value, latest.unit), formatDate(latest.date))
      : t.goals.lastEntry(formatValue(latest.value, latest.unit), formatDate(latest.date));
  return <Checkbox card type="radio" name="measure" label={pickerName(measure)} description={description} checked={props.checked} onChange={props.onPick} />;
}

/** The latest entry of each measure. */
function latestEntries(entries: ReadonlyArray<ProgressEntry>): ReadonlyMap<string, ProgressEntry> {
  const map = new Map<string, ProgressEntry>();
  for (const e of entries) {
    const prev = map.get(entryKey(e));
    if (!prev || e.date >= prev.date) map.set(entryKey(e), e);
  }
  return map;
}

interface CreationValues {
  readonly start: string | null;
  readonly target: string | null;
  readonly deadline: string;
  readonly title: string | null;
  readonly perfName: string;
  readonly unit: string;
  /** What the start and the target were typed for; null when neither was. */
  readonly typedFor: Subject | null;
}
/** What a goal measures: a measure of the catalog, or the name and the unit of a performance. */
type Subject = { readonly measureId: string } | { readonly name: string; readonly unit: string };

const plain = (text: string) => text.trim().toLocaleLowerCase(uiLocale());

/** Whether a value typed for `before` still serves; a name or a unit still to fill when it was typed changes nothing. */
const sameSubject = (before: Subject, now: Subject): boolean =>
  'measureId' in before
    ? 'measureId' in now && now.measureId === before.measureId
    : 'name' in now && [[before.name, now.name], [before.unit, now.unit]].every(([was, is]) => !plain(was!) || plain(was!) === plain(is!));

/** The values for the measure chosen now: start and target typed for another one are of no use (RN-SAU-OBJETIVO-010, SAU-P-46). */
const valuesFor = (values: CreationValues, now: Subject): CreationValues =>
  !values.typedFor ? values : sameSubject(values.typedFor, now) ? { ...values, typedFor: now } : { ...values, start: null, target: null, typedFor: null };

export function GoalCreatePage() {
  const household = useHousehold();
  const [member, familyRead] = useMemberParam(household);
  const proto = useProtoState();
  const [params] = useSearchParams();
  const askedMeasure = params.get('measure');
  const history = useHistory(member ? { memberId: member.memberId } : null);
  const uc = useGoalsUseCases();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  // The list the person goes back to shows the goal at once (RF-APP-DADOS-006, RN-APP-DADOS-008) and is read again until
  // a read brings it (journey 06 against dev: back on the list it said "Nenhum objetivo ainda" for about a second).
  const client = useQueryClient();
  const create = useCommand(
    async (goal: NewGoal) => {
      const created = await uc.createGoal(goal);
      rememberCreatedGoal(client, goalFromCreation(goal, created.goalId, new Date().toISOString()));
      return created;
    },
    (queryClient, created) => goalReadBack(queryClient, created.goalId),
  );

  const protoStep = STEP_OF[proto ?? ''] ?? null;
  const [type, setType] = useState<GoalType>(askedMeasure ? (askedMeasure === BODY_WEIGHT ? 'body_weight' : 'body_measure') : protoStep && protoStep > 1 ? 'body_measure' : 'body_weight');
  const [measureId, setMeasureId] = useState<string>(askedMeasure ?? 'circumference-waist');
  // Opened from a measure, the values are the first step.
  const firstStep = askedMeasure ? 3 : 1;
  const steps = useFormSteps(protoStep ?? firstStep);
  const { step } = steps;
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [filled, setValues] = useState<CreationValues>({
    start: null,
    target: protoStep === 3 ? '88' : null,
    deadline: protoStep === 3 ? '2027-02-28' : '',
    title: null,
    perfName: '',
    unit: '',
    typedFor: null,
  });
  const [tried, setTried] = useState(false);
  const [waiting, setWaiting] = useState(false);
  useUnitsChange((changed) => {
    const typedIn = type === 'performance' ? filled.unit.trim() : (measureById(type === 'body_weight' ? BODY_WEIGHT : measureId)?.unit ?? '');
    if (changed(typedIn)) setValues((v) => ({ ...v, start: null, target: null }));
  });
  const draftKey = household.data && member && !proto ? [household.data.viewerMemberId, member.memberId, askedMeasure].join('|') : null;
  const forgetDraft = useFormDraft('new-goal', draftKey, { type, measureId, steps: steps.kept, values: filled }, (kept, changed) => {
    const typedIn = kept.type === 'performance' ? kept.values.unit.trim() : (measureById(kept.type === 'body_weight' ? BODY_WEIGHT : kept.measureId)?.unit ?? '');
    setType(kept.type);
    setMeasureId(kept.measureId);
    steps.restore(kept.steps);
    setValues(changed(typedIn) ? { ...kept.values, start: null, target: null } : kept.values);
  });

  const entries = history.data?.items ?? [];
  const latestByKey = useMemo(() => latestEntries(entries), [entries]);

  if (!household.data || !member) return <LoadScreen of={[familyRead]} overline={t.nav.health} title={t.goals.new} back={routes.goals.root()} />;
  const hh = household.data;
  const forMember = memberQuery(hh, member);
  const back = `${routes.goals.root()}${forMember}`;
  const chosen = type === 'body_weight' ? BODY_WEIGHT : type === 'body_measure' ? measureId : null;
  const measure = measureById(chosen);
  const now: Subject = chosen ? { measureId: chosen } : { name: filled.perfName, unit: filled.unit };
  // The step may also change by the history of the browser, without "Continuar" or "Voltar". The name and the unit of a
  // performance are still being typed: those wait for the person to leave the field.
  const values = chosen || (filled.typedFor && 'measureId' in filled.typedFor) ? valuesFor(filled, now) : filled;
  const typed = (change: Partial<CreationValues>) => setValues({ ...values, ...change, typedFor: now });
  const settle = () => setValues((v) => valuesFor(v, now));
  const unit = measure?.unit ?? values.unit.trim();
  const latest = chosen ? latestByKey.get(`m:${chosen}`) : undefined;
  const prefilled = (entry: ProgressEntry | undefined) => (entry ? formatNumber(entry.value, entry.unit) : '');
  const start = values.start ?? prefilled(latest);
  // Entries before the goal's start: the latest one becomes the start value when the person keeps it.
  const startsAtLatest = !!latest && start === formatNumber(latest.value, latest.unit);
  const previousCount = chosen ? entries.filter((e) => e.measureId === chosen && !(startsAtLatest && e.entryId === latest?.entryId)).length : 0;
  // Typed in the unit of whoever uses the app, kept in kg or cm (RN-SAU-PROGRESSO-012).
  const storedValue = (typed: string) => {
    const number = parseDecimal(typed);
    return number === null ? null : toStored(number, unit);
  };
  const startValue = storedValue(start);
  const targetValue = storedValue(values.target ?? '');
  const subject = measure ? measureName(measure.id) : values.perfName.trim();
  const short = type === 'performance';
  const defaultTitle = (from: number | null) =>
    targetValue === null ? '' : type === 'body_measure' ? (from !== null && targetValue > from ? t.goals.defaultNameMeasureIncrease : t.goals.defaultNameMeasure)(measureSubject(measure?.id), formatValue(targetValue, unit, true)) : t.goals.defaultNameReach(formatValue(targetValue, unit, true));
  const titleFrom = (from: number | null) => values.title ?? defaultTitle(from);
  const title = titleFrom(startValue);
  const total = type === 'body_measure' ? 3 : 2;
  const shownStep = type === 'body_measure' ? step : step === 3 ? 2 : 1;
  const stepName = step === 1 ? t.goals.stepType : step === 2 ? t.goals.stepMeasure : t.goals.stepValues;
  const same = startValue !== null && targetValue !== null && startValue === targetValue;
  const validFrom = (from: number | null): from is number => from !== null && from > 0 && targetValue !== null && targetValue > 0 && from !== targetValue && titleFrom(from).trim().length > 0 && titleFrom(from).trim().length <= 80 && (!values.deadline || (isoOk(values.deadline) && values.deadline > uc.today())) && (type !== 'performance' || (subject.length > 0 && unit.length > 0));

  const next = async (event?: FormEvent) => {
    event?.preventDefault();
    settle();
    if (step < 3) return steps.forward(step === 1 && type === 'body_measure' ? 2 : 3);
    setTried(true);
    // The name or the unit changed and the form was sent from the keyboard, without leaving the field.
    if (values.typedFor && !sameSubject(values.typedFor, now)) return;
    let from = startValue;
    // The start value comes from the last entry, which may still be on its way (the weight recorded a moment ago): the
    // tap waits for it, instead of being lost with the field filled right after it (DIV-2085).
    if (from === null && values.start === null && chosen) {
      setWaiting(true);
      const read = await history.refetch({ cancelRefetch: false });
      setWaiting(false);
      from = storedValue(prefilled(latestEntries(read.data?.items ?? []).get(`m:${chosen}`)));
    }
    if (!validFrom(from) || targetValue === null) return;
    const name = titleFrom(from).trim();
    try {
      await create.mutateAsync([
        {
          memberId: member.memberId,
          type,
          ...(chosen ? { measureId: chosen } : { performanceName: subject }),
          unit,
          title: name,
          initialValue: from,
          targetValue,
          ...(values.deadline ? { deadline: values.deadline } : {}),
        },
      ]);
    } catch {
      snackbar({ text: t.workouts.saveFailed, tone: 'error' });
      return;
    }
    forgetDraft();
    snackbar({ text: t.goals.created(name) });
    steps.leave(back);
  };

  const goBack = () => {
    settle();
    steps.back(step === 3 && type === 'body_measure' ? 2 : 1);
  };

  const pool = activeMeasures().filter((m) => m.id !== BODY_WEIGHT);
  const search = query.trim().toLocaleLowerCase(uiLocale());
  const groups: ReadonlyArray<{ readonly label: string; readonly items: ReadonlyArray<MeasureDef> }> = search
    ? [{ label: '', items: pool.filter((m) => pickerName(m).toLocaleLowerCase(uiLocale()).includes(search)) }]
    : showAll
      ? CATALOG.groups.filter((g) => g.id !== 'body_weight').map((g) => ({ label: groupName(g.id, uiLocale()), items: pool.filter((m) => m.group === g.id) }))
      : [
          { label: groupName('circumference', uiLocale()), items: FEATURED.circumference!.map((id) => measureById(id)!) },
          { label: t.goals.groupCompositionSkinfolds, items: FEATURED.composition!.map((id) => measureById(id)!) },
        ];

  return (
    <Screen
      centered
      gap={4}
      aria-labelledby="goal-new-title"
      bodyAs="form"
      bodyProps={{ id: 'goal-form', onSubmit: (e: FormEvent) => void next(e), noValidate: true } as never}
      topBar={<HealthTopBar overline={overlineFor(hh, member, t.nav.health)} title={<span id="goal-new-title">{t.goals.new}</span>} back={step > firstStep ? goBack : back} />}
      dock={
        <ActionDock aria-label={t.common.mainAction} role="group">
          <div className="mfp-goals-dock">
            <button type="submit" form="goal-form" className="mfp-button mfp-button--primary mfp-button--lg" disabled={create.isPending || waiting}>
              {step === 3 ? t.goals.create : t.common.continue}
            </button>
          </div>
        </ActionDock>
      }
    >
      <HealthHeader household={hh} member={member} to={(id) => `${routes.goals.root()}/new${id === hh.viewerMemberId ? '' : `?member=${id}`}`} guardianText={t.goals.guardianBanner} />
      <div className="mfp-goals-form mfp-goals-opt">
        <p className="mfp-text-overline mfp-text-secondary" style={{ margin: 0 }}>
          {t.health.step(shownStep, total, stepName)}
        </p>
        {step === 1 ? (
          <div className="mfp-goals-opt" role="radiogroup" aria-label={t.goals.typeLabel}>
            <Checkbox card type="radio" name="type" label={t.goals.typeBodyWeight} description={t.goals.typeBodyWeightHelp(formatValue(78, 'kg', true))} checked={type === 'body_weight'} onChange={() => setType('body_weight')} />
            <Checkbox card type="radio" name="type" label={t.goals.typeMeasurement} description={t.goals.typeMeasurementHelp} checked={type === 'body_measure'} onChange={() => setType('body_measure')} />
            <Checkbox card type="radio" name="type" label={t.goals.typePerformance} description={t.goals.typePerformanceHelp} checked={type === 'performance'} onChange={() => setType('performance')} />
          </div>
        ) : null}
        {step === 2 ? (
          <>
            <div className="mfp-field mfp-field--leading">
              <label className="mfp-visually-hidden" htmlFor="goal-measure-search">
                {t.goals.searchMeasure}
              </label>
              <div className="mfp-field__control">
                <span className="mfp-field__leading">
                  <SearchIcon />
                </span>
                <input className="mfp-field__input" id="goal-measure-search" type="search" placeholder={t.goals.searchMeasure} value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
            </div>
            {groups.map((g) => (
              <div key={g.label || 'search'} className="mfp-goals-opt">
                {g.label ? <p className="mfp-goals-group">{g.label}</p> : null}
                <div className="mfp-goals-opt" role="radiogroup" aria-label={g.label || t.goals.searchMeasure}>
                  {g.items.map((m) => (
                    <MeasureOption key={m.id} measure={m} latest={latestByKey.get(`m:${m.id}`)} checked={measureId === m.id} onPick={() => setMeasureId(m.id)} />
                  ))}
                </div>
              </div>
            ))}
            {!showAll && !search ? (
              <button type="button" className="mfp-button mfp-button--text" onClick={() => setShowAll(true)}>
                {t.goals.viewAllMeasures(CATALOG.measures.length)}
              </button>
            ) : null}
          </>
        ) : null}
        {step === 3 ? (
          <>
            {type === 'performance' ? (
              <>
                <Field label={t.goals.performanceName} placeholder={t.goals.performanceNameHint} value={values.perfName} onChange={(e) => setValues({ ...values, perfName: e.target.value })} onBlur={settle} maxLength={60} />
                <Field label={t.goals.unit} value={values.unit} onChange={(e) => setValues({ ...values, unit: e.target.value })} onBlur={settle} maxLength={16} />
              </>
            ) : null}
            <Field
              label={t.goals.startValue}
              inputMode="decimal"
              {...(unit ? { unit: shownSymbol(unit) } : {})}
              value={start}
              error={tried && !waiting && !(startValue !== null && startValue > 0) ? t.progress.errorPositive : undefined}
              onChange={(e) => typed({ start: e.target.value })}
              help={latest ? t.goals.startValueHelp(formatDate(latest.date)) : undefined}
            />
            <Field
              label={t.goals.target}
              inputMode="decimal"
              {...(unit ? { unit: shownSymbol(unit) } : {})}
              value={values.target ?? ''}
              onChange={(e) => typed({ target: e.target.value })}
              error={tried && same ? t.goals.targetMustDiffer : tried && !(targetValue !== null && targetValue > 0) ? t.progress.errorPositive : undefined}
              help={startValue !== null && targetValue !== null && !same ? (targetValue < startValue ? t.goals.reduceBy : t.goals.increaseBy)(formatValue(Math.abs(startValue - targetValue), unit, short)) : undefined}
            />
            <GoalsDateField label={t.goals.deadline} optionalLabel={t.common.optional} value={values.deadline ?? ''} today={uc.today()} min={addDays(uc.today(), 1)} shortcuts="deadline" onChange={(next) => setValues({ ...values, deadline: next })} />
            <Field label={t.goals.name} value={title} maxLength={80} onChange={(e) => setValues({ ...values, title: e.target.value })} />
            {previousCount > 0 && measure ? (
              <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
                {t.goals.previousEntries(previousCount, lowerFirst(measureName(measure.id)))}
              </p>
            ) : null}
          </>
        ) : null}
      </div>
      {/* Not only from the list: "Medidas" and the choice of person above come here too. */}
      <DependentNotice household={hh} member={member} open={!proto} onCancel={() => navigate(back)} />
    </Screen>
  );
}

export function GoalEditPage() {
  const { goalId } = useParams();
  const household = useHousehold();
  const goal = useGoal(goalId);
  const uc = useGoalsUseCases();
  const navigate = useNavigate();
  const update = useUpdateGoal();
  const snackbar = useSnackbar();
  const [edits, setEdits] = useState<{ target?: string; deadline?: string; title?: string }>({});
  const [tried, setTried] = useState(false);
  useUnitsChange((changed) => {
    if (goal.data && changed(goal.data.unit)) setEdits(({ target: _, ...others }) => others);
  });
  const draftKey = household.data && goal.data ? [household.data.viewerMemberId, goal.data.goalId].join('|') : null;
  const forgetDraft = useFormDraft('edit-goal', draftKey, edits, ({ target, ...others }, changed) => setEdits(target === undefined || changed(goal.data!.unit) ? others : { ...others, target }));
  const original = goal.data;
  const changed =
    !!original &&
    ((edits.target !== undefined && edits.target !== formatNumber(original.targetValue, original.unit, true)) ||
      (edits.deadline !== undefined && edits.deadline !== (original.deadline ?? '')) ||
      (edits.title !== undefined && edits.title !== original.title));
  const leaving = useLeaveQuestion(changed, update.isPending);
  const hh: Household | undefined = household.data;
  const member: Member | undefined = hh?.members.find((m) => m.memberId === goal.data?.memberId);
  if (!hh || !goal.data || !member) return <LoadScreen of={[household, goal]} overline={t.nav.health} title={t.goals.editTitle} back={routes.goals.root()} />;
  const g = goal.data;
  const short = g.type === 'performance';
  const target = edits.target ?? formatNumber(g.targetValue, g.unit, true);
  const deadline = edits.deadline ?? g.deadline ?? '';
  const title = edits.title ?? g.title;
  const typedTarget = parseDecimal(target);
  const targetValue = typedTarget === null ? null : toStored(typedTarget, g.unit);
  const same = targetValue !== null && targetValue === g.initialValue;
  const valid = targetValue !== null && targetValue > 0 && !same && title.trim().length > 0 && title.trim().length <= 80;
  const back = `${routes.goals.root()}${memberQuery(hh, member)}`;
  const save = async (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (!valid || targetValue === null) return;
    try {
      await update.mutateAsync([g.goalId, { title: title.trim(), targetValue, deadline: deadline || null }]);
    } catch {
      snackbar({ text: t.workouts.saveFailed, tone: 'error' });
      return;
    }
    snackbar({ text: t.goals.updated });
    forgetDraft();
    navigate(back, { replace: true });
  };
  return (
    <Screen
      centered
      gap={4}
      aria-labelledby="goal-edit-title"
      bodyAs="form"
      bodyProps={{ id: 'goal-edit-form', onSubmit: (e: FormEvent) => void save(e), noValidate: true } as never}
      topBar={<HealthTopBar overline={overlineFor(hh, member, t.nav.health)} title={<span id="goal-edit-title">{t.goals.editTitle}</span>} back={leaving.ask ?? back} />}
      dock={
        <ActionDock aria-label={t.common.mainAction} role="group">
          <div className="mfp-goals-dock">
            <button type="submit" form="goal-edit-form" className="mfp-button mfp-button--primary mfp-button--lg" disabled={update.isPending}>
              {t.common.save}
            </button>
          </div>
        </ActionDock>
      }
    >
      <HealthHeader household={hh} member={member} to={(id) => `${routes.goals.root()}${id === hh.viewerMemberId ? '' : `?member=${id}`}`} guardianText={t.goals.guardianBanner} />
      <div className="mfp-goals-form mfp-goals-opt">
        <Field label={t.goals.startValue} value={formatValue(g.initialValue, g.unit, short)} disabled help={t.goals.startValueLockedHelp} />
        <Field label={t.goals.target} inputMode="decimal" unit={shownSymbol(g.unit)} value={target} onChange={(e) => setEdits({ ...edits, target: e.target.value })} error={tried && same ? t.goals.targetMustDiffer : undefined} />
        <GoalsDateField label={t.goals.deadline} optionalLabel={t.common.optional} value={deadline ?? ''} today={uc.today()} shortcuts="deadline" onChange={(next) => setEdits({ ...edits, deadline: next })} />
        <Field label={t.goals.name} value={title} maxLength={80} onChange={(e) => setEdits({ ...edits, title: e.target.value })} />
      </div>
      <DependentNotice household={hh} member={member} open onCancel={() => navigate(back)} />
      <DiscardDialog
        open={leaving.asking}
        onKeep={leaving.keep}
        onDiscard={() => {
          leaving.keep();
          forgetDraft();
          navigate(back, { replace: true });
        }}
      />
    </Screen>
  );
}

