// Tela Progresso: the goal's progress with chart and entries (RF-SAU-OBJETIVO-003, RF-SAU-PROGRESSO-001..006),
// the history of a measure without a goal (RF-SAU-PROGRESSO-005) and Medidas, the latest value of each measure.

import { ActionDock, Banner, Card, Dialog, Field, ListItemContent, ProgressTable, Screen, SegmentedControl, Sheet, StatGroup, iconButtonClass, listItemClass, useSnackbar } from '@mfp/ui';
import { routes, uiLocale } from '@mfp/web-navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useGoalsUseCases, useProtoState } from '../../../di/goals-dependencies.tsx';
import {
  addDays,
  authorName,
  canFixEntries,
  daysBetween,
  memberOf,
  monthsBefore,
  newestFirst,
  oldestFirst,
  parseDecimal,
  progressOf,
  validateEntry,
  type Goal,
  type GoalStatus,
  type Household,
  type Member,
  type ProgressEntry,
} from '../../../domain/health.ts';
import { BODY_FAT, BODY_WEIGHT, activeMeasures, groupName, measureById, skinfoldSites } from '../../../domain/measures.ts';
import { ChartIcon, ChevronIcon, GoalProgress, GoalsDateField, HealthHeader, HealthTopBar, LoadScreen, LoadState, SeriesChart, TrashIcon, goalValue, memberQuery, overlineFor, useMemberParam } from './common.tsx';
import { useFormsOver } from './form-draft.ts';
import { formatDate, formatDelta, formatTimeOf, localDateOf, formatValue, howToOf, inputNumber, lowerFirst, measureName, shownSymbol, subjectName, toStored, useUnitsChange, useUnitsChoice } from './format.ts';
import { DeleteGoalDialog, GoalActionsSheet, statusNotice } from './GoalsPage.tsx';
import { useAssessments, useCommand, useDeleteGoal, useGoal, useHistory, useHousehold, useMeasuresOverview, useUpdateGoal } from './state.ts';
import { t } from './texts.ts';

type Period = '2m' | '6m' | '1y' | 'all';
const MONTHS: Record<Exclude<Period, 'all'>, number> = { '2m': 2, '6m': 6, '1y': 12 };
const ENTRIES_SHOWN = 4;

type Overlay =
  | { readonly kind: 'record' }
  | { readonly kind: 'entry'; readonly entry: ProgressEntry }
  | { readonly kind: 'delete'; readonly entry: ProgressEntry }
  | { readonly kind: 'reached'; readonly goal: Goal; readonly value: number }
  | { readonly kind: 'actions' }
  | { readonly kind: 'deleteGoal' }
  | null;

/** How long until the deadline (RF-SAU-OBJETIVO-003 C03). */
function daysLeft(today: string, deadline: string): string {
  const days = daysBetween(today, deadline);
  return days > 1 ? t.goals.daysLeft(days) : days === 1 ? t.goals.daysLeftOne : days === 0 ? t.goals.dueToday : t.goals.overdue;
}

/**
 * "8 dez · registrado por Marina · nota: …" (RF-SAU-PROGRESSO-002: date, note and author when someone else recorded it).
 * The author is left out when he is no longer in the family: only his id is known.
 */
function entryMeta(household: Household, member: Member, entry: ProgressEntry, today: string, startLabel: string | null): string {
  const parts = [entry.date === today ? t.progress.today(formatDate(entry.date)) : formatDate(entry.date)];
  if (startLabel) parts.push(startLabel);
  const author = entry.createdBy === member.memberId ? undefined : authorName(household, entry.createdBy);
  if (author) parts.push(entry.createdBy === household.viewerMemberId ? t.progress.recordedByYou : t.progress.recordedBy(author));
  if (entry.note) parts.push(t.health.noteRef(entry.note));
  return parts.reduce((a, b) => t.health.joinDot(a, b));
}

interface Series {
  readonly household: Household;
  readonly member: Member;
  readonly entries: ReadonlyArray<ProgressEntry>;
  readonly goal: Goal | null;
  readonly title: string;
  readonly unit: string;
  readonly performance: boolean;
  readonly measureId: string | null;
  readonly performanceName: string | null;
}

