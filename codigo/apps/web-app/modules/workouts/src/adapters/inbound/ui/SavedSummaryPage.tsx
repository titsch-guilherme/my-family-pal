// ResumoTreino of a workout already saved, as the assistant opens it (RF-SAU-EXECUCAO-017): the same numbers, muscles and
// exercises, only for reading, and the card that takes what changed today to the workout. The options are shown only
// while there is something to take and the workout did not change after the session (RN-SAU-EXECUCAO-018).
//
// Route `/workouts/session/summary?session=<id>` (?state=jaSalvo|jaSalvoMarcado|jaSalvoAtualizado|jaSalvoLivre with fake
// adapters). The member is the one of the session, also a dependent.

import { ActionDock, Button, Card, Checkbox, Field, Screen, TopBar, iconButtonClass, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useProtoState, useSessionUseCases } from '../../../di/workouts-dependencies.tsx';
import { listsChange, type SavedSession, type WorkoutTake } from '../../../domain/session.ts';
import type { Household } from '../../../domain/workouts.ts';
import { keys } from './library-common.tsx';
import { useLoadUnit } from './load-unit.ts';
import { ICON, Icon } from './session-icons.tsx';
import { formatWeekdayDate } from './session-format.ts';
import { Opening, withMember } from './SessionPages.tsx';
import type { Load } from './session-state.ts';
import { EXERCISES_SHOWN, ExerciseSets, MusclesCard, SummaryStats, changeLinesOf, praise } from './summary-parts.tsx';
import { t } from './texts.ts';

interface SavedData {
  readonly household: Household;
  readonly saved: SavedSession;
}

export function SavedSummaryPage({ sessionId }: { readonly sessionId: string }) {
  // Loads in the unit of whoever uses the app; re-renders when it changes (RN-SAU-EXECUCAO-016).
  useLoadUnit();
  const uc = useSessionUseCases();
  const [state, setState] = useState<Load<SavedData>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const call = { signal: controller.signal };
    void Promise.all([uc.getHousehold(call), uc.savedSession(sessionId, call)]).then(
      ([household, saved]) => controller.signal.aborted || setState({ status: 'ready', data: { household, saved } }),
      () => controller.signal.aborted || setState({ status: 'error' }),
    );
    return () => controller.abort();
  }, [uc, sessionId, attempt]);
  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);
  if (state.status !== 'ready') return <Opening failed={state.status === 'error'} onRetry={retry} />;
  return <SavedSummary {...state.data} />;
}

