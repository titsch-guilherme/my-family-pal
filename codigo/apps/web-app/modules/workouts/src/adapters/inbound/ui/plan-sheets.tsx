// Sheets and dialogs of TreinosPlano: the exercise's actions (RF-SAU-TREINO-012..-014), the targets of each set and the
// rest (RF-SAU-TREINO-011, -015), the swap (RF-SAU-TREINO-014), the superset partner (RF-SAU-TREINO-013), the copy to
// another member (RF-SAU-TREINO-016) and the muscles of the day.

import { Badge, Checkbox, Dialog, Field, ListItemContent, ListItemIcon, MuscleLegend, MuscleMap, Sheet, SetTable, iconButtonClass, listItemClass } from '@mfp/ui';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router';
import { useLibraryUseCases } from '../../../di/workouts-dependencies.tsx';
import { copyTargets } from '../../../domain/members.ts';
import { applyLoadToNext, editedMinutes, withLoad } from '../../../domain/plan.ts';
import type { ExerciseSummary, Household, Member, Muscle, SetTarget, Workout, WorkoutExercise } from '../../../domain/workouts.ts';
import { CloseIcon, DownIcon, EditIcon, ExerciseArt, LinkIcon, SearchIcon, SwapIcon, TrashIcon, UpIcon, keys } from './library-common.tsx';
import { clock, dot, duration, equipment, exerciseMeta, list, lowerFirst, muscle, num, parseClock, parseNumber, setValue, target } from './library-format.ts';
import { loadUnitLabel, shownLoad, storedLoad, useLoadUnitChange } from './load-unit.ts';
import { parseSetTime, setTime } from './set-time.ts';
import { t } from './texts.ts';

const item = (extra = '') => listItemClass(false, `mfp-list-item--interactive ${extra}`.trim());

export function ExerciseActionsSheet(props: {
  readonly exercise: WorkoutExercise | null;
  readonly canUp: boolean;
  readonly canDown: boolean;
  readonly onSets: () => void;
  readonly onSwap: () => void;
  readonly onSuperset: () => void;
  readonly onMove: (direction: -1 | 1) => void;
  readonly onRemove: () => void;
  readonly onClose: () => void;
}) {
  const e = props.exercise;
  return (
    <Sheet open={!!e} title={e?.exerciseName ?? ''} onClose={props.onClose} closeLabel={t.common.close}>
      {e ? (
        <ul className="mfp-list tp-sheet-list">
          <li>
            <button type="button" className={item()} onClick={props.onSets}>
              <ListItemContent leading={<ListItemIcon><EditIcon /></ListItemIcon>} title={t.workouts.actionEditSets} meta={dot(target(e), clock(e.restSeconds))} />
            </button>
          </li>
          <li>
            <button type="button" className={item()} onClick={props.onSwap}>
              <ListItemContent leading={<ListItemIcon><SwapIcon /></ListItemIcon>} title={t.workouts.actionSwap} meta={t.workouts.actionSwapHelp} />
            </button>
          </li>
          <li>
            <button type="button" className={item()} onClick={props.onSuperset}>
              <ListItemContent leading={<ListItemIcon><LinkIcon /></ListItemIcon>} title={t.workouts.actionSuperset} meta={t.workouts.actionSupersetHelp} />
            </button>
          </li>
          {props.canUp ? (
            <li>
              <button type="button" className={item()} onClick={() => props.onMove(-1)}>
                <ListItemContent leading={<ListItemIcon><UpIcon /></ListItemIcon>} title={t.workouts.moveUp} />
              </button>
            </li>
          ) : null}
          {props.canDown ? (
            <li>
              <button type="button" className={item()} onClick={() => props.onMove(1)}>
                <ListItemContent leading={<ListItemIcon><DownIcon /></ListItemIcon>} title={t.workouts.moveDown} />
              </button>
            </li>
          ) : null}
          <li>
            <button type="button" className={item('tp-danger')} onClick={props.onRemove}>
              <ListItemContent leading={<ListItemIcon tone="danger"><TrashIcon /></ListItemIcon>} title={t.workouts.removeFromDay} />
            </button>
          </li>
        </ul>
      ) : null}
    </Sheet>
  );
}