/** Body shared by a goal and a measure: stats, progress, period, chart or table, and the entries. */
function SeriesBody(props: { readonly series: Series; readonly today: string; readonly table: boolean; readonly onTable: (on: boolean) => void; readonly focused: number | null; readonly onFocus: (i: number | null) => void; readonly onEntry: (e: ProgressEntry) => void; readonly suggest?: React.ReactNode }) {
  const { series, today } = props;
  const { goal, unit, performance, household, member } = series;
  const [period, setPeriod] = useState<Period>('2m');
  const [all, setAll] = useState(false);
  const chronological = oldestFirst(series.entries);
  const first = chronological[0];
  const last = chronological[chronological.length - 1];
  const single = chronological.length === 1;
  const fix = canFixEntries(household);
  // RN-SAU-PROGRESSO-005: 2 months by default (or what there is); the period can always be widened.
  const longHistory = !!goal && !!first && !single;
  const from = !longHistory || period === 'all' ? null : monthsBefore(today, MONTHS[period]);
  const windowed = from ? chronological.filter((e) => e.date >= from) : chronological;
  const periodLabel = goal && !single ? (period === 'all' ? t.progress.since(formatDate(first!.date)) : t.progress.lastMonths(MONTHS[period])) : first ? t.progress.since(formatDate(first.date)) : '';
  const value = (v: number) => formatValue(v, unit, performance);
  const startEntry = goal ? chronological.find((e) => e.isGoalInitial) : undefined;

  const stats = goal
    ? [
        { label: t.progress.current, value: value(goal.currentValue) },
        { label: t.goals.target, value: goalValue(goal, goal.targetValue, true) },
        { label: t.progress.remaining, value: goalValue(goal, goal.remaining) },
        { label: t.goals.deadline, value: goal.deadline ? formatDate(goal.deadline) : t.goals.noDeadline, ...(goal.deadline && goal.status === 'active' ? { detail: daysLeft(today, goal.deadline) } : {}) },
      ]
    : first && last
      ? [
          { label: t.progress.current, value: value(last.value) },
          { label: t.progress.since(formatDate(first.date)), value: formatDelta(Math.round((last.value - first.value) * 100) / 100, unit) },
        ]
      : [];
  const recent = newestFirst(series.entries).filter((e) => e !== startEntry);
  const listed = all ? newestFirst(series.entries) : [...recent.slice(0, ENTRIES_SHOWN), ...(startEntry ? [startEntry] : [])];
  const measure = measureById(series.measureId);

  return (
    <>
      {props.suggest}
      <div className="mfp-goals-split">
        <div className="mfp-goals-col">
          <StatGroup stats={stats} />
          {!goal && measure ? <p className="mfp-goals-howto">{t.progress.howToMeasure(lowerFirst(howToOf(measure)))}</p> : null}
          {goal && !single && !props.table ? (
            <div className="mfp-goals-progress">
              <GoalProgress goal={goal} large end={startEntry ? t.progress.startedAt(value(startEntry.value), formatDate(startEntry.date)) : null} />
            </div>
          ) : null}
          {longHistory ? (
            <SegmentedControl
              mode="pressed"
              label={t.progress.period}
              value={period}
              onChange={setPeriod}
              items={[
                { id: '2m', label: t.progress.period2m },
                { id: '6m', label: t.progress.period6m },
                { id: '1y', label: t.progress.period1y },
                { id: 'all', label: t.progress.periodAll },
              ]}
            />
          ) : null}
          {props.table ? (
            <>
              <button type="button" className="mfp-button mfp-button--text mfp-button--sm" style={{ alignSelf: 'flex-start' }} onClick={() => props.onTable(false)}>
                {t.progress.viewChart}
              </button>
              <ProgressTable dateLabel={t.progress.date} valueLabel={t.progress.value} rows={[...windowed].reverse().map((e) => ({ date: formatDate(e.date), value: value(e.value) }))} />
            </>
          ) : (
            <>
              <SeriesChart title={series.title} period={periodLabel} entries={windowed} target={goal?.targetValue} unit={unit} performance={performance} focused={props.focused} onFocusPoint={props.onFocus} />
              {single ? (
                <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }} role="status">
                  {t.progress.moreValuesHint}
                </p>
              ) : (
                <button type="button" className="mfp-button mfp-button--text mfp-button--sm" style={{ alignSelf: 'flex-start' }} onClick={() => props.onTable(true)}>
                  {t.progress.viewTable}
                </button>
              )}
            </>
          )}
        </div>
        {props.table ? null : (
          <div className="mfp-goals-col">
            <h2 className="mfp-text-title" style={{ margin: 0 }}>
              {t.progress.entries}
            </h2>
            <ul className="mfp-list mfp-list--divided" aria-label={t.progress.entries}>
              {listed.map((e) => {
                const startLabel = e === startEntry ? (single ? t.progress.startValueLower : t.progress.goalStart) : null;
                const content = <ListItemContent title={<span className="mfp-goals-num">{value(e.value)}</span>} meta={entryMeta(household, member, e, today, startLabel)} trailing={fix ? <ChevronIcon /> : undefined} />;
                return (
                  <li key={e.entryId}>
                    {fix ? (
                      <button type="button" className={listItemClass(false, 'mfp-list-item--interactive')} onClick={() => props.onEntry(e)}>
                        {content}
                      </button>
                    ) : (
                      <div className={listItemClass()}>{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            {!all && series.entries.length > listed.length ? (
              <button type="button" className="mfp-button mfp-button--text" onClick={() => setAll(true)}>
                {t.progress.viewAllEntries(series.entries.length)}
              </button>
            ) : null}
          </div>
        )}
      </div>
    </>
  );
}

/** Registrar (RF-SAU-PROGRESSO-001): value, date up to today and an optional note. */
function RecordSheet(props: {
  readonly open: boolean;
  readonly title: string;
  readonly label: string;
  readonly unit: string;
  readonly measureId: string | null;
  readonly help?: string | undefined;
  readonly today: string;
  readonly initial?: { readonly value: string; readonly date: string } | undefined;
  readonly choose?: { readonly value: string; readonly onChange: (id: string) => void } | undefined;
  readonly onClose: () => void;
  readonly onSave: (value: number, date: string, note: string) => Promise<void>;
}) {
  const [value, setValue] = useState(props.initial?.value ?? '');
  const [date, setDate] = useState(props.initial?.date ?? props.today);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const snackbar = useSnackbar();
  const [touched, setTouched] = useState(!!props.initial);
  useUnitsChange((changed) => {
    if (!changed(props.unit)) return;
    setValue(props.initial?.value ?? '');
    setTouched(!!props.initial);
  });
  const typed = parseDecimal(value);
  // Typed in the unit of whoever uses the app, kept in kg or cm (RN-SAU-PROGRESSO-012).
  const parsed = typed === null ? null : toStored(typed, props.unit);
  const errors = validateEntry({ value: parsed, date, measureId: props.measureId }, props.today);
  const range = props.measureId && measureById(props.measureId)?.group === 'skinfold';
  const valueError = touched && errors.value ? (errors.value === 'range' && range ? t.assessment.rangeError(2, 80) : t.progress.errorPositive) : undefined;
  const invalid = !!errors.value || !!errors.date;
  return (
    <Sheet open={props.open} title={props.title} onClose={props.onClose} closeLabel={t.common.close} dismissible={!busy}>
      <form
        className="mfp-goals-sheet-body"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          setTouched(true);
          if (invalid || parsed === null) return;
          setBusy(true);
          try {
            await props.onSave(parsed, date, note.trim());
          } catch {
            // The sheet stays open with what was typed (DIV-2085).
            snackbar({ text: t.workouts.saveFailed, tone: 'error' });
          } finally {
            setBusy(false);
          }
        }}
      >
        {props.choose ? (
          <div className="mfp-field">
            <label className="mfp-field__label" htmlFor="record-measure">
              {t.goals.stepMeasure}
            </label>
            <select className="mfp-field__input" id="record-measure" value={props.choose.value} onChange={(e) => props.choose!.onChange(e.target.value)}>
              {activeMeasures().map((m) => (
                <option key={m.id} value={m.id}>
                  {measureName(m.id)}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <Field label={props.label} inputMode="decimal" unit={shownSymbol(props.unit)} value={value} onChange={(e) => { setValue(e.target.value); setTouched(true); }} help={props.help} error={valueError} />
        <div className="mfp-field-row">
          <GoalsDateField label={t.progress.date} value={date} today={props.today} max={props.today} shortcuts="record" onChange={(next) => { setDate(next); setTouched(true); }} error={errors.date ? t.progress.errorFutureDate : undefined} />
        </div>
        <Field label={t.health.note} optionalLabel={t.common.optional} placeholder={t.progress.notePlaceholder} value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
        <div className="mfp-goals-sheet-dock" data-sheet-actions>
          <button type="submit" className="mfp-button mfp-button--primary mfp-button--lg" disabled={busy || (touched && invalid)}>
            {t.progress.saveEntry}
          </button>
        </div>
      </form>
    </Sheet>
  );
}

/** Corrigir um registro (RF-SAU-PROGRESSO-003); the goal's start entry is corrected, never deleted (-004). */
function EntrySheet(props: { readonly entry: ProgressEntry; readonly series: Series; readonly today: string; readonly onClose: () => void; readonly onDelete: (e: ProgressEntry) => void; readonly onSave: (e: ProgressEntry, value: number, date: string, note: string | null) => Promise<void> }) {
  const { entry, series } = props;
  const [value, setValue] = useState(inputNumber(entry.value, entry.unit));
  const [date, setDate] = useState(entry.date);
  const [note, setNote] = useState(entry.note ?? '');
  useUnitsChange((changed) => {
    if (changed(entry.unit)) setValue(inputNumber(entry.value, entry.unit));
  });
  const [busy, setBusy] = useState(false);
  const snackbar = useSnackbar();
  const start = !!entry.isGoalInitial && !!series.goal;
  const typed = parseDecimal(value);
  const parsed = typed === null ? null : toStored(typed, entry.unit);
  const errors = validateEntry({ value: parsed, date, measureId: series.measureId }, props.today);
  const author = memberOf(series.household, entry.createdBy);
  const time = entry.createdAt ? formatTimeOf(entry.createdAt) : null;
  return (
    <Sheet open title={start ? t.progress.startEntryTitle(formatDate(entry.date)) : t.progress.entryTitle(formatDate(entry.date))} onClose={props.onClose} closeLabel={t.common.close} dismissible={!busy}>
      <form
        className="mfp-goals-sheet-body"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          if (errors.value || errors.date || parsed === null) return;
          setBusy(true);
          try {
            await props.onSave(entry, parsed, date, start ? null : note.trim() || null);
          } catch {
            // The sheet stays open with what was typed (DIV-2085).
            snackbar({ text: t.workouts.saveFailed, tone: 'error' });
          } finally {
            setBusy(false);
          }
        }}
      >
        {start ? (
          <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
            {t.progress.startEntryBody(series.goal!.title)}
          </p>
        ) : author && time ? (
          <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
            {t.progress.entryMeta(author.memberId === series.household.viewerMemberId ? t.health.memberYou : author.displayName, formatDate(entry.createdAt ? localDateOf(entry.createdAt) : entry.date), time)}
          </p>
        ) : null}
        <Field label={series.title} inputMode="decimal" unit={shownSymbol(entry.unit)} value={value} onChange={(e) => setValue(e.target.value)} error={errors.value ? t.progress.errorPositive : undefined} />
        <GoalsDateField label={t.progress.date} value={date} today={props.today} max={props.today} shortcuts="record" onChange={setDate} error={errors.date ? t.progress.errorFutureDate : undefined} />
        {start ? null : <Field label={t.health.note} optionalLabel={t.common.optional} value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />}
        <div className="mfp-goals-sheet-dock" data-sheet-actions>
          {start || entry.isOtherGoalInitial ? null : (
            <button type="button" className={iconButtonClass('outline', 'lg')} aria-label={t.progress.deleteEntry} disabled={busy} onClick={() => props.onDelete(entry)}>
              <TrashIcon />
            </button>
          )}
          <button type="submit" className="mfp-button mfp-button--primary mfp-button--lg" disabled={busy}>
            {t.common.save}
          </button>
        </div>
      </form>
    </Sheet>
  );
}

/** Goal or measure page: the series, its overlays and the "Registrar" dock. */
function SeriesScreen(props: { readonly series: Series; readonly overline: string; readonly back: string; readonly suggest?: React.ReactNode }) {
  const { series } = props;
  const { goal, household, member } = series;
  const uc = useGoalsUseCases();
  const proto = useProtoState();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const today = uc.today();
  const [table, setTable] = useState(proto === 'tabela');
  const [focused, setFocused] = useState<number | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [understood, setUnderstood] = useState(false);
  const record = useCommand(uc.recordProgress);
  const updateEntry = useCommand(uc.updateProgressEntry);
  const removeEntry = useCommand(uc.deleteProgressEntry);
  const updateGoal = useUpdateGoal();
  /** The confirmation closed with the tap: what the service refused, or did not answer, is said here (DIV-2180). */
  const notSaved = () => snackbar({ text: t.workouts.saveFailed, tone: 'error' });
  const removeGoal = useDeleteGoal();
  const seeded = useRef(false);
  const fix = canFixEntries(household);

  const save = async (value: number, date: string, note: string) => {
    await record.mutateAsync([{ memberId: member.memberId, ...(series.measureId ? { measureId: series.measureId } : { performanceName: series.performanceName ?? '', unit: series.unit }), value, date, ...(note ? { note } : {}) }]);
    setOverlay(null);
    if (goal) {
      const latest = newestFirst(series.entries)[0];
      const current = !latest || date >= latest.date ? value : goal.currentValue;
      const after = progressOf(goal.initialValue, current, goal.targetValue);
      if (after.targetReached && goal.status === 'active') return setOverlay({ kind: 'reached', goal, value: current });
      snackbar({ text: t.progress.recorded(goalValue(goal, after.remaining)) });
    } else snackbar({ text: t.progress.recordedNoGoal });
  };

  // The prototype state of the page (fake adapters only), once the series is there.
  useEffect(() => {
    if (seeded.current || !proto) return;
    seeded.current = true;
    const chronological = oldestFirst(series.entries);
    const recent = newestFirst(series.entries).filter((e) => !e.isGoalInitial);
    if (proto === 'foco') setFocused(Math.min(4, chronological.length - 1));
    if (proto === 'registrar' || proto === 'erro') setOverlay({ kind: 'record' });
    if (proto === 'registro' && recent[1]) setOverlay({ kind: 'entry', entry: recent[1] });
    if (proto === 'excluir' && recent[1]) setOverlay({ kind: 'delete', entry: recent[1] });
    if (proto === 'partida') {
      const start = chronological.find((e) => e.isGoalInitial);
      if (start) setOverlay({ kind: 'entry', entry: start });
    }
    if (proto === 'registrado') void save(80.9, today, '');
    if (proto === 'acoesDependente') setOverlay({ kind: 'actions' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proto]);

  const recordTitle = series.measureId ? t.progress.recordMeasure(lowerFirst(series.title)) : t.progress.record;
  const setStatus = async (next: GoalStatus) => {
    setOverlay(null);
    if (!goal) return;
    try {
      await updateGoal.mutateAsync([goal.goalId, { status: next }]);
    } catch {
      return notSaved();
    }
    snackbar({ text: statusNotice(next) });
    navigate(`${routes.goals.root()}?${new URLSearchParams({ ...(member.memberId !== household.viewerMemberId ? { member: member.memberId } : {}), ...(next === 'active' ? {} : { status: next }) }).toString()}`);
  };

  return (
    <Screen
      centered
      gap={4}
      aria-labelledby="series-title"
      topBar={<HealthTopBar large={member.kind !== 'dependent'} overline={props.overline} title={<span id="series-title">{goal ? goal.title : series.title}</span>} back={props.back} more={goal && (fix || member.memberId === household.viewerMemberId) ? () => setOverlay({ kind: 'actions' }) : undefined} />}
      // A delete confirmation hides the dock, as the prototype's excluir state does.
      dock={
        overlay?.kind === 'delete' || overlay?.kind === 'deleteGoal' ? null : (
        <ActionDock aria-label={t.common.mainAction} role="group">
          <div className="mfp-goals-dock">
            <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" onClick={() => setOverlay({ kind: 'record' })}>
              {recordTitle}
            </button>
          </div>
        </ActionDock>
        )
      }
    >
      <HealthHeader
        household={household}
        member={member}
        to={(id) => `${goal ? routes.goals.root() : routes.measurements.root()}${id === household.viewerMemberId ? '' : `?member=${id}`}`}
        guardianText={t.progress.guardianBanner}
        ownText={t.progress.ownDependentBanner}
      />
      <SeriesBody series={series} today={today} table={table} onTable={setTable} focused={focused} onFocus={setFocused} onEntry={(entry) => setOverlay({ kind: 'entry', entry })} suggest={props.suggest} />

      {overlay?.kind === 'record' ? (
        <RecordSheet
          open
          title={recordTitle}
          label={series.title}
          unit={series.unit}
          measureId={series.measureId}
          help={goal ? t.progress.countsFor(goal.title) : undefined}
          today={today}
          initial={proto === 'erro' ? { value: '0', date: addDays(today, 3) } : proto === 'registrar' ? { value: inputNumber(80.9, series.unit), date: today } : undefined}
          onClose={() => setOverlay(null)}
          onSave={save}
        />
      ) : null}
      {/* Mounted only while open: what was changed and discarded does not come back (RN-APP-TELA-006). */}
      {overlay?.kind === 'entry' ? (
        <EntrySheet
          entry={overlay.entry}
          series={series}
          today={today}
          onClose={() => setOverlay(null)}
          onDelete={(entry) => setOverlay({ kind: 'delete', entry })}
          onSave={async (entry, value, date, note) => {
            await updateEntry.mutateAsync([entry.entryId, { value, date, ...(note !== null || !entry.isGoalInitial ? { note } : {}) }]);
            setOverlay(null);
          }}
        />
      ) : null}
      <Dialog
        open={overlay?.kind === 'delete'}
        alert={false}
        title={overlay?.kind === 'delete' ? t.progress.deleteTitle(formatDate(overlay.entry.date)) : ''}
        body={overlay?.kind === 'delete' ? t.progress.deleteBody(formatValue(overlay.entry.value, overlay.entry.unit, series.performance)) : ''}
        onClose={() => setOverlay(null)}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={() => overlay?.kind === 'delete' && setOverlay({ kind: 'entry', entry: overlay.entry })}>
              {t.common.cancel}
            </button>
            <button
              type="button"
              className="mfp-button mfp-button--danger"
              onClick={async () => {
                if (overlay?.kind !== 'delete') return;
                setOverlay(null);
                try {
                  await removeEntry.mutateAsync([overlay.entry.entryId]);
                  snackbar({ text: t.progress.entryDeleted });
                } catch {
                  notSaved();
                }
              }}
            >
              {t.common.delete}
            </button>
          </>
        }
      />
      <Dialog
        open={overlay?.kind === 'reached'}
        alert={false}
        title={overlay?.kind === 'reached' ? t.goals.reachedTitle(goalValue(overlay.goal, overlay.goal.targetValue, true)) : ''}
        body={overlay?.kind === 'reached' ? t.goals.reachedBody(overlay.goal.title) : ''}
        onClose={() => setOverlay(null)}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={() => setOverlay(null)}>
              {t.common.notNow}
            </button>
            <button type="button" className="mfp-button mfp-button--primary" onClick={() => void setStatus('completed')}>
              {t.goals.completeGoal}
            </button>
          </>
        }
      />
      <GoalActionsSheet goal={overlay?.kind === 'actions' ? goal : null} onClose={() => setOverlay(null)} onDelete={() => setOverlay({ kind: 'deleteGoal' })} onStatus={(_, s) => void setStatus(s)} />
      <DeleteGoalDialog
        goal={overlay?.kind === 'deleteGoal' ? goal : null}
        understood={understood}
        onUnderstood={setUnderstood}
        onClose={() => setOverlay(null)}
        onArchive={() => void setStatus('archived')}
        onDelete={async (g) => {
          setOverlay(null);
          try {
            await removeGoal.mutateAsync([g.goalId]);
          } catch {
            return notSaved();
          }
          snackbar({ text: t.goals.deletedNotice });
          navigate(props.back);
        }}
      />
    </Screen>
  );
}

/** /goals/:goalId — the goal's progress (Progresso, estado objetivo and the states over it). */
export function GoalProgressPage() {
  useUnitsChoice();
  useFormsOver();
  const { goalId } = useParams();
  const household = useHousehold();
  const goal = useGoal(goalId);
  const history = useHistory(goal.data ? { memberId: goal.data.memberId, goalId: goal.data.goalId } : null);
  const hh = household.data;
  const member = hh && goal.data ? memberOf(hh, goal.data.memberId) : undefined;
  if (!hh || !goal.data || !member || !history.data) return <LoadScreen of={[household, goal, history]} overline={t.nav.health} title={t.nav.goals} back={routes.goals.root()} />;
  const g = goal.data;
  const title = subjectName(g);
  const series: Series = { household: hh, member, entries: history.data.items, goal: g, title, unit: g.unit, performance: g.type === 'performance', measureId: g.measureId ?? null, performanceName: g.performanceName ?? null };
  const overline = member.kind === 'dependent' ? t.health.overlineMember(member.displayName) : t.progress.goalOverline(lowerFirst(g.type === 'performance' ? t.goals.typePerformance : title));
  return <SeriesScreen key={g.goalId} series={series} overline={overline} back={`${routes.goals.root()}${memberQuery(hh, member)}`} />;
}

/** /measurements/:measureId — the history of a measure; without an active goal it suggests one (RF-SAU-PROGRESSO-005). */
export function MeasurePage() {
  useUnitsChoice();
  useFormsOver();
  const { measureId } = useParams();
  const household = useHousehold();
  const [member, familyRead] = useMemberParam(household);
  const history = useHistory(member && measureId ? { memberId: member.memberId, measureId } : null);
  const overview = useMeasuresOverview(member?.memberId);
  const [dismissed, setDismissed] = useState(false);
  const hh = household.data;
  if (!hh || !member || !history.data || !measureId) return <LoadScreen of={[familyRead, history]} overline={t.nav.health} title={t.nav.measurements} back={routes.measurements.root()} />;
  const forMember = memberQuery(hh, member);
  const goal = overview.data?.find((s) => s.latest.measureId === measureId)?.goal ?? null;
  const title = measureName(measureId);
  const series: Series = { household: hh, member, entries: history.data.items, goal: null, title, unit: measureById(measureId)?.unit ?? '', performance: false, measureId, performanceName: null };
  const suggest =
    !goal && !dismissed && history.data.items.length > 0 && measureId !== BODY_FAT ? (
      <Banner
        className="mfp-goals-suggest"
        icon={<ChartIcon />}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to={`${routes.goals.root()}/new?${new URLSearchParams({ ...(forMember ? { member: member.memberId } : {}), measure: measureId }).toString()}`} className="mfp-button mfp-button--outline mfp-button--sm">
              {t.progress.createMeasureGoal(lowerFirst(title))}
            </Link>
            <button type="button" className="mfp-button mfp-button--text mfp-button--sm" onClick={() => setDismissed(true)}>
              {t.common.notNow}
            </button>
          </div>
        }
      >
        {t.progress.suggestGoal}
      </Banner>
    ) : null;
  return <SeriesScreen key={measureId} series={series} overline={overlineFor(hh, member, t.nav.health)} back={`${routes.measurements.root()}${forMember}`} suggest={suggest} />;
}

/** /measurements — Medidas: latest value of each measure, grouped, and the body assessment card. */
export function MeasurementsPage() {
  useUnitsChoice();
  useFormsOver();
  const household = useHousehold();
  const [member, familyRead] = useMemberParam(household, 'viewer');
  const overview = useMeasuresOverview(member?.memberId);
  const history = useHistory(member ? { memberId: member.memberId } : null);
  const uc = useGoalsUseCases();
  const snackbar = useSnackbar();
  const record = useCommand(uc.recordProgress);
  const [recording, setRecording] = useState(false);
  const [measureId, setMeasureId] = useState(BODY_WEIGHT);
  // Who left the family with a sheet open gave place to the viewer: what the sheet saves would go to the wrong person (DIV-2144).
  useEffect(() => setRecording(false), [member?.memberId]);
  const assessments = useAssessments(member?.memberId);
  const lastAssessment = assessments.data?.[0];
  if (!household.data || !member) return <LoadScreen of={[familyRead]} overline={t.nav.health} title={t.nav.measurements} />;
  const hh = household.data;
  const forMember = memberQuery(hh, member);
  const items = overview.data ?? [];
  const groups = [
    { label: t.progress.groupWeightComposition, ids: ['body_weight', 'body_composition'] },
    { label: groupName('circumference', uiLocale()), ids: ['circumference'] },
    { label: groupName('skinfold', uiLocale()), ids: ['skinfold'] },
  ];
  const assessmentSites = lastAssessment?.protocolId ? skinfoldSites(lastAssessment.protocolId) : 0;
  const unit = measureById(measureId)?.unit ?? 'kg';
  return (
    <Screen
      centered
      gap={4}
      aria-labelledby="measures-title"
      topBar={<HealthTopBar overline={overlineFor(hh, member, t.nav.health)} title={<span id="measures-title">{t.nav.measurements}</span>} />}
      dock={
        <ActionDock aria-label={t.common.mainAction} role="group" withTabBar>
          <div className="mfp-goals-dock">
            <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" onClick={() => setRecording(true)}>
              {t.progress.recordAnyMeasure}
            </button>
          </div>
        </ActionDock>
      }
    >
      <HealthHeader household={hh} member={member} to={(id) => `${routes.measurements.root()}${id === hh.viewerMemberId ? '' : `?member=${id}`}`} guardianText={t.progress.guardianBanner} ownText={t.progress.ownDependentBanner} />
      {overview.isPending || overview.error ? <LoadState of={[overview]} /> : null}
      <div className="mfp-goals-split">
        <div className="mfp-goals-col">
          {groups.map((g) => {
            const rows = items.filter((s) => g.ids.includes(measureById(s.latest.measureId)?.group ?? ''));
            if (rows.length === 0) return null;
            return (
              <div key={g.label} className="mfp-goals-col" style={{ gap: 'var(--mfp-space-4)' }}>
                <p className="mfp-goals-group">{g.label}</p>
                <ul className="mfp-list mfp-list--divided">
                  {rows.map(({ latest, goal }) => {
                    const estimated = latest.source === 'estimated_from_skinfolds';
                    const sites = latest.assessmentId && latest.assessmentId === lastAssessment?.assessmentId && measureById(latest.measureId)?.group === 'skinfold' ? assessmentSites : 0;
                    const meta = [formatDate(latest.date), goal ? t.progress.goalRef(lowerFirst(goal.title)) : null, estimated ? t.progress.fromSkinfolds : null, sites ? t.assessment.skinfoldShort(sites) : null]
                      .filter((x): x is string => !!x)
                      .reduce((a, b) => t.health.joinDot(a, b));
                    const text = formatValue(latest.value, latest.unit);
                    return (
                      <li key={latest.entryId}>
                        <Link to={goal ? `${routes.goals.root()}/${goal.goalId}` : `${routes.measurements.root()}/${latest.measureId}${forMember}`} className={listItemClass(false, 'mfp-list-item--interactive')}>
                          <ListItemContent title={measureName(latest.measureId)} meta={meta} trailing={<span className="mfp-goals-value">{estimated ? t.progress.estimatedValue(text) : text}</span>} />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
        <div className="mfp-goals-col">
          <Card as="section" titleAs="h2" title={t.progress.assessmentTitle}>
            <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: '6px 0 0' }}>
              {lastAssessment ? t.progress.assessmentBody(formatDate(lastAssessment.date), t.assessment.skinfoldShort(assessmentSites)) : t.progress.assessmentBodyFirst}
            </p>
            <Link to={`${routes.measurements.root()}/assessment${forMember}`} className="mfp-button mfp-button--outline mfp-button--sm" style={{ marginTop: 12 }}>
              {t.assessment.new}
            </Link>
          </Card>
        </div>
      </div>
      {recording ? (
        <RecordSheet
          open
          title={t.progress.recordAnyMeasure}
          label={measureName(measureId)}
          unit={unit}
          measureId={measureId}
          today={uc.today()}
          choose={{ value: measureId, onChange: setMeasureId }}
          onClose={() => {
            setRecording(false);
            setMeasureId(BODY_WEIGHT);
          }}
          onSave={async (value, date, note) => {
            await record.mutateAsync([{ memberId: member.memberId, measureId, value, date, ...(note ? { note } : {}) }]);
            setRecording(false);
            snackbar({ text: t.progress.recordedNoGoal });
          }}
        />
      ) : null}
    </Screen>
  );
}

