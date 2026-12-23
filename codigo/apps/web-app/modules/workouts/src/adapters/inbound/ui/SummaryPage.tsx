// ResumoTreino: summary of the finished session before saving (RF-SAU-EXECUCAO-007), save or discard and take the
// changes to the workout (RF-SAU-EXECUCAO-008), saved without network (RF-SAU-EXECUCAO-009 C02) and who recorded a
// dependent's session (RF-SAU-EXECUCAO-010).
//
// Route `/workouts/session/summary` (?member=<memberId>; ?state=resumo|porFazer|corrigir|incompleto|descartar|salvo|
// semRede|semRecorde with fake adapters). It is the last page of the session (DEC-560): the same segments of the
// exercises, and swiping right goes back to the workout.

import { ActionDock, Banner, BannerIcon, Button, Card, Checkbox, Dialog, Field, MuscleLegend, MuscleMap, Screen, StatGroup, StepProgress, TopBar, iconButtonClass, useSnackbar } from '@mfp/ui';
import { routes, uiLocale } from '@mfp/web-navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useProtoState, useSessionUseCases } from '../../../di/workouts-dependencies.tsx';
import { muscleName } from '../../../domain/exercises.ts';
import { doneSets, hasChanges, isDone, missingExercises, perDumbbell, recordSets, roundHalf, sessionChanges, setOneRm, setValues, summarize, totalSetCount, weighted, type ActiveSession, type SessionExercise, type SessionSet } from '../../../domain/session.ts';
import type { Household, Member, Muscle } from '../../../domain/workouts.ts';
import { ICON, Icon } from './session-icons.tsx';
import { storedLoad, useLoadUnit } from './load-unit.ts';
import { formatKg, formatLoad, formatNumber, formatRest, formatWeekdayDate, listAnd, loadAccepted, parseNumber, repsAccepted, secondsAccepted } from './session-format.ts';
import { LoadError, Loading, withMember } from './SessionPages.tsx';
import { keys, settle, shownBy } from './library-common.tsx';
import { useSessionChanges, useSessionData } from './session-state.ts';
import { sessionSteps, useSwipe } from './session-steps.ts';
import { t } from './texts.ts';

const EXERCISES_SHOWN = 4;

export function SummaryPage() {
  // Loads in the unit of whoever uses the app; re-renders when it changes (RN-SAU-EXECUCAO-016).
  useLoadUnit();
  const { state, setSession, retry } = useSessionData();
  if (state.status === 'loading') return <Loading />;
  if (state.status === 'error') return <LoadError onRetry={retry} />;
  const { household, member, session } = state.data;
  if (!session) return <Navigate to={withMember(routes.workouts.root(), household, member)} replace />;
  return <Summary household={household} member={member} session={session} setSession={setSession} />;
}

const muscleList = (muscles: ReadonlyArray<Muscle>) => listAnd(muscles.map((m) => muscleName(m, uiLocale()).toLocaleLowerCase(uiLocale())));