/** How a field of the sheet shows and reads its value. */
type FieldFormat = readonly [show: (v: number | undefined) => string, parse: (text: string) => number | undefined];
const NUMBER_FIELD: FieldFormat = [setValue, parseNumber];
/** "45 s", "1:30" (RN-SAU-EXECUCAO-017). */
const TIME_FIELD: FieldFormat = [(v) => (v === undefined ? '' : setTime(v)), (text) => parseSetTime(text) ?? undefined];

/** Targets of each set (reps or duration by the log type, optional load) and the rest; "Pronto" applies them. */
export function SetsSheet(props: { readonly workout: Workout | null; readonly index: number; readonly exercises: ReadonlyArray<WorkoutExercise>; readonly onDone: (e: WorkoutExercise) => void; readonly onClose: () => void }) {
  const source = props.exercises[props.index];
  const [sets, setSets] = useState<SetTarget[]>([]);
  const [rest, setRest] = useState('');
  const [apply, setApply] = useState(false);
  // What is being typed, until the field is left: "23," is not a number yet, and rewriting it would drop the comma.
  const [typing, setTyping] = useState<{ readonly field: string; readonly text: string } | null>(null);
  // What was typed is already kept in kg: the field shows it in the new unit.
  useLoadUnitChange(() => setTyping((now) => (now?.field.endsWith(':load') ? null : now)));
  useEffect(() => {
    if (source) {
      setSets([...source.sets]);
      setRest(clock(source.restSeconds));
      setApply(false);
      setTyping(null);
    }
  }, [source, props.workout]);
  if (!props.workout || !source) return null;
  const byDuration = source.logType === 'duration' || source.logType === 'distance_duration';
  const weighted = source.logType === 'weight_reps';
  const restSeconds = parseClock(rest) ?? source.restSeconds;
  const edited: WorkoutExercise = { ...source, sets: apply ? applyLoadToNext(sets, 0) : sets, restSeconds };
  const minutes = editedMinutes(props.workout, props.exercises.map((e, i) => (i === props.index ? edited : e)));
  // A set added or removed has no field left to compare, so the sheet cannot tell by itself.
  const changed = apply || rest !== clock(source.restSeconds) || sets.length !== source.sets.length || sets.some((s, i) => !sameSet(s, source.sets[i]!));
  const set = (i: number, patch: Partial<SetTarget>) => setSets((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const typed = (field: string, value: number | undefined, change: (v: number | undefined) => void, [show, parse] = NUMBER_FIELD) => ({
    value: typing?.field === field ? typing.text : show(value),
    onChange: (ev: ChangeEvent<HTMLInputElement>) => {
      setTyping({ field, text: ev.target.value });
      change(parse(ev.target.value));
    },
    onBlur: () => setTyping(null),
  });
  const later = sets.length > 1 ? list(sets.slice(1).map((_, i) => num(i + 2))) : '';
  return (
    <Sheet
      open
      title={t.workouts.setsTitle(source.exerciseName)}
      onClose={props.onClose}
      unsaved={changed}
      closeLabel={t.common.close}
      actions={
        <button type="button" className="mfp-button mfp-button--primary mfp-button--block" onClick={() => props.onDone({ ...edited, sets: edited.sets.map(clean) })}>
          {t.common.done}
        </button>
      }
    >
      <div className="tp-sets-sheet">
        <SetTable
          label={t.workouts.setsTable}
          headers={{ index: t.health.colSet, values: [...(weighted ? [t.health.colWeightUnit(loadUnitLabel())] : []), byDuration ? t.session.timeColumn : t.health.colReps], done: t.workouts.colRemove }}
          {...(sets.length < 20 ? { addLabel: t.health.addSet } : {})}
          onAdd={() => setSets((s) => [...s, { ...(s[s.length - 1] ?? {}) }])}
        >
          {sets.map((s, i) => (
            <div key={i} className="mfp-set-row" role="row">
              <span className="mfp-set-row__index" role="cell">
                {i + 1}
              </span>
              {weighted ? (
                <span className="mfp-set-row__value" role="cell">
                  <input className="mfp-set-row__input" aria-label={t.health.weightOfSet(i + 1)} inputMode="decimal" {...typed(`${i}:load`, s.loadKg === undefined ? undefined : shownLoad(s.loadKg), (v) => setSets((all) => all.map((x, j) => (j === i ? withLoad(x, v === undefined ? v : storedLoad(v)) : x))))} />
                </span>
              ) : null}
              <span className="mfp-set-row__value" role="cell">
                {byDuration ? (
                  <input className="mfp-set-row__input" aria-label={t.session.timeOfSet(i + 1)} inputMode="text" {...typed(`${i}:seconds`, s.durationSeconds, (v) => set(i, { durationSeconds: v as number }), TIME_FIELD)} />
                ) : (
                  <input className="mfp-set-row__input" aria-label={t.health.repsOfSet(i + 1)} inputMode="numeric" {...typed(`${i}:reps`, s.reps, (v) => set(i, { reps: v as number }))} />
                )}
              </span>
              <span role="cell">
                <button type="button" className={iconButtonClass()} aria-label={t.workouts.removeSet(i + 1)} disabled={sets.length <= 1} onClick={() => { setTyping(null); setSets((all) => all.filter((_, j) => j !== i)); }}>
                  <CloseIcon />
                </button>
              </span>
            </div>
          ))}
        </SetTable>
        {weighted && sets.length > 1 ? <Checkbox label={t.workouts.applyToNext} description={t.workouts.applyToNextHelp(1, later)} checked={apply} onChange={(e) => setApply(e.target.checked)} /> : null}
        <Field label={t.workouts.restBetweenSets} unit={t.health.unitMinutes} inputMode="numeric" value={rest} onChange={(e) => setRest(e.target.value)} help={t.workouts.estimatedDuration(duration(minutes))} />
      </div>
    </Sheet>
  );
}

const sameSet = (a: SetTarget, b: SetTarget) => a.loadKg === b.loadKg && a.reps === b.reps && a.durationSeconds === b.durationSeconds;

const clean = (s: SetTarget): SetTarget => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)) as SetTarget;

