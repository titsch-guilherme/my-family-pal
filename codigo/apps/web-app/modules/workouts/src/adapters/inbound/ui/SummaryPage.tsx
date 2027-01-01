// ResumoTreino: summary of the finished session before saving (RF-SAU-EXECUCAO-007), save or discard and take the
// changes to the workout (RF-SAU-EXECUCAO-008), saved without network (RF-SAU-EXECUCAO-009 C02) and who recorded a
// dependent's session (RF-SAU-EXECUCAO-010).
//
// With `?session=<id>` it is the summary of a workout already saved (SavedSummaryPage, RF-SAU-EXECUCAO-017).
//
// Route `/workouts/session/summary` (?member=<memberId>; ?state=resumo|porFazer|corrigir|incompleto|descartar|salvo|
// semRede|semRecorde with fake adapters). It is the last page of the session (DEC-560): the same segments of the
// exercises, and swiping right goes back to the workout.

import { ActionDock, Banner, BannerIcon, Button, Card, Checkbox, Dialog, Field, Screen, StepProgress, TopBar, iconButtonClass, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { useProtoState, useSessionUseCases } from '../../../di/workouts-dependencies.tsx';
import { hasChanges, missingExercises, sessionChanges, summarize, totalSetCount, type ActiveSession, type FinishResult, type SessionSet } from '../../../domain/session.ts';
import type { Household, Member } from '../../../domain/workouts.ts';
import { ICON, Icon } from './session-icons.tsx';
import { useLoadUnit } from './load-unit.ts';
import { formatWeekdayDate, listAnd } from './session-format.ts';
import { LoadError, Loading, withMember } from './SessionPages.tsx';
import { SavedSummaryPage } from './SavedSummaryPage.tsx';
import { keys, settle, shownBy } from './library-common.tsx';
import { useSessionChanges, useSessionData } from './session-state.ts';
import { sessionSteps, useSwipe } from './session-steps.ts';
import { EXERCISES_SHOWN, ExerciseSets, MusclesCard, SummaryStats, changeLinesOf, praise } from './summary-parts.tsx';
import { t } from './texts.ts';

export function SummaryPage() {
  const [params] = useSearchParams();
  const proto = useProtoState();
  // The workout the assistant saved (RF-SAU-EXECUCAO-017); without `session`, the one in progress.
  const saved = params.get('session') ?? (proto?.startsWith('jaSalvo') ? `s-${proto}` : null);
  return saved ? <SavedSummaryPage key={saved} sessionId={saved} /> : <FinishSummaryPage />;
}

function FinishSummaryPage() {
  // Loads in the unit of whoever uses the app; re-renders when it changes (RN-SAU-EXECUCAO-016).
  useLoadUnit();
  const { state, setSession, retry } = useSessionData();
  if (state.status === 'loading') return <Loading />;
  if (state.status === 'error') return <LoadError onRetry={retry} />;
  const { household, member, session } = state.data;
  if (!session) return <Navigate to={withMember(routes.workouts.root(), household, member)} replace />;
  return <Summary household={household} member={member} session={session} setSession={setSession} />;
}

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
  const [discardingNow, setDiscardingNow] = useState(false);
  /** Saving or discarding is on its way: two taps in the same moment still see the state of before. */
  const ending = useRef(false);
  const onScreen = useRef(false);
  useEffect(() => {
    onScreen.current = true;
    return () => void (onScreen.current = false);
  }, []);
  const { run, sending } = useSessionChanges(member.memberId, session, setSession);
  const [offline, setOffline] = useState(!!session.unsynced);
  // Leaving the summary by any way (an exercise, a swipe, the browser's back) keeps the note in the session (C05), and
  // the next screen reads the session after this change. A workout saved or discarded has nothing to keep.
  const leaving = useRef(() => undefined as void);
  leaving.current = () => {
    const typed = note.trim();
    if (offline || saving || uc.hasEnded(session) || typed === (session.note ?? '')) return;
    void run(({ note: _before, ...s }) => (typed ? { ...s, note: typed } : s), uc.change);
  };
  useEffect(() => () => leaving.current(), []);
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
  const changeLines = changeLinesOf(sessionChanges(session), session.workoutName);
  const [{ loadsDiffer, edited }, setWorkoutNow] = useState({ loadsDiffer: false, edited: false });
  useEffect(() => {
    const controller = new AbortController();
    void uc.workoutNow(session, { signal: controller.signal }).then((x) => !controller.signal.aborted && setWorkoutNow(x));
    return () => controller.abort();
  }, [uc, session]);
  const canUpdate = hasChanges(session) && !edited;
  const canUseLoads = loadsDiffer && !edited;

  /**
   * Corrects a set already done, here (RF-SAU-EXECUCAO-007 C06): volume, records and 1RM follow from the session. "Salvar
   * treino" waits until every correction got there.
   */
  const correct = (exercise: number, set: number, values: SessionSet) => run((s) => uc.corrected(s, exercise, set, values), (s, base) => uc.saveSet(s, exercise, set, base));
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
    if (ending.current) return;
    ending.current = true;
    setConfirming(false);
    setSaving(true);
    try {
      const versionedBefore = uc.versionedCommands();
      const result = await uc.finish(session, {
        ...(note.trim() ? { note: note.trim() } : {}),
        updateWorkout: updateWorkout && canUpdate,
        useTodayLoadsAsTargets: useLoads && canUseLoads,
        ...(!session.workoutId && saveAsNew && newName.trim() ? { saveAsNewWorkoutName: newName.trim() } : {}),
        recordedBy: household.viewerMemberId,
      });
      const arrived = (answer: FinishResult) => {
        ended(uc.versionedCommands() > versionedBefore);
        if (answer.workoutEdited) snackbar({ text: `${t.summary.savedPlain} ${t.summary.workoutEdited}` });
        else if (answer.next) snackbar({ text: t.summary.saved(answer.next.position ? t.workouts.dayWithName(answer.next.position, answer.next.workoutName) : answer.next.workoutName) });
        if (!onScreen.current) return;
        setSession(null);
        // Replaces the summary: "back" does not reopen this workout (RF-SAU-EXECUCAO-008 C06).
        navigate(plan, { replace: true });
      };
      if (!result.offline) return arrived(result);
      setOffline(true);
      // The list must not offer to continue it while it waits; the person may be anywhere when it gets there.
      client.setQueryData(keys.session(member.memberId), null);
      void result.sent?.then(
        (answer) => answer && arrived(answer),
        () => {
          snackbar({ text: t.workouts.saveFailed, tone: 'error' });
          void client.invalidateQueries({ queryKey: keys.all });
          setOffline(false);
        },
      );
    } catch {
      snackbar({ text: t.workouts.saveFailed, tone: 'error' });
    } finally {
      ending.current = false;
      setSaving(false);
    }
  };
  const discard = async () => {
    // One or the other: discarded while it was being saved, the session was kept all the same (DIV-2082).
    if (ending.current) return;
    ending.current = true;
    const versionedBefore = uc.versionedCommands();
    setDiscardingNow(true);
    try {
      await uc.discard(session);
    } catch {
      ending.current = false;
      setDiscardingNow(false);
      setDiscarding(false);
      snackbar({ text: t.workouts.saveFailed, tone: 'error' });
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
                <button type="button" className={iconButtonClass('outline', 'lg')} aria-label={t.summary.discardWorkout} disabled={saving} onClick={() => setDiscarding(true)}>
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
                <Button variant="danger" busy={discardingNow} onClick={() => void discard()}>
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
        <p className="mfp-rs-sub">{none ? t.summary.emptyBody : pending ? (missing.length === 1 ? t.summary.pendingBody(missing[0]!) : t.summary.incompleteBody(listAnd(missing))) : praise(viewerName, summary)}</p>
        {pending && !none ? <p className="mfp-rs-left">{t.session.stepPartial(summary.setCount, total)}</p> : null}
      </div>
      <SummaryStats summary={summary} />
      <div className="mfp-rs-grid">
        <MusclesCard summary={summary} />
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
          canUpdate || canUseLoads ? <div className="mfp-rs-options">
            {canUpdate ? (
              <Checkbox
                label={t.summary.updateWorkout}
                description={changeLines.length > 0 ? changeLines.map((line, i) => <span key={i} className="mfp-rs-change">{line}</span>) : undefined}
                checked={updateWorkout}
                onChange={(e) => setUpdateWorkout(e.target.checked)}
              />
            ) : null}
            {canUseLoads ? <Checkbox label={t.summary.useTodayWeights} checked={useLoads} onChange={(e) => setUseLoads(e.target.checked)} /> : null}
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
