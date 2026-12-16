// ResumoTreino: summary of the finished session before saving (RF-SAU-EXECUCAO-007), save or discard and take the
// changes to the workout (RF-SAU-EXECUCAO-008), saved without network (RF-SAU-EXECUCAO-009 C02) and who recorded a
// dependent's session (RF-SAU-EXECUCAO-010).
//
// Route `/workouts/session/summary` (?member=<memberId>; ?finish=1 when "Concluir treino" was asked with sets to do;
// ?state=resumo|incompleto|descartar|salvo|semRede|semRecorde with fake adapters).

import { ActionDock, Banner, BannerIcon, Button, Card, Checkbox, Dialog, Field, MuscleLegend, MuscleMap, Screen, StatGroup, TopBar, iconButtonClass, useSnackbar } from '@mfp/ui';
import { routes, uiLocale } from '@mfp/web-navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { useProtoState, useSessionUseCases } from '../../../di/workouts-dependencies.tsx';
import { muscleName } from '../../../domain/exercises.ts';
import { doneSets, isDone, missingExercises, perDumbbell, recordSets, roundHalf, sessionChanges, setOneRm, summarize, totalSetCount, weighted, type ActiveSession, type SessionExercise } from '../../../domain/session.ts';
import type { Household, Member, Muscle } from '../../../domain/workouts.ts';
import { ICON, Icon } from './session-icons.tsx';
import { formatKg, formatNumber, formatWeekdayDate, listAnd } from './session-format.ts';
import { LoadError, Loading, withMember } from './SessionPages.tsx';
import { keys } from './library-common.tsx';
import { useSessionData } from './session-state.ts';
import { t } from './texts.ts';

const EXERCISES_SHOWN = 4;

