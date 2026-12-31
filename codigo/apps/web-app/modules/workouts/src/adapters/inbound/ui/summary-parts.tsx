// Parts of ResumoTreino shared by the summary before saving and by the one of a workout already saved: the numbers, the
// muscle map, each exercise with its sets and what "Atualizar o treino" would take (RF-SAU-EXECUCAO-017).

import { Button, Card, Field, MuscleLegend, MuscleMap, StatGroup } from '@mfp/ui';
import { uiLocale } from '@mfp/web-navigation';
import { useState, type FormEvent } from 'react';
import { muscleName } from '../../../domain/exercises.ts';
import { doneSets, isDone, perDumbbell, recordSets, roundHalf, setOneRm, setValues, weighted, type SessionChanges, type SessionExercise, type SessionSet, type SessionSummary } from '../../../domain/session.ts';
import { timerModeOf, type Muscle } from '../../../domain/workouts.ts';
import { Icon } from './session-icons.tsx';
import { loadUnitLabel, storedLoad, useLoadUnitChange } from './load-unit.ts';
import { formatKg, formatLoad, formatNumber, formatRest, listAnd, loadAccepted, parseNumber, repsAccepted } from './session-format.ts';
import { parseSetTime, setTime } from './set-time.ts';
import { t } from './texts.ts';

/** Exercises listed before "Ver os outros". */
export const EXERCISES_SHOWN = 4;

const muscleList = (muscles: ReadonlyArray<Muscle>) => listAnd(muscles.map((m) => muscleName(m, uiLocale()).toLocaleLowerCase(uiLocale())));

/** "Mandou bem, Guilherme. Você bateu 2 recordes hoje." */
export const praise = (name: string, { recordCount }: Pick<SessionSummary, 'recordCount'>): string =>
  recordCount > 0 ? t.summary.subtitle(name, recordCount === 1 ? t.summary.countRecordsOne(1) : t.summary.countRecords(recordCount)) : t.summary.subtitleNoRecords(name);

/** What "Atualizar o treino" would take, one line for each change (SAU-P-43). */
export const changeLinesOf = (changes: SessionChanges, workoutName: string | null): string[] => [
  ...changes.swaps.map((x) => t.summary.updateWorkoutHelp(x.from, x.to, workoutName ?? '')),
  ...changes.added.map((name) => t.summary.changeAdded(name, workoutName ?? '')),
  ...changes.setCounts.map((x) => t.health.joinDot(x.name, setCountText(x.count))),
  ...changes.rests.map((x) => t.health.joinDot(x.name, t.session.restChip(formatRest(x.seconds)))),
  ...changes.supersets.map((names) => t.health.joinDot(t.workouts.superset, listAnd(names))),
  ...changes.supersetsUndone.map((names) => t.summary.changeSupersetUndone(listAnd(names))),
  ...(changes.reordered ? [t.summary.changeOrder] : []),
];

const setCountText = (count: number): string => (count === 1 ? t.health.countSetsOne(1) : t.health.countSets(count));

export function SummaryStats({ summary }: { readonly summary: SessionSummary }) {
  return (
    <StatGroup
      className="mfp-rs-stats"
      stats={[
        { label: t.summary.duration, value: t.health.durationMinutes(summary.durationMinutes) },
        { label: t.summary.volume, value: formatKg(summary.volumeKg) },
        { label: t.summary.sets, value: formatNumber(summary.setCount) },
        { label: t.summary.records, value: formatNumber(summary.recordCount), accent: summary.recordCount > 0 },
      ]}
    />
  );
}

export function MusclesCard({ summary }: { readonly summary: SessionSummary }) {
  return (
    <Card>
      <h2 className="mfp-card__title">{t.summary.musclesWorked}</h2>
      <MuscleMap
        style={{ marginTop: 12 }}
        primary={summary.musclesPrimary}
        secondary={summary.musclesSecondary}
        frontCaption={t.health.mapFront}
        backCaption={t.health.mapBack}
        frontLabel={t.health.joinDot(t.health.mapFront, t.exercises.primaryList(muscleList(summary.musclesPrimary)))}
        backLabel={t.health.joinDot(t.health.mapBack, t.exercises.secondaryList(muscleList(summary.musclesSecondary)))}
      />
      <MuscleLegend primary={t.health.musclePrimary} secondary={t.health.muscleSecondary} />
    </Card>
  );
}

/**
 * One exercise of the summary: its sets (load × reps), the "Recorde" mark and the estimated 1RM per set. Tapping a set
 * opens its fields under the table; without `onCorrect` the sets are only for reading. `typed`: the prototype's corrigir
 * state.
 */