/** Swap suggestions: the same primary muscles first, then "Buscar outro exercício" in the library. */
export function SwapSheet(props: { readonly exercise: WorkoutExercise | null; readonly memberId: string; readonly inWorkout: ReadonlyArray<string>; readonly searchHref: string; readonly onPick: (e: ExerciseSummary) => void; readonly onClose: () => void }) {
  const uc = useLibraryUseCases();
  const e = props.exercise;
  const options = useQuery({ queryKey: keys.search({ similarTo: e?.exerciseId, memberId: props.memberId }), queryFn: ({ signal }) => uc.searchExercises({ memberId: props.memberId, similarTo: e!.exerciseId }, { signal }), enabled: !!e });
  const source = useQuery({ queryKey: keys.exercise(e?.exerciseId ?? ''), queryFn: ({ signal }) => uc.getExercise(e!.exerciseId, { signal }), enabled: !!e });
  const shown = (options.data ?? []).filter((x) => !props.inWorkout.includes(x.exerciseId)).slice(0, 3);
  const primary = source.data?.primaryMuscles ?? [];
  return (
    <Sheet open={!!e} title={e ? t.workouts.swapSheetTitle(e.exerciseName) : ''} onClose={props.onClose} closeLabel={t.common.close}>
      <p className="mfp-sheet__body">{t.workouts.swapHelp}</p>
      {primary.length ? (
        <p className="mfp-text-overline mfp-text-secondary" style={{ margin: 0 }}>
          {t.exercises.sameMuscles(list(primary.map((m) => lowerFirst(muscle(m)))))}
        </p>
      ) : null}
      <ul className="mfp-list mfp-list--divided tp-swap-list mfp-rs-sheet-list">
        {shown.map((x) => (
          <li key={x.exerciseId}>
            <button type="button" className={item()} onClick={() => props.onPick(x)}>
              <ListItemContent leading={<ExerciseArt equipment={x.equipment} className="tp-ex__art tp-ex__art--sm" />} title={x.name} meta={exerciseMeta(x)} {...(x.origin === 'family' ? { trailing: <Badge tone="module-saude">{t.exercises.familyBadge}</Badge> } : {})} />
            </button>
          </li>
        ))}
      </ul>
      <Link to={props.searchHref} className="mfp-button mfp-button--outline mfp-button--block">
        <SearchIcon />
        {t.workouts.searchOther}
      </Link>
    </Sheet>
  );
}