function Summary({ household, member, session, setSession }: { readonly household: Household; readonly member: Member; readonly session: ActiveSession; readonly setSession: (s: ActiveSession | null) => void }) {
  const uc = useSessionUseCases();
  const client = useQueryClient();
  const proto = useProtoState();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const [note, setNote] = useState(session.note ?? '');
  const [updateWorkout, setUpdateWorkout] = useState(false);
  const [useLoads, setUseLoads] = useState(false);
  // Unchecked by default; the prototype's livre state shows the moment after checking it (r11 decision 4).
  const [saveAsNew, setSaveAsNew] = useState(proto === 'livre');
  const [newName, setNewName] = useState<string>(t.workouts.freeWorkout);
  const [all, setAll] = useState(false);
  const [saving, setSaving] = useState(false);
  const { run, sending } = useSessionChanges(member.memberId, session, setSession);
  const [offline, setOffline] = useState(!!session.unsynced);
  const missing = missingExercises(session);
  const total = totalSetCount(session);
  const summary = summarize(session, uc.now());
  const [confirming, setConfirming] = useState(proto === 'incompleto');
  const [discarding, setDiscarding] = useState(proto === 'descartar');
  useEffect(() => {
    // Prototype state "salvo": the snackbar the save shows (fake adapters only).
    if (proto === 'salvo') snackbar({ text: t.summary.saved(t.workouts.dayWithName(3, 'Pernas 1')), duration: 0 });
  }, [proto, snackbar]);
  const plan = withMember(routes.workouts.root(), household, member);
  const back = withMember(`${routes.workouts.root()}/session`, household, member);
  /** A segment of the bar: the session at that exercise. */
  const toExercise = (i: number) => {
    const params = new URLSearchParams({ workout: session.workoutId ?? 'free', exercise: String(i + 1) });
    navigate(`${back}${back.includes('?') ? '&' : '?'}${params.toString()}`, { replace: true });
  };
  const swipe = useSwipe(() => offline || navigate(back, { replace: true }), () => undefined);
  const pending = missing.length > 0;
  const none = summary.setCount === 0;
  const changes = sessionChanges(session);
  // What "Atualizar o treino" would take: each swap, each new rest and the supersets, one per line.
  const changeLines = [
    ...changes.swaps.map((x) => t.summary.updateWorkoutHelp(x.from, x.to, session.workoutName ?? '')),
    ...changes.rests.map((x) => t.health.joinDot(x.name, t.session.restChip(formatRest(x.seconds)))),
    ...changes.supersets.map((names) => t.health.joinDot(t.workouts.superset, listAnd(names))),
  ];
  const [loadsDiffer, setLoadsDiffer] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    void uc.loadsDiffer(session, { signal: controller.signal }).then((x) => !controller.signal.aborted && setLoadsDiffer(x));
    return () => controller.abort();
  }, [uc, session]);
  const canUpdate = hasChanges(session);

  /**
   * Corrects a set already done, here (RF-SAU-EXECUCAO-007 C06): volume, records and 1RM follow from the session. "Salvar
   * treino" waits until every correction got there.
   */
  const correct = (exercise: number, set: number, values: SessionSet) => run((s) => uc.corrected(s, exercise, set, values), (s) => uc.saveSet(s, exercise, set));
  const recordsText = summary.recordCount === 1 ? t.summary.countRecordsOne(1) : t.summary.countRecords(summary.recordCount);
  const viewerName = household.members.find((m) => m.memberId === household.viewerMemberId)?.displayName ?? member.displayName;

  // The list keeps what it last read: without this it showed "Treino em andamento", with "Continuar", for the
  // session just saved or discarded, until some other read replaced it (E2E journey 06 against dev, 2026-12-14).
  const ended = (versioned = false) => {
    client.setQueryData(keys.session(member.memberId), null);
    // ADR-0078 (DEC-900, DEC-901): the command answered the versions it wrote (the session, the workout, the plan), and
    // every read of Treinos waits for them in the gateway: one read is exact, nothing is guessed by time.
    if (versioned) {
      void client.invalidateQueries({ queryKey: keys.all });
      return;
    }
    // Without versions (an older service), the reads of the list arrive after the command: one read right away could
    // miss the session ("hoje" did not show for 20 s, E2E journey 07 against dev, 2026-12-17).
    void settle(client, shownBy(client));
  };

  const save = async () => {
    setConfirming(false);
    setSaving(true);
    try {
      const versionedBefore = uc.versionedCommands();
      const result = await uc.finish(session, {
        ...(note.trim() ? { note: note.trim() } : {}),
        updateWorkout: updateWorkout && canUpdate,
        useTodayLoadsAsTargets: useLoads && loadsDiffer,
        ...(!session.workoutId && saveAsNew && newName.trim() ? { saveAsNewWorkoutName: newName.trim() } : {}),
        recordedBy: household.viewerMemberId,
      });
      if (result.offline) {
        setOffline(true);
        return;
      }
      setSession(null);
      ended(uc.versionedCommands() > versionedBefore);
      if (result.next) snackbar({ text: t.summary.saved(result.next.position ? t.workouts.dayWithName(result.next.position, result.next.workoutName) : result.next.workoutName) });
      // Replaces the summary: "back" does not reopen this workout (RF-SAU-EXECUCAO-008 C06).
      navigate(plan, { replace: true });
    } catch {
      snackbar({ text: t.common.loadError, tone: 'error' });
    } finally {
      setSaving(false);
    }
  };
  const discard = async () => {
    const versionedBefore = uc.versionedCommands();
    try {
      await uc.discard(session);
    } catch {
      setDiscarding(false);
      snackbar({ text: t.common.loadError, tone: 'error' });
      return;
    }
    setSession(null);
    ended(uc.versionedCommands() > versionedBefore);
    navigate(plan, { replace: true });
  };

  const worked = summary.exercises;
  const shown = all ? worked : worked.slice(0, EXERCISES_SHOWN);
  return (
    <Screen
      centered
      className="mfp-rs-page"
      {...swipe}
      gap={4}
      aria-labelledby="rs-title"
      topBar={
        <TopBar
          title=""
          overline={t.health.joinDot(session.workoutName ?? t.workouts.freeWorkout, formatWeekdayDate(uc.now()))}
          navigation={
            <Link className={iconButtonClass('outline')} to={back} replace aria-label={t.summary.backToWorkout}>
              <Icon d={ICON.back} />
            </Link>
          }
        />
      }
      dock={
        <ActionDock aria-label={t.summary.saveOrDiscard} role="group">
          <div className="mfp-rs-dock">
            {offline ? (
              <Button size="lg" onClick={() => navigate(plan, { replace: true })}>
                {t.common.done}
              </Button>
            ) : (
              <>
                <button type="button" className={iconButtonClass('outline', 'lg')} aria-label={t.summary.discardWorkout} onClick={() => setDiscarding(true)}>
                  <Icon d={ICON.trash} />
                </button>
                <Button size="lg" disabled={none || saving || sending || (saveAsNew && !newName.trim())} busy={saving || sending} onClick={() => (pending ? setConfirming(true) : void save())}>
                  {t.summary.save}
                </Button>
              </>
            )}
          </div>
        </ActionDock>
      }
      overlays={
        <>
          <Dialog
            open={confirming}
            title={t.summary.incompleteTitle(summary.setCount, total)}
            body={t.summary.incompleteBody(listAnd(missing))}
            onClose={() => setConfirming(false)}
            actions={
              <>
                <Button variant="text" onClick={() => navigate(back, { replace: true })}>
                  {t.summary.backToWorkout}
                </Button>
                <Button onClick={() => void save()}>{t.summary.saveAnyway}</Button>
              </>
            }
          />
          <Dialog
            open={discarding}
            alert
            title={t.summary.discardTitle}
            body={t.summary.discardBody(t.workouts.dayN(session.planDay ?? 1))}
            onClose={() => setDiscarding(false)}
            actions={
              <>
                <Button variant="text" onClick={() => setDiscarding(false)}>
                  {t.common.cancel}
                </Button>
                <Button variant="danger" onClick={() => void discard()}>
                  {t.common.discard}
                </Button>
              </>
            }
          />
        </>
      }
    >
      {session.workoutId ? (
        <StepProgress label={t.session.exercises} steps={sessionSteps(session, 'summary')} caption={t.summary.pageLabel} onSelect={(i) => i < session.exercises.length && !offline && toExercise(i)} />
      ) : null}
      {offline ? (
        <Banner tone="warning" icon={<BannerIcon path={ICON.offline} circle={false} />}>
          {t.summary.offline(t.session.notSynced)}
        </Banner>
      ) : null}
      <div className="mfp-rs-hero">
        <h1 className="mfp-rs-title" id="rs-title">
          {none ? t.summary.emptyTitle : pending ? t.summary.titlePending : t.summary.title}
        </h1>
        <p className="mfp-rs-sub">{none ? t.summary.emptyBody : pending ? (missing.length === 1 ? t.summary.pendingBody(missing[0]!) : t.summary.incompleteBody(listAnd(missing))) : summary.recordCount > 0 ? t.summary.subtitle(viewerName, recordsText) : t.summary.subtitleNoRecords(viewerName)}</p>
        {pending && !none ? <p className="mfp-rs-left">{t.session.stepPartial(summary.setCount, total)}</p> : null}
      </div>
      <StatGroup
        className="mfp-rs-stats"
        stats={[
          { label: t.summary.duration, value: t.health.durationMinutes(summary.durationMinutes) },
          { label: t.summary.volume, value: formatKg(summary.volumeKg) },
          { label: t.summary.sets, value: formatNumber(summary.setCount) },
          { label: t.summary.records, value: formatNumber(summary.recordCount), accent: summary.recordCount > 0 },
        ]}
      />
      <div className="mfp-rs-grid">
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
        {none ? null : (
        <div className="mfp-rs-list">
          <h2 className="mfp-text-title">{worked.length === 1 ? t.workouts.countExercisesOne(1) : t.workouts.countExercises(worked.length)}</h2>
          {shown.map((ex) => (
            <ExerciseSets
              key={ex.exerciseId}
              exercise={ex}
              {...(offline ? {} : { onCorrect: (set: number, values: SessionSet) => void correct(session.exercises.indexOf(ex), set, values) })}
              {...(proto === 'corrigir' && ex.exerciseId === 'dumbbell-pullover' ? { typed: { set: 0, load: '16' } } : {})}
            />
          ))}
          {!all && worked.length > EXERCISES_SHOWN ? (
            <Button variant="text" onClick={() => setAll(true)}>
              {t.summary.viewOthers(worked.length - EXERCISES_SHOWN)}
            </Button>
          ) : null}
        </div>
        )}
      </div>
      {none || offline ? null : (
      <Card>
        <h2 className="mfp-card__title">{t.summary.beforeSave}</h2>
        <Field className="mfp-rs-field" label={t.summary.noteLabel} optionalLabel={t.common.optional} placeholder={t.summary.notePlaceholder} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
        {session.workoutId ? (
          canUpdate || loadsDiffer ? <div className="mfp-rs-options">
            {canUpdate ? (
              <Checkbox
                label={t.summary.updateWorkout}
                description={changeLines.length > 0 ? changeLines.map((line, i) => <span key={i} className="mfp-rs-change">{line}</span>) : undefined}
                checked={updateWorkout}
                onChange={(e) => setUpdateWorkout(e.target.checked)}
              />
            ) : null}
            {loadsDiffer ? <Checkbox label={t.summary.useTodayWeights} checked={useLoads} onChange={(e) => setUseLoads(e.target.checked)} /> : null}
          </div> : null
        ) : (
          <div className="mfp-rs-options">
            <Checkbox label={t.summary.saveAsNew} description={t.summary.saveAsNewHelp} checked={saveAsNew} onChange={(e) => setSaveAsNew(e.target.checked)} />
            {saveAsNew ? <Field label={t.workouts.workoutName} value={newName} maxLength={60} onChange={(e) => setNewName(e.target.value)} {...(newName.trim() ? {} : { error: t.common.nameInvalid })} /> : null}
          </div>
        )}
      </Card>
      )}
    </Screen>
  );
}