export function ExerciseSets({ exercise, onCorrect, typed }: { readonly exercise: SessionExercise; readonly onCorrect?: (set: number, values: SessionSet) => void; readonly typed?: { readonly set: number; readonly load: string } }) {
  const [editing, setEditing] = useState<number | null>(typed?.set ?? null);
  const records = recordSets(exercise);
  const count = doneSets(exercise);
  const head = setCountText(count);
  return (
    <section className="mfp-rs-ex">
      <h3>
        {exercise.exerciseName} <span>{perDumbbell(exercise) ? t.health.joinDot(head, t.health.perDumbbell) : head}</span>
      </h3>
      {exercise.swappedFrom ? <p className="mfp-rs-swapped">{t.summary.swappedToday(exercise.swappedFrom.exerciseName)}</p> : null}
      <table className="mfp-rs-sets">
        <thead>
          <tr>
            <th scope="col">{t.health.colSet}</th>
            <th scope="col">{exercise.sets.some((set) => isDone(set) && timedSet(exercise, set)) ? t.session.timeColumn : t.summary.colWeightReps}</th>
            <th scope="col">{t.summary.col1rm}</th>
          </tr>
        </thead>
        <tbody>
          {exercise.sets.map((set, i) =>
            isDone(set) ? (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>
                  {onCorrect ? (
                    <button type="button" aria-label={`${t.summary.editSet(i + 1)}: ${valueText(exercise, set)}`} aria-expanded={editing === i} onClick={() => setEditing(editing === i ? null : i)}>
                      {valueText(exercise, set)}
                      {records.has(i) ? (
                        <span className="mfp-set-row__record">
                          <Icon d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" />
                          {t.health.recordBadge}
                        </span>
                      ) : null}
                    </button>
                  ) : (
                    <span className="mfp-rs-value">
                      {valueText(exercise, set)}
                      {records.has(i) ? (
                        <span className="mfp-set-row__record">
                          <Icon d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" />
                          {t.health.recordBadge}
                        </span>
                      ) : null}
                    </span>
                  )}
                </td>
                <td>{oneRmCell(exercise, set.reps, setOneRm(set))}</td>
              </tr>
            ) : null,
          )}
        </tbody>
      </table>
      {onCorrect && editing !== null && exercise.sets[editing] ? (
        <EditSet
          key={editing}
          exercise={exercise}
          index={editing}
          {...(typed ? { load: typed.load } : {})}
          onDone={(values) => {
            setEditing(null);
            if (values) onCorrect(editing, values);
          }}
        />
      ) : null}
    </section>
  );
}

/** "19,5 kg", "— (mais de 12)" above 12 reps, "—" without load (RN-SAU-EXERCICIO-006). */
function oneRmCell(ex: SessionExercise, reps: number | undefined, oneRm: number | null): string {
  if (!weighted(ex)) return '—';
  if (reps !== undefined && reps > 12) return t.summary.oneRmOverReps(formatNumber(12));
  return oneRm === null ? '—' : formatKg(roundHalf(oneRm));
}

/**
 * What was done tells a time from repetitions: a workout already saved keeps its repetitions when the exercise is counted
 * by time today (RN-SAU-TREINO-006). Only an empty set follows the exercise.
 */
const timedSet = (ex: SessionExercise, set: SessionSet): boolean => set.reps === undefined && (set.durationSeconds !== undefined || timerModeOf(ex) !== null);

/** "14 kg × 12", "12 repetições" or the time of a timed set. */
const valueText = (ex: SessionExercise, set: SessionSet): string =>
  timedSet(ex, set) ? setTime(set.durationSeconds ?? 0) : weighted(ex) && set.loadKg !== undefined ? t.health.setWeightReps(formatKg(set.loadKg), formatNumber(set.reps ?? 0)) : set.reps === 1 ? t.health.countRepsOne(1) : t.health.countReps(set.reps ?? 0);

/** The fields that correct a set; "Pronto" (or the keyboard's send key) takes them when they are filled. */
function EditSet({ exercise, index, load: typedLoad, onDone }: { readonly exercise: SessionExercise; readonly index: number; readonly load?: string; readonly onDone: (values: SessionSet | null) => void }) {
  const set = exercise.sets[index]!;
  const timed = timedSet(exercise, set);
  const count = timed ? set.durationSeconds : set.reps;
  const keptLoad = set.loadKg === undefined ? '' : formatLoad(set.loadKg);
  const [load, setLoad] = useState(typedLoad ?? keptLoad);
  useLoadUnitChange(() => setLoad(keptLoad));
  const [reps, setReps] = useState(count === undefined ? '' : timed ? setTime(count) : formatNumber(count));
  const typedKg = weighted(exercise) ? parseNumber(load) : null;
  // With the text as it came, the load stays the one kept: reading it back from lb would change it.
  const kg = typedKg === null ? null : set.loadKg !== undefined && load === keptLoad ? set.loadKg : storedLoad(typedKg);
  // A time comes already checked (RN-SAU-EXECUCAO-017).
  const n = timed ? parseSetTime(reps) : parseNumber(reps);
  const filled = n !== null && (timed || repsAccepted(Math.round(n))) && (kg !== null ? loadAccepted(kg) : !weighted(exercise) || set.loadKg === undefined);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!filled) return;
    const total = Math.round(n);
    onDone(setValues({ ...(timed ? { durationSeconds: total } : { reps: total }), ...(kg !== null ? { loadKg: kg } : {}) }));
  };
  return (
    <form className="mfp-rs-edit" aria-label={t.summary.editSet(index + 1)} onSubmit={submit}>
      {weighted(exercise) ? <Field label={t.health.joinDot(t.health.setN(index + 1), loadUnitLabel())} inputMode="decimal" enterKeyHint="done" value={load} onChange={(e) => setLoad(e.target.value)} /> : null}
      <Field label={timed ? t.session.timeColumn : t.health.colReps} inputMode={timed ? 'text' : 'numeric'} enterKeyHint="done" value={reps} onChange={(e) => setReps(e.target.value)} />
      <Button type="submit" disabled={!filled}>
        {t.summary.editDone}
      </Button>
    </form>
  );
}