export function SummaryPage() {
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
  const [params] = useSearchParams();
  const [note, setNote] = useState(session.note ?? '');
  const [updateWorkout, setUpdateWorkout] = useState(false);
  const [useLoads, setUseLoads] = useState(false);
  // Unchecked by default; the prototype's livre state shows the moment after checking it (r11 decision 4).
  const [saveAsNew, setSaveAsNew] = useState(proto === 'livre');
  const [newName, setNewName] = useState<string>(t.workouts.freeWorkout);
  const [all, setAll] = useState(false);
  const [saving, setSaving] = useState(false);
  const [offline, setOffline] = useState(!!session.unsynced);
  const missing = missingExercises(session);
  const total = totalSetCount(session);
  const summary = summarize(session, uc.now());
  const [confirming, setConfirming] = useState((params.get('finish') === '1' || proto === 'incompleto') && missing.length > 0 && summary.setCount > 0);
  const [discarding, setDiscarding] = useState(proto === 'descartar');
  useEffect(() => {
    // Prototype state "salvo": the snackbar the save shows (fake adapters only).
    if (proto === 'salvo') snackbar({ text: t.summary.saved(t.workouts.dayWithName(3, 'Pernas 1')), duration: 0 });
  }, [proto, snackbar]);
  const plan = withMember(routes.workouts.root(), household, member);
  const back = withMember(`${routes.workouts.root()}/session`, household, member);
  const none = summary.setCount === 0;
  const changes = sessionChanges(session);
  const recordsText = summary.recordCount === 1 ? t.summary.countRecordsOne(1) : t.summary.countRecords(summary.recordCount);
  const viewerName = household.members.find((m) => m.memberId === household.viewerMemberId)?.displayName ?? member.displayName;

  // The list keeps what it last read: without this it showed "Treino em andamento", with "Continuar", for the
  // session just saved or discarded, until some other read replaced it (E2E journey 06 against dev, 2026-12-14).
  const ended = () => {
    client.setQueryData([...keys.plan(member.memberId), 'session'], null);
    void client.invalidateQueries({ queryKey: keys.plan(member.memberId) });
  };

  const save = async () => {
    setSaving(true);
    try {
      const result = await uc.finish(session, {
        ...(note.trim() ? { note: note.trim() } : {}),
        updateWorkout,
        useTodayLoadsAsTargets: useLoads,
        ...(!session.workoutId && saveAsNew && newName.trim() ? { saveAsNewWorkoutName: newName.trim() } : {}),
        recordedBy: household.viewerMemberId,
      });
      if (result.offline) {
        setOffline(true);
        return;
      }
      setSession(null);
      ended();
      if (result.next) snackbar({ text: t.summary.saved(result.next.position ? t.workouts.dayWithName(result.next.position, result.next.workoutName) : result.next.workoutName) });
      navigate(plan);
    } catch {
      snackbar({ text: t.common.loadError, tone: 'error' });
    } finally {
      setSaving(false);
    }
  };
  const discard = async () => {
    try {
      await uc.discard(session);
    } catch {
      setDiscarding(false);
      snackbar({ text: t.common.loadError, tone: 'error' });
      return;
    }
    setSession(null);
    ended();
    navigate(plan);
  };

  const worked = summary.exercises;
  const shown = all ? worked : worked.slice(0, EXERCISES_SHOWN);
  return (
    <Screen
      centered
      className="mfp-rs-page"
      gap={4}
      aria-labelledby="rs-title"
      topBar={
        <TopBar
          title=""
          overline={t.health.joinDot(session.workoutName ?? t.workouts.freeWorkout, formatWeekdayDate(uc.now()))}
          navigation={
            <Link className={iconButtonClass('outline')} to={back} aria-label={t.summary.backToWorkout}>
              <Icon d={ICON.back} />
            </Link>
          }
        />
      }
      dock={
        <ActionDock aria-label={t.summary.saveOrDiscard} role="group">
          <div className="mfp-rs-dock">
            <button type="button" className={iconButtonClass('outline', 'lg')} aria-label={t.summary.discardWorkout} onClick={() => setDiscarding(true)}>
              <Icon d={ICON.trash} />
            </button>
            <Button size="lg" disabled={none || saving || (saveAsNew && !newName.trim())} busy={saving} onClick={() => void save()}>
              {t.summary.save}
            </Button>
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
                <Button variant="text" onClick={() => navigate(back)}>
                  {t.summary.backToWorkout}
                </Button>
                <Button onClick={() => setConfirming(false)}>{t.summary.finish}</Button>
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
      {offline ? (
        <Banner tone="warning" icon={<BannerIcon path={ICON.offline} circle={false} />}>
          {t.summary.offline(t.session.notSynced)}
        </Banner>
      ) : null}
      <div className="mfp-rs-hero">
        <h1 className="mfp-rs-title" id="rs-title">
          {none ? t.summary.emptyTitle : t.summary.title}
        </h1>
        <p className="mfp-rs-sub">{none ? t.summary.emptyBody : summary.recordCount > 0 ? t.summary.subtitle(viewerName, recordsText) : t.summary.subtitleNoRecords(viewerName)}</p>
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
        <div className="mfp-rs-list">
          <h2 className="mfp-text-title">{worked.length === 1 ? t.workouts.countExercisesOne(1) : t.workouts.countExercises(worked.length)}</h2>
          {shown.map((ex) => (
            <ExerciseSets key={ex.exerciseId} exercise={ex} />
          ))}
          {!all && worked.length > EXERCISES_SHOWN ? (
            <Button variant="text" onClick={() => setAll(true)}>
              {t.summary.viewOthers(worked.length - EXERCISES_SHOWN)}
            </Button>
          ) : null}
        </div>
      </div>
      <Card>
        <h2 className="mfp-card__title">{t.summary.beforeSave}</h2>
        <Field className="mfp-rs-field" label={t.summary.noteLabel} optionalLabel={t.common.optional} placeholder={t.summary.notePlaceholder} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} />
        {session.workoutId ? (
          <div className="mfp-rs-options">
            <Checkbox
              label={t.summary.updateWorkout}
              description={changes.swaps[0] ? t.summary.updateWorkoutHelp(changes.swaps[0].from, changes.swaps[0].to, session.workoutName ?? '') : undefined}
              checked={updateWorkout}
              onChange={(e) => setUpdateWorkout(e.target.checked)}
            />
            <Checkbox label={t.summary.useTodayWeights} checked={useLoads} onChange={(e) => setUseLoads(e.target.checked)} />
          </div>
        ) : (
          <div className="mfp-rs-options">
            <Checkbox label={t.summary.saveAsNew} description={t.summary.saveAsNewHelp} checked={saveAsNew} onChange={(e) => setSaveAsNew(e.target.checked)} />
            {saveAsNew ? <Field label={t.workouts.workoutName} value={newName} maxLength={60} onChange={(e) => setNewName(e.target.value)} {...(newName.trim() ? {} : { error: t.common.nameInvalid })} /> : null}
          </div>
        )}
      </Card>
    </Screen>
  );
}

/** One exercise of the summary: its sets (load × reps), the "Recorde" mark and the estimated 1RM per set. */
function ExerciseSets({ exercise }: { readonly exercise: SessionExercise }) {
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
                  {weighted(exercise) && set.loadKg !== undefined ? t.health.setWeightReps(formatKg(set.loadKg), formatNumber(set.reps ?? 0)) : set.reps === 1 ? t.health.countRepsOne(1) : t.health.countReps(set.reps ?? 0)}
                  {records.has(i) ? ' ' : null}
                  {records.has(i) ? (
                    <span className="mfp-set-row__record">
                      <Icon d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" />
                      {t.health.recordBadge}
                    </span>
                  ) : null}
                </td>
                <td>{oneRmCell(exercise, set.reps, setOneRm(set))}</td>
              </tr>
            ) : null,
          )}
        </tbody>
      </table>
    </section>
  );
}

/** "19,5 kg", "— (mais de 12)" above 12 reps, "—" without load (RN-SAU-EXERCICIO-006). */
function oneRmCell(ex: SessionExercise, reps: number | undefined, oneRm: number | null): string {
  if (!weighted(ex)) return '—';
  if (reps !== undefined && reps > 12) return t.summary.oneRmOverReps(formatNumber(12));
  return oneRm === null ? '—' : formatKg(roundHalf(oneRm));
}