function SavedSummary({ household, saved }: SavedData) {
  const uc = useSessionUseCases();
  const client = useQueryClient();
  const proto = useProtoState();
  const navigate = useNavigate();
  const location = useLocation();
  const snackbar = useSnackbar();
  const { summary } = saved;
  // Unchecked by default (RN-SAU-EXECUCAO-006); the prototype's states show the moment after checking.
  const [updateWorkout, setUpdateWorkout] = useState(proto === 'jaSalvoMarcado');
  const [useLoads, setUseLoads] = useState(false);
  const [saveAsNew, setSaveAsNew] = useState(proto === 'jaSalvoLivre');
  const [newName, setNewName] = useState<string>(t.workouts.freeWorkout);
  const [all, setAll] = useState(false);
  const [sending, setSending] = useState(false);
  /** The options are gone: taken, or the workout changed meanwhile. */
  const [settled, setSettled] = useState<'updated' | 'changed' | null>(null);
  useEffect(() => {
    if (proto === 'jaSalvoAtualizado') snackbar({ text: t.summary.workoutUpdated, duration: 0 });
  }, [proto, snackbar]);

  const { changes } = saved;
  const canUpdate = !!changes && (listsChange(changes) || changes.other);
  const lines = changes ? changeLinesOf(changes, saved.workoutName) : [];
  const offered = !settled && (!!changes || saved.canSaveAsWorkout);
  const chosen = saved.canSaveAsWorkout ? saveAsNew && !!newName.trim() : updateWorkout || useLoads;
  const viewerName = household.members.find((m) => m.memberId === household.viewerMemberId)?.displayName ?? '';
  const member = household.members.find((m) => m.memberId === saved.memberId);
  const plan = member ? withMember(routes.workouts.root(), household, member) : routes.workouts.root();

  const take = async () => {
    const options: WorkoutTake = saved.canSaveAsWorkout ? { saveAsNewWorkoutName: newName.trim() } : { ...(updateWorkout ? { updateWorkout } : {}), ...(useLoads ? { useTodayLoadsAsTargets: true } : {}) };
    setSending(true);
    try {
      const result = await uc.takeToWorkout(saved.sessionId, options);
      setSettled(result);
      snackbar(result === 'updated' ? { text: t.summary.workoutUpdated } : { text: t.summary.workoutEdited, tone: 'error' });
      // The workout and the list follow the versions the command answered (ADR-0078).
      void client.invalidateQueries({ queryKey: keys.all });
    } catch {
      snackbar({ text: t.workouts.saveFailed, tone: 'error' });
    } finally {
      setSending(false);
    }
  };

  // Once taken, the exercise of today is the one of the workout.
  const swapTaken = settled === 'updated' && updateWorkout;
  const worked = swapTaken ? summary.exercises.map((e) => ({ ...e, swappedFrom: null })) : summary.exercises;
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
          overline={t.health.joinDot(saved.workoutName ?? t.workouts.freeWorkout, formatWeekdayDate(Date.parse(saved.performedAt)))}
          navigation={
            <Link
              className={iconButtonClass('outline')}
              to={plan}
              aria-label={t.common.back}
              onClick={(e) => {
                // Back to the conversation it came from; opened by its address, there is nothing behind it.
                if (location.key === 'default') return;
                e.preventDefault();
                void navigate(-1);
              }}
            >
              <Icon d={ICON.back} />
            </Link>
          }
        />
      }
      {...(offered
        ? {
            dock: (
              <ActionDock aria-label={t.summary.bringToWorkout} role="group">
                <div className="mfp-rs-dock">
                  <Button size="lg" disabled={!chosen || sending} busy={sending} onClick={() => void take()}>
                    {saved.canSaveAsWorkout ? t.summary.saveNewAction : t.summary.updateAction}
                  </Button>
                </div>
              </ActionDock>
            ),
          }
        : {})}
    >
      <div className="mfp-rs-hero">
        <h1 className="mfp-rs-title" id="rs-title">
          {t.summary.title}
        </h1>
        <p className="mfp-rs-sub">{praise(viewerName, summary)}</p>
      </div>
      <SummaryStats summary={summary} />
      <div className="mfp-rs-grid">
        <MusclesCard summary={summary} />
        <div className="mfp-rs-list">
          <h2 className="mfp-text-title">{worked.length === 1 ? t.workouts.countExercisesOne(1) : t.workouts.countExercises(worked.length)}</h2>
          {shown.map((ex, i) => (
            <ExerciseSets key={i} exercise={ex} />
          ))}
          {!all && worked.length > EXERCISES_SHOWN ? (
            <Button variant="text" onClick={() => setAll(true)}>
              {t.summary.viewOthers(worked.length - EXERCISES_SHOWN)}
            </Button>
          ) : null}
        </div>
      </div>
      {saved.note?.trim() ? (
        <Card>
          <h2 className="mfp-card__title">{t.summary.noteLabel}</h2>
          <p style={{ margin: '8px 0 0', whiteSpace: 'pre-line' }}>{saved.note}</p>
        </Card>
      ) : null}
      {offered ? (
        <Card>
          <h2 className="mfp-card__title">{t.summary.bringToWorkout}</h2>
          <div className="mfp-rs-options">
            {canUpdate ? (
              <Checkbox
                label={t.summary.updateWorkout}
                description={lines.length > 0 ? lines.map((line, i) => <span key={i} className="mfp-rs-change">{line}</span>) : undefined}
                checked={updateWorkout}
                onChange={(e) => setUpdateWorkout(e.target.checked)}
              />
            ) : null}
            {changes?.loadsDiffer ? <Checkbox label={t.summary.useTodayWeights} checked={useLoads} onChange={(e) => setUseLoads(e.target.checked)} /> : null}
            {saved.canSaveAsWorkout ? (
              <>
                <Checkbox label={t.summary.saveAsNew} description={t.summary.saveAsNewHelp} checked={saveAsNew} onChange={(e) => setSaveAsNew(e.target.checked)} />
                {saveAsNew ? <Field label={t.workouts.workoutName} value={newName} maxLength={60} onChange={(e) => setNewName(e.target.value)} {...(newName.trim() ? {} : { error: t.common.nameInvalid })} /> : null}
              </>
            ) : null}
          </div>
        </Card>
      ) : null}
    </Screen>
  );
}