/** "Fazer superset com…": the exercise above or below. */
export function SupersetSheet(props: { readonly exercises: ReadonlyArray<WorkoutExercise>; readonly index: number | null; readonly onPick: (withIndex: number) => void; readonly onClose: () => void }) {
  const i = props.index;
  const around = i === null ? [] : [i - 1, i + 1].filter((j) => j >= 0 && j < props.exercises.length);
  return (
    <Sheet open={i !== null} title={t.workouts.actionSuperset} onClose={props.onClose} closeLabel={t.common.close}>
      <p className="mfp-sheet__body">{t.workouts.actionSupersetHelp}</p>
      <ul className="mfp-list">
        {around.map((j) => (
          <li key={j}>
            <button type="button" className={item()} onClick={() => props.onPick(j)}>
              <ListItemContent leading={<ExerciseArt equipment={props.exercises[j]!.equipment} />} title={props.exercises[j]!.exerciseName} meta={target(props.exercises[j]!)} />
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

/** "Copiar para…" (RF-SAU-TREINO-016): independent copy, loads blank for a dependent. */
export function CopyDialog(props: { readonly open: boolean; readonly name: string; readonly household: Household; readonly owner: Member; readonly onCopy: (target: Member) => void; readonly onClose: () => void }) {
  const targets = copyTargets(props.household, props.owner.memberId);
  const [chosen, setChosen] = useState<string | null>(null);
  useEffect(() => {
    if (props.open) setChosen(targets[0]?.memberId ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open]);
  const target = targets.find((m) => m.memberId === chosen);
  return (
    <Dialog
      open={props.open}
      alert={false}
      title={t.workouts.copyTitle(props.name)}
      body={t.workouts.copyBody}
      onClose={props.onClose}
      actions={
        <>
          <button type="button" className="mfp-button mfp-button--text" onClick={props.onClose}>
            {t.common.cancel}
          </button>
          <button type="button" className="mfp-button mfp-button--primary" disabled={!target} onClick={() => target && props.onCopy(target)}>
            {t.workouts.copy}
          </button>
        </>
      }
    >
      <div className="mfp-plan-copy-dest" role="radiogroup" aria-label={t.workouts.copyTo}>
        {targets.map((m) => (
          <Checkbox
            key={m.memberId}
            card
            type="radio"
            name="copy-target"
            label={m.memberId === props.household.viewerMemberId ? t.health.memberYou : m.displayName}
            description={m.kind === 'dependent' ? dot(t.workouts.copyRoleDependent, t.workouts.copyBlankWeights) : dot(t.workouts.copyRoleAdult, t.workouts.copyReplacesPlan)}
            checked={chosen === m.memberId}
            onChange={() => setChosen(m.memberId)}
          />
        ))}
      </div>
    </Dialog>
  );
}

/** Muscles of the day (the workout's primary and secondary muscles on the map). */
export function MusclesSheet(props: { readonly open: boolean; readonly primary: ReadonlyArray<Muscle>; readonly secondary: ReadonlyArray<Muscle>; readonly onClose: () => void }) {
  return (
    <Sheet open={props.open} title={t.workouts.dayMuscles} onClose={props.onClose} closeLabel={t.common.close}>
      <MuscleMap primary={props.primary} secondary={props.secondary} {...muscleMapLabels(props.primary, props.secondary)} />
      <MuscleLegend primary={t.health.musclePrimary} secondary={t.health.muscleSecondary} />
    </Sheet>
  );
}


/** Captions and accessible names of the muscle map ("Frente · Principal: costas · Auxiliar: tríceps"). */
export function muscleMapLabels(primary: ReadonlyArray<Muscle>, secondary: ReadonlyArray<Muscle>) {
  const names = (ms: ReadonlyArray<Muscle>) => list(ms.map((m) => lowerFirst(muscle(m))));
  const what = dot(primary.length ? t.exercises.primaryList(names(primary)) : null, secondary.length ? t.exercises.secondaryList(names(secondary)) : null);
  return { frontCaption: t.health.mapFront, backCaption: t.health.mapBack, frontLabel: dot(t.health.mapFront, what), backLabel: dot(t.health.mapBack, what) };
}