/**
 * One exercise of the summary: its sets (load × reps), the "Recorde" mark and the estimated 1RM per set. Tapping a set
 * opens its fields under the table (RF-SAU-EXECUCAO-007 C06). `typed`: the prototype's corrigir state.
 */
function ExerciseSets({ exercise, onCorrect, typed }: { readonly exercise: SessionExercise; readonly onCorrect?: (set: number, values: SessionSet) => void; readonly typed?: { readonly set: number; readonly load: string } }) {
  const [editing, setEditing] = useState<number | null>(typed?.set ?? null);
  const records = recordSets(exercise);
  const count = doneSets(exercise);
  const head = count === 1 ? t.health.countSetsOne(1) : t.health.countSets(count);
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
            <th scope="col">{t.summary.colWeightReps}</th>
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
                    <>
                      {valueText(exercise, set)}
                      {records.has(i) ? (
                        <span className="mfp-set-row__record">
                          <Icon d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" />
                          {t.health.recordBadge}
                        </span>
                      ) : null}
                    </>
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

/** "14 kg × 12", "12 repetições" or the seconds of a timed set. */
const valueText = (ex: SessionExercise, set: SessionSet): string =>
  weighted(ex) && set.loadKg !== undefined ? t.health.setWeightReps(formatKg(set.loadKg), formatNumber(set.reps ?? 0)) : set.reps === 1 ? t.health.countRepsOne(1) : t.health.countReps(set.reps ?? 0);

/** The fields that correct a set; "Pronto" (or the keyboard's send key) takes them when they are filled. */
function EditSet({ exercise, index, load: typedLoad, onDone }: { readonly exercise: SessionExercise; readonly index: number; readonly load?: string; readonly onDone: (values: SessionSet | null) => void }) {
  const set = exercise.sets[index]!;
  const timed = set.reps === undefined && set.durationSeconds !== undefined;
  const count = timed ? set.durationSeconds : set.reps;
  const [load, setLoad] = useState(typedLoad ?? (set.loadKg === undefined ? '' : formatLoad(set.loadKg)));
  const [reps, setReps] = useState(count === undefined ? '' : formatNumber(count));
  const typedKg = weighted(exercise) ? parseNumber(load) : null;
  // With the text as it came, the load stays the one kept: reading it back from lb would change it.
  const kg = typedKg === null ? null : set.loadKg !== undefined && load === formatLoad(set.loadKg) ? set.loadKg : storedLoad(typedKg);
  const n = parseNumber(reps);
  const filled =
    n !== null && (timed ? secondsAccepted : repsAccepted)(Math.round(n)) && (kg !== null ? loadAccepted(kg) : !weighted(exercise) || set.loadKg === undefined);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!filled) return;
    const total = Math.round(n);
    onDone(setValues({ ...(timed ? { durationSeconds: total } : { reps: total }), ...(kg !== null ? { loadKg: kg } : {}) }));
  };
  return (
    <form className="mfp-rs-edit" aria-label={t.summary.editSet(index + 1)} onSubmit={submit}>
      {weighted(exercise) ? <Field label={t.summary.setWeight(index + 1)} inputMode="decimal" enterKeyHint="done" value={load} onChange={(e) => setLoad(e.target.value)} /> : null}
      <Field label={t.health.colReps} inputMode="numeric" enterKeyHint="done" value={reps} onChange={(e) => setReps(e.target.value)} />
      <Button type="submit" disabled={!filled}>
        {t.summary.editDone}
      </Button>
    </form>
  );
}
