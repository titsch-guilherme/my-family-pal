// ExecucaoTreino: the guided session (RF-SAU-EXECUCAO-001..006, -009, -010; RF-SAU-EXERCICIO-005 history sheet,
// -006 record mark). ResumoTreino lives in SummaryPage.tsx.
//
// Route `/workouts/session` (what the plan and the other screens may link to):
//   ?member=<memberId>   whose session (default: the viewer; a guardian leads a dependent's, RF-SAU-EXECUCAO-010)
//   ?workout=<workoutId> start this workout when the member has no session (RF-SAU-EXECUCAO-001 C01, C02); with a
//                        session of another workout the conflict dialog offers to continue or discard (C04)
//   &exercise=<n>        with `workout`: opens that exercise (1 is the first); without a session of this workout, the
//                        screen shows it without starting (C05), else goes to it in the session (C06)
//   ?workout=free        start a free workout, empty (C03)
//   ?state=<estado>      prototype state (fake adapters only): serie, permissao, descanso, descansoFim, pesoCorporal,
//                        superset, menu, historico, dependente (with member=m-theo), retomar, livre, naoIniciado,
//                        pausado, descansoPausado, descansoAjustado, sugestaoCarga, ultimo,
//                        contagem, contagemPreparo, contagemCorrendo, contagemPausada, contagemFim, contagemLado,
//                        cronometro, cronometroCorrendo, cronometroAlvo
// Without a session and without `workout`, it goes back to the plan.

import { Banner, Button, Chip, Dialog, EmptyState, Field, ListItem, ListItemIcon, RestTimer, Screen, SetRow, SetTable, Sheet, Spinner, StepProgress, iconButtonClass, useCountdown, useFooterPanelFits, useKeyboardOpen, useOnlineStatus, useSnackbar, type SetCell } from '@mfp/ui';
import { restSoundChoice, routes } from '@mfp/web-navigation';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { useProtoState, useSessionUseCases } from '../../../di/workouts-dependencies.tsx';
import {
  addExerciseAfter,
  addSet,
  applyLoad,
  currentExercise,
  doneExerciseCount,
  doneSetCount,
  doneSets,
  isDone,
  isFinished,
  lastPendingSet,
  canLinkSuperset,
  linkSuperset,
  nextExercise,
  pendingSet,
  perDumbbell,
  recordSets,
  withPreviousBest,
  removeSet,
  restoreSet,
  roundHalf,
  setNote,
  skipExercise,
  suggestedLoad,
  groupRest,
  supersetNow,
  swapExercise,
  swapStartsOver,
  withLastValues,
  totalSetCount,
  unlinkSuperset,
  weighted,
  type ActiveSession,
  type SessionExercise,
  type SessionSet,
} from '../../../domain/session.ts';
import type { LastTime } from '../../../application/session-use-cases.ts';
import type { LoadSuggestion } from '../../../domain/load-suggestion.ts';
import { elapsedMs, pauseWorkout, restLeftMs, resumeWorkout, toggleRest } from '../../../domain/session-pause.ts';
import { MAX_REST_SECONDS, adjustRest, keepRest, restToKeep, setExerciseRest } from '../../../domain/session-rest.ts';
import { cancelTimer, endFirstSide, isFirstSide, otherTimer, readTimer, secondsToLog, skipPrepare, startTimer, toggleTimer } from '../../../domain/session-timer.ts';
import { isPerSide } from '../../../domain/exercises.ts';
import { timerModeOf } from '../../../domain/workouts.ts';
import type { ExerciseChoice } from '../../../domain/session-gateway.ts';
import type { ExerciseHistoryItem, Household, Member } from '../../../domain/workouts.ts';
import { ICON, Icon, artOf, listArtOf } from './session-icons.tsx';
import { loadUnitLabel, storedLoad, useLoadUnit, useLoadUnitChange } from './load-unit.ts';
import { equipmentText, formatDayMonth, formatElapsed, formatKg, formatLoad, formatLongDate, formatNumber, formatRest, formatShortTime, formatTime, listAnd, loadAccepted, musclesText, parseNumber, repsAccepted } from './session-format.ts';
import { leadsDependent, useSessionChanges, useSessionData, useTick } from './session-state.ts';
import { sessionSteps, useSwipe } from './session-steps.ts';
import { setsLine } from './library-format.ts';
import { SetClockPanel, clockAction, useSetClock } from './set-clock.tsx';
import { parseSetTime, setTime } from './set-time.ts';
import { t } from './texts.ts';
import './session.css';

export { SummaryPage } from './SummaryPage.tsx';

const sessionPath = () => `${routes.workouts.root()}/session`;
export const withMember = (path: string, household: Household, member: Member) => (member.memberId === household.viewerMemberId ? path : `${path}?member=${encodeURIComponent(member.memberId)}`);

/** The detail of the exercise; its "back" returns to the session, on the same set (RF-SAU-EXECUCAO-005 C08), or to the workout not started. */
const detailPath = (exerciseId: string, household: Household, member: Member, preview: string | null): string => {
  const path = withMember(`${routes.workouts.root()}/exercises/${encodeURIComponent(exerciseId)}`, household, member);
  return `${path}${path.includes('?') ? '&' : '?'}back=${preview ? encodeURIComponent(`session:${preview}`) : 'session'}`;
};

export function SessionPage() {
  const { state, setSession, retry } = useSessionData();
  const [params] = useSearchParams();
  // An address with a workout and no exercise starts it as soon as it is read.
  if (state.status !== 'ready') return <Opening failed={state.status === 'error'} onRetry={retry} asks={params.has('workout') && !params.has('exercise')} />;
  return <SessionStart household={state.data.household} member={state.data.member} session={state.data.session} setSession={setSession} reload={retry} />;
}

/** The waits before each read after the connection returned: at once, then the ones of TanStack Query. */
const REREAD_WAITS_MS: readonly number[] = [0, 1000, 2000];

/**
 * What a screen of the workout shows until it opens: loading, or that it could not load. Without connection it says so, and
 * reads again by itself when it returns (RF-APP-DADOS-003 C02, DIV-2806), also when the read that began without it fails
 * only after. The browser may say that it returned before the service answers, so it reads up to three times, as the other
 * screens do (`retryRead`, DIV-2807). `asks`: trying again would start a workout, which only the person does (RN-APP-DADOS-005): the button waits
 * for them.
 */
export function Opening({ failed, onRetry, asks = false }: { readonly failed: boolean; readonly onRetry: () => void; readonly asks?: boolean }) {
  const online = useOnlineStatus();
  /** How many of the reads after the connection returned are still to be done. */
  const [left, setLeft] = useState(0);
  const again = failed && left > 0 && !asks;
  useEffect(() => {
    if (!online) {
      setLeft(REREAD_WAITS_MS.length);
      return undefined;
    }
    if (!again) return undefined;
    const timer = setTimeout(() => {
      setLeft(left - 1);
      onRetry();
    }, REREAD_WAITS_MS[REREAD_WAITS_MS.length - left]);
    return () => clearTimeout(timer);
  }, [online, again, left, onRetry]);
  return (
    <Screen centered>
      {!online ? (
        <EmptyState role="status" title={t.data.offlineAction} />
      ) : failed && !again ? (
        <Banner tone="danger" role="alert" actions={<Button variant="text" onClick={onRetry}>{t.common.retry}</Button>}>
          {t.common.loadError}
        </Banner>
      ) : (
        <Spinner label={t.common.loading} />
      )}
    </Screen>
  );
}

interface ViewProps {
  readonly household: Household;
  readonly member: Member;
  readonly session: ActiveSession | null;
  readonly setSession: (s: ActiveSession | null) => void;
}

/** What the naoIniciado state opens: "Puxar 1" at "Pullover com halter" (fake adapters only). */
const PROTO_PREVIEW = { workout: 'w-pull-1', exercise: 3 };

/** Starts the asked workout, shows it before starting, or offers to continue the session in progress (RF-SAU-EXECUCAO-001). */
function SessionStart({ household, member, session, setSession, reload }: ViewProps & { readonly reload: () => void }) {
  const uc = useSessionUseCases();
  const [params, setParams] = useSearchParams();
  const proto = useProtoState();
  const sample = proto === 'naoIniciado' && !session && !params.has('started') ? PROTO_PREVIEW : null;
  const wanted = params.get('workout') ?? sample?.workout ?? null;
  const position = Number(params.get('exercise') ?? 0);
  const exercise = Number.isInteger(position) && position > 0 ? position - 1 : (sample?.exercise ?? null);
  const wantedId = wanted === 'free' ? null : wanted;
  const snackbar = useSnackbar();
  const [starting, setStarting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [wantedName, setWantedName] = useState<string | null>(null);
  const plan = withMember(routes.workouts.root(), household, member);
  const dropWanted = () => {
    const next = new URLSearchParams(params);
    next.delete('workout');
    next.delete('exercise');
    setParams(next, { replace: true });
  };
  const onScreen = useRef(false);
  useLayoutEffect(() => {
    onScreen.current = true;
    return () => void (onScreen.current = false);
  }, []);
  const start = async () => {
    setStarting(true);
    setFailed(false);
    try {
      setSession(await uc.startSession(member.memberId, wantedId));
      // Whoever left while it was starting stays where they are: changing the params would bring them back here.
      if (onScreen.current) dropWanted();
    } catch {
      setFailed(true);
    } finally {
      setStarting(false);
    }
  };
  const here = !!session && wanted !== null && session.workoutId === wantedId;
  // Only a workout of the list has something to show before it starts.
  const preview = wantedId !== null && exercise !== null && !here;
  const conflict = !!session && !preview && wanted !== null && session.workoutId !== wantedId;
  useEffect(() => {
    if (!session && wanted !== null && !preview && !starting) void start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, wanted, preview]);
  // Before the screen can be touched: after "Sair da execução", changing the params would bring the person back here.
  useLayoutEffect(() => {
    if (here) dropWanted();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, wanted]);
  useEffect(() => {
    if (conflict && wantedId) void uc.workoutName(wantedId).then(setWantedName);
  }, [conflict, wantedId, uc]);
  // Reads the session again before starting: when only the answer was lost, the service already has it and would refuse
  // a second start (409 session-in-progress) every time.
  if (preview)
    return (
      <Preview
        key={wantedId}
        household={household}
        member={member}
        workoutId={wantedId}
        exercise={exercise}
        onStart={() => {
          const next = new URLSearchParams(params);
          next.set('workout', wantedId);
          next.delete('exercise');
          if (sample) next.set('started', '1');
          setParams(next, { replace: true });
        }}
      />
    );
  if (!session) return wanted === null ? <Navigate to={plan} replace /> : <Opening failed={failed} onRetry={reload} asks />;
  const started = formatTime(session.startedAt);
  return (
    <>
      <ActiveSessionView household={household} member={member} session={session} setSession={setSession} {...(here && exercise !== null ? { open: exercise } : {})} />
      <Dialog
        open={conflict}
        title={t.workouts.conflictTitle}
        body={t.workouts.conflictBody(t.workouts.ongoingMeta(session.workoutName ?? t.workouts.freeWorkout, doneExerciseCount(session), session.exercises.length, started), wantedId ? (wantedName ?? '') : t.workouts.freeWorkout)}
        onClose={dropWanted}
        actions={
          <>
            <Button
              variant="text"
              disabled={starting}
              onClick={async () => {
                setStarting(true);
                try {
                  await uc.discard(session);
                  setSession(null);
                } catch {
                  snackbar({ text: t.workouts.saveFailed, tone: 'error' });
                } finally {
                  setStarting(false);
                }
              }}
            >
              {t.workouts.discardAndStart}
            </Button>
            <Button onClick={dropWanted}>{t.workouts.continueSession}</Button>
          </>
        }
      />
    </>
  );
}

/** The workout before it starts (RF-SAU-EXECUCAO-001 C05): sets and targets, no clock, nothing to log. */
function Preview({ household, member, workoutId, exercise, onStart }: { readonly household: Household; readonly member: Member; readonly workoutId: string; readonly exercise: number; readonly onStart: () => void }) {
  const uc = useSessionUseCases();
  const [workout, setWorkout] = useState<ActiveSession | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (failed) return undefined;
    const controller = new AbortController();
    void uc.preview(member.memberId, workoutId, { signal: controller.signal }).then(
      (w) => !controller.signal.aborted && setWorkout({ ...w, current: Math.min(exercise, Math.max(0, w.exercises.length - 1)) }),
      () => !controller.signal.aborted && setFailed(true),
    );
    return () => controller.abort();
  }, [uc, member.memberId, workoutId, exercise, failed]);
  if (failed || !workout) return <Opening failed={failed} onRetry={() => setFailed(false)} />;
  return <ActiveSessionView household={household} member={member} session={workout} setSession={(s) => s && setWorkout(s)} onStart={onStart} />;
}

type OverlayKind = 'menu' | 'history' | 'note' | 'rest' | 'swap' | 'add' | 'permission';
type Overlay =
  | { readonly kind: OverlayKind; /** The exercise it was opened for: the clock of a set may end meanwhile and take the screen to another one (DIV-2341). */ readonly of?: string }
  | null;

const initialOverlay = (proto: string | null): Overlay =>
  proto === 'menu'
    ? { kind: 'menu' }
    : proto === 'historico'
      ? { kind: 'history' }
      : proto === 'permissao'
        ? { kind: 'permission' }
        : proto === 'trocarNaHora' || (proto && proto in PROTO_SWAP_SEARCH)
          ? { kind: 'swap' }
          : proto === 'adicionarNaHora'
            ? { kind: 'add' }
            : null;

/** The searches the prototype's states show typed: adicionarNaHora, and the ones of the swap sheet (fake adapters only). */
const PROTO_ADD_SEARCH = 'encolhimento';
const PROTO_SWAP_SEARCH: Readonly<Record<string, string>> = { trocarBusca: 'supino', trocarBuscaVazia: 'trampolim', trocarBuscaJaNoTreino: 'remada unilateral' };

/**
 * Values of a set for its log type: the shown numbers become the logged ones (RN-SAU-EXECUCAO-003). Null with a number
 * the service does not take. `kept` is the load of a field nobody typed in: reading its text back from lb would turn
 * 14 kg into 14,02 and give a false record.
 */
function valuesOf(ex: SessionExercise, load: string, reps: string, kept?: number): SessionSet | null {
  const out: { loadKg?: number; reps?: number; durationSeconds?: number } = {};
  if (timerModeOf(ex)) {
    const time = parseSetTime(reps);
    return time === null ? out : { durationSeconds: time };
  }
  const r = parseNumber(reps);
  if (r !== null) out.reps = Math.round(r);
  const l = parseNumber(load);
  if (weighted(ex) && l !== null) out.loadKg = kept ?? storedLoad(l);
  const accepted =
    (out.reps === undefined || repsAccepted(out.reps)) &&
    (out.loadKg === undefined || loadAccepted(out.loadKg));
  return accepted ? out : null;
}

const shownValue = (ex: SessionExercise, set: SessionSet): string => {
  if (timerModeOf(ex)) return set.durationSeconds === undefined ? '' : setTime(set.durationSeconds);
  return set.reps === undefined ? '' : formatNumber(set.reps);
};

/** "14 kg × 12", "12 repetições" without load or "30 s" of a set target. */
export function setTarget(ex: SessionExercise, set: SessionSet): string {
  const reps = shownValue(ex, set);
  if (weighted(ex) && set.loadKg !== undefined) return t.health.setWeightReps(formatKg(set.loadKg), reps);
  if (timerModeOf(ex)) return reps;
  return set.reps === 1 ? t.health.countRepsOne(1) : t.health.countReps(set.reps ?? 0);
}

const shownLoad = (ex: SessionExercise, set: number): string => {
  const load = suggestedLoad(ex, set);
  return load === undefined ? '' : formatLoad(load);
};

/** The set as the screen shows it before it is logged: with the suggested load (RN-SAU-EXECUCAO-003). */
const shownSet = (ex: SessionExercise, set: number): SessionSet => {
  const load = suggestedLoad(ex, set);
  return load === undefined ? ex.sets[set]! : { ...ex.sets[set]!, loadKg: load };
};

/** An exercise of the session, whatever its position: a swap or an exercise added before it changes the position. */
const exerciseKey = (exercises: ActiveSession['exercises'], e: number): string => {
  const id = exercises[e]?.exerciseId;
  return `${id}#${exercises.slice(0, e).filter((x) => x.exerciseId === id).length}`;
};

interface SessionViewProps extends ViewProps {
  readonly session: ActiveSession;
  /** Exercise to go to when the session opens (tapped in the workout, RF-SAU-EXECUCAO-001 C06). */
  readonly open?: number;
  /** The workout is only shown, not started: what "Iniciar treino" does (RF-SAU-EXECUCAO-001 C05). */
  readonly onStart?: () => void;
}

function ActiveSessionView({ household, member, session, setSession, open, onStart }: SessionViewProps) {
  const started = !onStart;
  const uc = useSessionUseCases();
  const proto = useProtoState();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const { latest, show, run, keep, settled } = useSessionChanges(member.memberId, session, setSession);
  const [overlay, setOverlay] = useState<Overlay>(() => initialOverlay(proto));
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  // Empty, not back to the suggested load: closing the keyboard logs a filled set, and it would log a load nobody typed.
  useLoadUnitChange(() => setDrafts((d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, k.endsWith(':load') ? '' : v]))));
  const [editing, setEditing] = useState<number | null>(null);
  const [focusSet, setFocusSet] = useState<number | null>(null);
  const pendingLog = useRef<{ ex: number; set: number; values: SessionSet } | null>(null);
  const [resumeOpen, setResumeOpen] = useState(session.stale);
  /** The answer to "Descartar" on the way: a second tap would send it again, and the workout could be finished meanwhile. */
  const [discarding, setDiscarding] = useState(false);
  const plan = withMember(routes.workouts.root(), household, member);
  const summary = withMember(`${sessionPath()}/summary`, household, member);
  const device = uc.device;
  const [sound, setSound] = useState(() => device.soundOn());

  const change = (edit: (s: ActiveSession) => ActiveSession) => run(edit, uc.change);
  /** The summary reads the session from the service: it opens when every change got there, and not without the last one. */
  const openSummary = async () => {
    if (await settled()) navigate(summary);
  };
  useEffect(() => {
    const controller = new AbortController();
    if (!started) return undefined;
    if (open !== undefined && latest.current.exercises[open]) goTo(open);
    void uc.workoutSupersets(latest.current, { signal: controller.signal }).then((regroup) => {
      if (regroup && !controller.signal.aborted) void change(regroup);
    });
    return () => controller.abort();
    // Once per session opened: the workout may have changed since the session was copied from it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uc, session.sessionId]);

  const index = currentExercise(session);
  const shown = session.exercises[index];
  /* the last sessions of the exercise: its note (RF-SAU-EXECUCAO-006 C01), the marks to beat (RF-SAU-EXERCICIO-006) and the suggestion of load (RF-SAU-EXECUCAO-012),
     shown before the first set and never changing the load by itself */
  const [lastTimes, setLastTimes] = useState<Readonly<Record<string, LastTime>>>({});
  // The step of the suggestion follows the load unit of whoever uses the app (RN-SAU-EXECUCAO-016).
  const unit = useLoadUnit();
  const exerciseId = shown?.exerciseId;
  const lastKey = exerciseId ? `${exerciseId}:${unit}` : undefined;
  useEffect(() => {
    if (!shown || !lastKey || lastTimes[lastKey]) return undefined;
    const controller = new AbortController();
    void uc.lastTime(member, shown, { signal: controller.signal }, unit).then((x) => !controller.signal.aborted && setLastTimes((all) => ({ ...all, [lastKey]: x })));
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uc, member, lastKey]);
  const lastTime = lastKey ? lastTimes[lastKey] : undefined;
  const ex = shown && withPreviousBest(shown, lastTime?.best);
  const free = session.workoutId === null;
  const total = session.exercises.length;
  const allDone = total > 0 && session.exercises.every(isFinished);
  const current = ex && !ex.skipped ? pendingSet(ex) : -1;

  /* rest (RF-SAU-EXECUCAO-004): counted from the end time, so it survives reloads (RF-SAU-EXECUCAO-009) */
  const rest = session.rest ?? null;
  // The hook ticks the screen; the value is read from the end time on every render (no stale 0 when a rest starts).
  useCountdown(rest && !rest.paused ? rest.endsAt : null, uc.now);
  useTick(started && !session.pausedAt);
  const remaining = rest ? Math.ceil(restLeftMs(rest, uc.now()) / 1000) : 0;
  const resting = !!rest && remaining > 0;
  const typing = useKeyboardOpen();
  const restEnded = !!rest && remaining <= 0;
  const pane = useRef<HTMLElement>(null);
  const restPanel = useRef<HTMLDivElement>(null);
  const restFits = useFooterPanelFits(pane, restPanel, resting || restEnded || session.timer?.exercise === index);
  const pulsed = useRef<number | null>(null);
  const notified = useRef<number | null>(null);
  const completed = useRef<number | null>(null);
  const restExercise = ex;
  const restSetIndex = current;
  useEffect(() => {
    // A paused rest makes no sound and gives no notice (RN-SAU-EXECUCAO-014).
    if (!rest || rest.paused) return;
    if (remaining > 0 && remaining <= 3 && pulsed.current !== remaining) {
      pulsed.current = remaining;
      device.pulse(restSoundChoice());
    }
    // The long "rest complete" tone when the rest ends (RN-SAU-EXECUCAO-013), once per rest.
    if (remaining <= 0 && completed.current !== rest.endsAt && pulsed.current !== null) {
      completed.current = rest.endsAt;
      device.restComplete(restSoundChoice());
    }
    if (remaining <= 0 && notified.current !== rest.endsAt && restExercise && restSetIndex >= 0) {
      notified.current = rest.endsAt;
      device.notify(t.session.restDoneNotification(restSetIndex + 1, restExercise.exerciseName));
    }
  }, [remaining, rest, device, restExercise, restSetIndex]);

  // The buttons of the rest leave the screen with it: whoever was on one of them stays in the panel, and does not go back to
  // the top of the page (DIV-2585).
  const onRestPanel = !!restPanel.current?.contains(document.activeElement);
  useLayoutEffect(() => {
    if (restEnded && onRestPanel) restPanel.current?.querySelector<HTMLElement>('.mfp-rest-timer')?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- where the focus was right before the rest ended
  }, [restEnded]);

  // Said once, with the exercise of the moment: going to another one with the panel still there does not say it again.
  const [endWords, setEndWords] = useState('');
  if (restEnded !== (endWords !== '')) setEndWords(!restEnded ? '' : restExercise && restSetIndex >= 0 ? t.session.restDoneNotification(restSetIndex + 1, restExercise.exerciseName) : t.session.restDone);

  // What was typed belongs to the exercise, not to its position.
  const draftsOf = (e: number) => `${exerciseKey(latest.current.exercises, e)}:`;
  const key = (e: number, s: number, field: 'load' | 'reps') => `${draftsOf(e)}${s}:${field}`;
  const draftOf = (e: number, s: number, field: 'load' | 'reps', fallback: string) => drafts[key(e, s, field)] ?? fallback;

  const clearDrafts = (e: number, s?: number) => {
    const prefix = `${draftsOf(e)}${s === undefined ? '' : `${s}:`}`;
    setDrafts((d) => Object.fromEntries(Object.entries(d).filter(([k]) => !k.startsWith(prefix))));
  };
  const doLog = (e: number, s: number, values: SessionSet, at?: number, behindSheet = false) => {
    pulsed.current = null;
    setFocusSet(null);
    clearDrafts(e, s);
    void run((x) => uc.logged(x, e, s, values, at), (x, base) => uc.saveSet(x, e, s, base));
    // The last set of the workout: the summary is the next page (RF-SAU-EXECUCAO-007 C01).
    if (!latest.current.exercises.every(isFinished)) return;
    if (behindSheet) summaryDue.current = true;
    else void openSummary();
  };
  const typedValues = (e: number, s: number): SessionSet | null => {
    const exercise = latest.current.exercises[e]!;
    const suggested = shownLoad(exercise, s);
    const load = draftOf(e, s, 'load', suggested);
    return valuesOf(exercise, load, draftOf(e, s, 'reps', shownValue(exercise, exercise.sets[s]!)), load === suggested ? suggestedLoad(exercise, s) : undefined);
  };
  /** A time outside 1 s to 6 h, or that cannot be read, is not logged (RN-SAU-EXECUCAO-017). */
  const refusesTime = (e: number, values: SessionSet): boolean => {
    if (!timerModeOf(latest.current.exercises[e]!) || values.durationSeconds !== undefined) return false;
    snackbar({ text: t.session.timeInvalid, tone: 'error' });
    return true;
  };
  const submit = (e: number, s: number) => {
    const values = typedValues(e, s);
    if (!values || refusesTime(e, values)) return;
    if (device.noticePermission() === 'default' && !device.noticeAsked()) {
      pendingLog.current = { ex: e, set: s, values };
      setOverlay({ kind: 'permission' });
      return;
    }
    doLog(e, s, values);
  };
  const answerNotice = async (allow: boolean) => {
    setOverlay(null);
    await device.answerNotice(allow);
    const values = ex && current >= 0 ? typedValues(index, current) : null;
    const p = pendingLog.current ?? (values ? { ex: index, set: current, values } : null);
    pendingLog.current = null;
    if (p) doLog(p.ex, p.set, p.values);
  };
  const correct = (e: number, s: number) => {
    const values = typedValues(e, s);
    if (!values || refusesTime(e, values)) return;
    setEditing(null);
    clearDrafts(e, s);
    void run((x) => uc.corrected(x, e, s, values), (x, base) => uc.saveSet(x, e, s, base));
  };
  /**
   * The keyboard was closed on the set (RF-SAU-EXECUCAO-002 C08, C09): with what was typed and every field filled, the
   * same as "Registrar série", or the correction of a set already done; with an empty field, nothing.
   */
  const dismissed = (e: number, s: number) => {
    const exercise = latest.current.exercises[e]!;
    if (drafts[key(e, s, 'load')] === undefined && drafts[key(e, s, 'reps')] === undefined) return;
    const values = typedValues(e, s);
    if (!values) return;
    if ((weighted(exercise) && values.loadKg === undefined) || (values.reps === undefined && values.durationSeconds === undefined)) return;
    if (editing === s) correct(e, s);
    else if (!isDone(exercise.sets[s]!)) submit(e, s);
  };
  const add = () => {
    setFocusSet(current < 0 && ex ? ex.sets.length : null);
    void change((x) => addSet(x, index));
  };
  const remove = (s: number) => {
    const exercise = latest.current.exercises[index]!;
    const removed = exercise.sets[s]!;
    clearDrafts(index, s);
    void change((x) => removeSet(x, index, s));
    snackbar({ text: t.session.setRemoved(s + 1), action: { label: t.common.undo, onAction: () => void change((x) => restoreSet(x, index, removed, !!exercise.setsChanged)) } });
  };
  const skipRest = () => change((x) => ({ ...x, rest: null }));
  const goTo = (i: number) => {
    setEditing(null);
    setFocusSet(null);
    if (started) void change((x) => ({ ...x, current: i }));
    else show({ ...latest.current, current: i });
  };
  const previous = () => index > 0 && goTo(index - 1);
  const following = () => {
    if (index + 1 < total) goTo(index + 1);
    else if (started && total > 0) void openSummary();
  };
  const skip = () => {
    // A finished exercise has nothing to skip: only the next one opens.
    if (!ex || isFinished(ex)) return following();
    void change((x) => {
      const skipped = skipExercise(x, index);
      return { ...skipped, current: nextExercise(skipped, index), rest: null };
    });
    if (latest.current.exercises.every(isFinished)) void openSummary();
  };
  const swipe = useSwipe(previous, following);

  /* the sheet and its exercise, which is not always the one on screen; one that left the session (its change was refused) closes it */
  const sheetAt = overlay?.of === undefined ? index : session.exercises.findIndex((_, i) => exerciseKey(session.exercises, i) === overlay.of);
  const sheet = sheetAt < 0 ? null : overlay;
  const sheetEx = session.exercises[sheetAt];
  /** Opens a sheet for the exercise on screen or, from "Mais ações", for the one its menu is about. */
  const openSheet = (kind: OverlayKind) => setOverlay({ kind, ...(sheet?.of !== undefined ? { of: sheet.of } : ex ? { of: exerciseKey(session.exercises, index) } : {}) });
  /** The clock logged the last set with a sheet open: what is written there comes first, and the summary opens when it closes. */
  const summaryDue = useRef(false);
  const sheetOpen = sheet !== null;
  useEffect(() => {
    if (sheetOpen || !summaryDue.current) return;
    summaryDue.current = false;
    if (latest.current.exercises.every(isFinished)) void openSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetOpen]);

  /* clock of the set done by time (RF-SAU-EXECUCAO-016): device state, so it does not wait for the service, unless it also resumes the workout */
  const mode = ex ? timerModeOf(ex) : null;
  const { reading, announcement } = useSetClock({ session, started, now: uc.now, device, onFinished: (timer, seconds, at) => doLog(timer.exercise, timer.set, { durationSeconds: seconds }, at, sheet !== null) });
  const timing = reading?.timer.exercise === index ? reading : null;
  const changeClock = (edit: (s: ActiveSession) => ActiveSession) => void (latest.current.pausedAt ? change(edit) : keep(edit));
  const startClock = () => {
    const other = otherTimer(latest.current, index);
    if (other) {
      snackbar({ text: t.session.otherTimerRunning(other.exerciseName), action: { label: t.session.goToExercise(other.exerciseName), onAction: () => goTo(latest.current.timer?.exercise ?? index) } });
      return;
    }
    // A time typed and not logged is the target the person wants now.
    const values = typedValues(index, current) ?? {};
    if ((mode === 'countdown' || drafts[key(index, current, 'reps')] !== undefined) && refusesTime(index, values)) return;
    clearDrafts(index, current);
    setEditing(null);
    changeClock((x) => startTimer(x, index, values.durationSeconds, uc.now()));
  };
  const nextOfClock = () => {
    if (!latest.current.timer) return;
    const read = readTimer(latest.current.timer, uc.now());
    if (read.phase !== 'run') changeClock((x) => skipPrepare(x, uc.now()));
    else if (isFirstSide(read)) changeClock((x) => endFirstSide(x, uc.now()));
    else doLog(read.timer.exercise, read.timer.set, { durationSeconds: secondsToLog(read) });
  };

  const asked = started && ex && doneSets(ex) === 0 && !ex.skipped ? ex : null;
  const suggestion = asked ? lastTime?.suggestion : null;
  const usable = !!asked && !!suggestion && asked.sets.some((x) => x.loadKg !== suggestion.loadKg);
  const tip = suggestion && (usable || suggestion.kind === 'keep') ? suggestion : null;

  /* header */
  const leads = leadsDependent(household, member);
  const workoutName = session.workoutName ?? t.workouts.freeWorkout;
  const title = leads ? t.health.joinDot(workoutName, member.displayName) : workoutName;
  const clock = formatElapsed(elapsedMs(session, uc.now()));
  const setCount = session.exercises.reduce((n, e) => n + e.sets.length, 0);
  const skippedBefore = session.exercises.slice(0, index).filter((e) => e.skipped).at(-1);
  const caption = !ex
    ? t.health.joinDot(t.workouts.freeWorkout, t.session.noExercisesYet)
    : skippedBefore
      ? t.health.joinDot(t.session.step(index + 1, total), t.session.skipped(skippedBefore.exerciseName))
      : t.session.step(index + 1, total);

  /* main action: with the keyboard open the rest shrinks to one line (with its own "Pular") and the set can be logged */
  let main: { label: string; secondary?: boolean; onClick: () => void };
  if (onStart) main = { label: t.session.startWorkout, onClick: onStart };
  else if (!ex) main = { label: t.workouts.addExercise, onClick: () => openSheet('add') };
  else if (timing) main = { label: clockAction(timing), onClick: nextOfClock };
  else if (resting && !typing) main = { label: t.session.skipRest, secondary: true, onClick: () => void skipRest() };
  else if (allDone || (current < 0 && index === total - 1)) main = { label: t.session.finish, onClick: () => void openSummary() };
  else if (current >= 0 && mode && !typing) main = { label: mode === 'countdown' ? t.session.startCountdown : t.session.startStopwatch, onClick: startClock };
  else if (current >= 0) main = { label: t.session.logSet, onClick: () => submit(index, current) };
  else main = { label: t.session.nextExercise, onClick: () => goTo(nextExercise(session, index)) };

  /* rest panel: what comes next */
  const nextUp = (() => {
    if (!ex) return null;
    const i = current >= 0 ? index : nextExercise(session, index);
    const e = session.exercises[i];
    const s = e ? pendingSet(e) : -1;
    if (!e || s < 0) return null;
    return { n: s + 1, target: setTarget(e, shownSet(e, s)) };
  })();

  const group = ex ? supersetNow(session, index) : [];
  const sheetGroup = sheetEx ? supersetNow(session, sheetAt) : [];
  const kept = restToKeep(session);
  const groupRestSeconds = groupRest(session, index);
  // What comes before the rest; on the last of the group, the one before it. With every set done there is nothing to alternate.
  const groupName = (i: number) => session.exercises[group[i]!]!.exerciseName;
  const groupAt = group.indexOf(index);
  const superset =
    group.length > 1 && !group.every((i) => isFinished(session.exercises[i]!))
      ? t.session.supersetBanner(groupAt + 1, group.length, groupName(Math.min(groupAt, group.length - 2)), groupName(group.length - 1), formatRest(groupRestSeconds))
      : null;

  return (
    <section ref={pane} className={`mfp-pane mfp-sx${device.prefersReducedMotion() ? ' mfp-sx--still' : ''}${restFits ? '' : ' mfp-sx--tight'}`} aria-labelledby="sx-exercise">
      {leads ? (
        <div className="mfp-sx-for" role="status">
          <Icon d={ICON.person} className="mfp-badge__icon" />
          {t.health.joinDot(t.session.memberWorkout(member.displayName), t.session.loggedByYou)}
        </div>
      ) : null}
      <div className="mfp-sx-top">
        <Link className={iconButtonClass()} to={plan} aria-label={t.session.exit}>
          <Icon d={ICON.back} />
        </Link>
        <p className="mfp-sx-top__title">
          <strong>{title}</strong>
          {started ? (
            <button type="button" className={`mfp-sx-clock${session.pausedAt ? ' mfp-sx-clock--paused' : ''}`} aria-label={session.pausedAt ? t.session.resumeWorkout : t.session.pauseWorkout} onClick={() => void change((x) => (x.pausedAt ? resumeWorkout(x, uc.now()) : pauseWorkout(x, uc.now())))}>
              <Icon d={session.pausedAt ? ICON.play : ICON.pause} />
              {session.pausedAt ? t.session.pausedAt(clock) : t.session.elapsed(clock)}
            </button>
          ) : (
            t.session.overview(total, setCount)
          )}
        </p>
        <button type="button" className={iconButtonClass()} aria-label={t.session.exerciseActions} disabled={!ex} onClick={() => openSheet('menu')}>
          <Icon d={ICON.more} />
        </button>
      </div>
      <p className="mfp-visually-hidden" role="status">
        {session.pausedAt ? t.session.paused : ''}
      </p>
      <p className="mfp-visually-hidden" role="status">
        {announcement}
      </p>
      {/* There before the rest ends: a region that arrives with its text is not always read. */}
      <p className="mfp-visually-hidden" role="status" aria-live="assertive">
        {endWords}
      </p>
      <div className="mfp-sx-progress">
        {total > 0 ? <StepProgress label={t.session.exercises} steps={sessionSteps(session, index, started)} onSelect={(i) => (i < total ? goTo(i) : void openSummary())} /> : null}
        <div className="mfp-sx-nav">
          <button type="button" className={iconButtonClass()} aria-label={t.session.previousExercise} disabled={index === 0} onClick={previous}>
            <Icon d={ICON.back} />
          </button>
          <p className="mfp-step-progress__label">{caption}</p>
          <button type="button" className={iconButtonClass()} aria-label={index + 1 < total || !started ? t.session.nextExercise : t.session.summaryPage} disabled={total === 0 || (!started && index + 1 >= total)} onClick={following}>
            <Icon d={ICON.next} />
          </button>
        </div>
      </div>
      <div className="mfp-screen__body mfp-sx-body" {...swipe}>
        <div className="mfp-sx-wrap">
          <div>
            {ex && superset ? (
              <div className="mfp-sx-ss">
                {superset}
              </div>
            ) : null}
            {!ex ? (
              <EmptyState tone="saude" title={<span id="sx-exercise">{t.workouts.freeWorkout}</span>} body={t.session.freeBody} illustration={<Icon d={ICON.dumbbell} />} />
            ) : (
              <>
                <div className="mfp-sx-head">
                  <span className="mfp-sx-art">
                    <Icon d={artOf(ex.equipment, ex.logType)} />
                  </span>
                  <div>
                    <h1 className="mfp-sx-name" id="sx-exercise">
                      <Link to={detailPath(ex.exerciseId, household, member, started ? null : `${session.workoutId}:${index + 1}`)}>
                        {ex.exerciseName}
                      </Link>
                    </h1>
                    <p className="mfp-sx-meta">{exerciseMeta(ex, lastTime?.durationSeconds ?? null)}</p>
                  </div>
                </div>
                <div className="mfp-sx-chips">
                  <Chip mode="action" icon={<Icon d={ICON.clock} />} disabled={!started} onClick={() => openSheet('rest')}>
                    {t.session.restChip(formatRest(ex.restSeconds))}
                  </Chip>
                  <Chip mode="action" icon={<Icon d={ICON.chart} />} onClick={() => openSheet('history')}>
                    {t.session.history}
                  </Chip>
                  <Chip mode="action" icon={<Icon d={ICON.note} />} disabled={!started} onClick={() => openSheet('note')}>
                    {t.health.note}
                  </Chip>
                  {started && !ex.replaced ? (
                    <Chip mode="action" icon={<Icon d={ICON.skip} />} onClick={skip}>
                      {t.session.skipExercise}
                    </Chip>
                  ) : null}
                </div>
                {tip ? <LoadTip suggestion={tip} {...(usable ? { onUse: () => { clearDrafts(index); void change((x) => applyLoad(x, index, tip.loadKg)); } } : {})} /> : null}
                {lastTime?.note && !leads ? (
                  <p className="mfp-sx-note">
                    <strong>{t.session.lastNote(lastTime.note).slice(0, -lastTime.note.length).trimEnd()}</strong> {lastTime.note}
                  </p>
                ) : null}
                {ex.note ? <p className="mfp-sx-note">{t.health.noteRef(ex.note)}</p> : null}
                <SetTable
                  label={t.session.setsOf(ex.exerciseName)}
                  headers={{ index: t.health.colSet, values: mode ? [isPerSide(ex.exerciseId) ? t.session.timePerSideColumn : t.session.timeColumn] : weighted(ex) ? [loadUnitLabel(), t.health.colReps] : [t.health.colReps], done: t.session.colDone }}
                  {...(started && !ex.replaced ? { addLabel: t.health.addSet, onAdd: add } : {})}
                  {...(started && ex.sets.length > 1 && lastPendingSet(ex) >= 0 ? { removeLabel: t.session.removeSet, onRemove: () => remove(lastPendingSet(ex)) } : {})}
                >
                  {ex.sets.map((set, s) => {
                    const records = recordSets(ex);
                    const done = isDone(set);
                    // The set whose clock runs shows its target and takes no typing: "Cancelar" gives the field back.
                    const counting = timing?.timer.set === s ? timing.timer : null;
                    if (counting) return <SetRow key={s} index={s + 1} status="current" cells={[{ value: counting.targetSeconds === undefined ? '' : setTime(counting.targetSeconds) }]} checkLabel={t.health.setN(s + 1)} />;
                    const isCurrent = started && ((editing === null && s === current) || editing === s);
                    const cells: SetCell[] = [];
                    if (weighted(ex))
                      cells.push({
                        value: isCurrent ? draftOf(index, s, 'load', shownLoad(ex, s)) : shownLoad(ex, s),
                        inputLabel: t.health.weightOfSet(s + 1),
                        inputMode: 'decimal',
                        onChange: (v) => setDrafts((d) => ({ ...d, [key(index, s, 'load')]: v })),
                        autoFocus: focusSet === s,
                        ...(isCurrent && perDumbbell(ex) ? { hint: t.health.perDumbbell } : {}),
                      });
                    cells.push({
                      value: isCurrent ? draftOf(index, s, 'reps', shownValue(ex, set)) : shownValue(ex, set),
                      inputLabel: mode ? t.session.timeOfSet(s + 1) : t.health.repsOfSet(s + 1),
                      inputMode: mode ? 'text' : 'numeric',
                      autoFocus: focusSet === s && !weighted(ex),
                      onChange: (v) => setDrafts((d) => ({ ...d, [key(index, s, 'reps')]: v })),
                      ...(done && records.has(s) && !isCurrent ? { record: t.health.recordBadge } : {}),
                    });
                    if (isCurrent)
                      return (
                        <SetRow key={s} index={s + 1} status="current" cells={cells} checkLabel={editing === s ? t.common.save : t.session.logSetN(s + 1)} onSubmit={() => (editing === s ? correct(index, s) : submit(index, s))} onDismiss={() => dismissed(index, s)} />
                      );
                    return (
                      <SetRow
                        key={s}
                        index={s + 1}
                        status={done ? 'done' : 'pending'}
                        cells={cells}
                        {...(started ? { checkLabel: done ? t.session.editSetN(s + 1) : t.health.setN(s + 1) } : {})}
                        {...(done ? { onSelect: () => setEditing(s) } : {})}
                      />
                    );
                  })}
                </SetTable>
              </>
            )}
          </div>
          {/* The list of the workout beside the set (tablet and up): not in a free workout nor in a dependent's session, as the prototype. */}
          {session.workoutId && member.memberId === household.viewerMemberId ? (
          <aside className="mfp-sx-side" aria-label={t.session.exercises}>
            <p className="mfp-text-overline mfp-text-secondary">{t.session.exercises}</p>
            <ol>
              {session.exercises.map((e, i) => (
                <li key={i} aria-current={i === index ? 'step' : undefined}>
                  <span>{e.exerciseName}</span>
                  <span>{!started ? (e.sets.length === 1 ? t.health.countSetsOne(1) : t.health.countSets(e.sets.length)) : e.skipped ? t.session.sideSkipped : t.session.setsDone(doneSets(e), e.sets.length)}</span>
                </li>
              ))}
            </ol>
          </aside>
          ) : null}
        </div>
      </div>
      <div className="mfp-sx-bottom" data-keeps-keyboard>
        {/* Without room for it, the rest goes away before the set and the action (RN-APP-TELA-003); its end is still read aloud. */}
        <div ref={restPanel} className={restFits ? undefined : 'mfp-visually-hidden'}>
          {timing && ex && restFits ? (
            <SetClockPanel reading={timing} exercise={ex} onTogglePause={() => changeClock((x) => toggleTimer(x, uc.now()))} onCancel={() => changeClock(cancelTimer)} />
          ) : resting && rest && restFits ? (
            <RestTimer
              label={rest.paused ? t.session.restPaused : t.session.rest}
              paused={!!rest.paused}
              pauseText={rest.paused ? t.session.resume : t.session.pause}
              onTogglePause={() => void change((x) => toggleRest(x, uc.now()))}
              keepText={kept ? t.session.keepRest(formatRest(kept.seconds)) : undefined}
              onKeep={() => void change(keepRest)}
              remainingSeconds={remaining}
              totalSeconds={rest.totalSeconds}
              ariaLabel={rest.paused ? t.session.restPausedAt(remaining) : t.session.restTimer(remaining)}
              minusLabel={t.session.minusSecondsLabel(15)}
              plusLabel={t.session.plusSecondsLabel(15)}
              minusText={t.session.minusSeconds(15)}
              plusText={t.session.plusSeconds(15)}
              onAdjust={(d) => void change((x) => adjustRest(x, d, uc.now()))}
              compact={typing}
              skipText={t.session.skipRestShort}
              skipLabel={t.session.skipRest}
              onSkip={() => void skipRest()}
              next={nextUp ? t.session.restNext(nextUp.n, nextUp.target) : undefined}
            />
          ) : restEnded ? (
            <RestTimer label={t.session.restDone} remainingSeconds={0} totalSeconds={0} done announced compact={typing} next={nextUp ? t.health.joinDot(t.health.setN(nextUp.n), nextUp.target) : undefined} />
          ) : null}
        </div>
        <div className="mfp-sx-dock">
          <button type="button" className={iconButtonClass('outline', 'lg')} aria-label={t.exercises.swapTitle} disabled={!ex || !started || !!ex.replaced} onClick={() => openSheet('swap')}>
            <Icon d={ICON.swap} />
          </button>
          <Button size="lg" variant={main.secondary ? 'secondary' : 'primary'} onClick={main.onClick}>
            {main.label}
          </Button>
        </div>
      </div>

      {sheetEx ? (
        <Sheet open={sheet?.kind === 'menu'} title={sheetEx.exerciseName} onClose={() => setOverlay(null)} closeLabel={t.common.close}>
          <ul className="mfp-list">
            {started ? (
              <>
                {sheetEx.replaced ? null : (
                  <li>
                    <ListItem as="button" leading={<ListItemIcon><Icon d={ICON.swap} /></ListItemIcon>} title={t.session.swapToday} meta={t.session.swapTodayHelp} onClick={() => openSheet('swap')} />
                  </li>
                )}
                <li>
                  <ListItem as="button" leading={<ListItemIcon><Icon d={ICON.plus} /></ListItemIcon>} title={t.session.addAfter} onClick={() => openSheet('add')} />
                </li>
                {!sheetEx.replaced && (sheetGroup.length > 1 || canLinkSuperset(session, sheetAt)) ? (
                  <li>
                    <ListItem
                      as="button"
                      leading={<ListItemIcon><Icon d={ICON.link} /></ListItemIcon>}
                      title={sheetGroup.length > 1 ? t.workouts.undoSuperset : t.session.supersetWithNext}
                      meta={t.session.supersetHint}
                      onClick={() => {
                        setOverlay(null);
                        void change((x) => (sheetGroup.length > 1 ? unlinkSuperset(x, sheetAt) : linkSuperset(x, sheetAt)));
                      }}
                    />
                  </li>
                ) : null}
              </>
            ) : null}
            <li>
              <ListItem as="button" leading={<ListItemIcon><Icon d={ICON.chart} /></ListItemIcon>} title={t.session.viewHistory} onClick={() => openSheet('history')} />
            </li>
            <li>
              <ListItem
                as="button"
                leading={<ListItemIcon><Icon d={ICON.sound} /></ListItemIcon>}
                title={sound ? t.session.restSoundOn : t.session.restSoundOff}
                meta={t.session.restSoundHint}
                onClick={() => {
                  device.setSound(!sound);
                  setSound(!sound);
                }}
              />
            </li>
          </ul>
        </Sheet>
      ) : null}
      {sheetEx && sheet?.kind === 'history' ? <HistorySheet member={member} household={household} exercise={sheetEx} onClose={() => setOverlay(null)} /> : null}
      {sheetEx && sheet?.kind === 'note' ? <NoteSheet exercise={sheetEx} onClose={() => setOverlay(null)} onSave={(note) => void change((x) => setNote(x, sheetAt, note))} /> : null}
      {sheetEx && sheet?.kind === 'rest' ? (
        <RestSheet
          exercise={sheetEx}
          onClose={() => setOverlay(null)}
          onChange={(seconds) => void change((x) => setExerciseRest(x, sheetAt, seconds))}
        />
      ) : null}
      {sheet?.kind === 'swap' || sheet?.kind === 'add' ? (
        <ChoiceSheet
          mode={sheet.kind}
          session={session}
          exercise={sheetEx ?? null}
          {...(proto === 'adicionarNaHora' && sheet.kind === 'add' ? { initialText: PROTO_ADD_SEARCH } : proto && proto in PROTO_SWAP_SEARCH && sheet.kind === 'swap' ? { initialText: PROTO_SWAP_SEARCH[proto]! } : {})}
          onClose={() => setOverlay(null)}
          onPick={(choice) => {
            setOverlay(null);
            setEditing(null);
            setFocusSet(null);
            if (sheet.kind === 'swap') clearDrafts(sheetAt);
            if (sheet.kind === 'swap') {
              const to = choice.exercise;
              const startsOver = !choice.last && swapStartsOver(session, sheetAt, to);
              void change((x) => swapExercise(x, sheetAt, to, choice.last ?? {}));
              // The swap does not wait for the history: the values of the last session come when they are read.
              if (startsOver) void uc.lastSet(member.memberId, to).then((last) => void (Object.keys(last).length > 0 && change((x) => withLastValues(x, to.exerciseId, last))));
            } else
              void change((x) => {
                const added = addExerciseAfter(x, sheetAt, { ...choice.exercise, restSeconds: 90 }, choice.last ?? {});
                return { ...added, current: x.exercises.length === 0 ? 0 : sheetAt + 1 };
              });
          }}
        />
      ) : null}
      <Sheet
        open={overlay?.kind === 'permission'}
        title={t.session.notifyTitle}
        onClose={() => void answerNotice(false)}
        closeLabel={t.common.close}
        illustration={
          <div className="mfp-empty-state__illustration mfp-empty-state__illustration--saude">
            <Icon d={ICON.bell} />
          </div>
        }
        actions={
          <>
            <Button block onClick={() => void answerNotice(true)}>
              {t.common.continue}
            </Button>
            <Button block variant="text" onClick={() => void answerNotice(false)}>
              {t.common.notNow}
            </Button>
          </>
        }
      >
        <p className="mfp-sheet__body mfp-sx-center">{t.session.notifyBody(t.session.restDoneNotification((current >= 0 ? current : 0) + 2, ex?.exerciseName ?? ''))}</p>
      </Sheet>
      <Dialog
        open={resumeOpen}
        title={t.session.resumeTitle}
        body={t.session.resumeBody(workoutName, whenText(session.lastActivityAt, uc.now()), doneSetCount(session), totalSetCount(session))}
        onClose={() => (discarding ? undefined : setResumeOpen(false))}
        actions={
          <>
            <Button
              variant="text"
              busy={discarding}
              onClick={async () => {
                if (discarding) return;
                setDiscarding(true);
                try {
                  await uc.discard(session);
                  navigate(plan);
                } catch {
                  setDiscarding(false);
                  snackbar({ text: t.workouts.saveFailed, tone: 'error' });
                }
              }}
            >
              {t.common.discard}
            </Button>
            <Button disabled={discarding} onClick={() => navigate(summary)}>
              {t.session.finishWithLogged}
            </Button>
          </>
        }
      />
    </section>
  );
}

/** Raise, keep or lower the load (RF-SAU-EXECUCAO-012): what the last sessions say, and "Usar" to take it. */
function LoadTip({ suggestion, onUse }: { readonly suggestion: LoadSuggestion; readonly onUse?: () => void }) {
  const { kind } = suggestion;
  const load = formatKg(suggestion.loadKg);
  return (
    <div className="mfp-sx-tip" role="note">
      <Icon d={ICON[kind]} />
      <span>
        <strong>{kind === 'raise' ? t.session.suggestRaise(load) : kind === 'lower' ? t.session.suggestLower(load) : t.session.suggestKeep(load)}</strong>
        {kind === 'raise' ? t.session.suggestRaiseWhy(formatKg(suggestion.currentKg)) : kind === 'lower' ? t.session.suggestLowerWhy : suggestion.newLoad ? t.session.suggestKeepNewLoadWhy : t.session.suggestKeepWhy}
      </span>
      {onUse ? (
        <button type="button" onClick={onUse}>
          {t.session.useSuggestion}
        </button>
      ) : null}
    </div>
  );
}

/** "hoje às 7:42", "ontem às 19:10", or the date and time for older sessions. */
function whenText(iso: string, nowMs: number): string {
  const day = (ms: number) => {
    const d = new Date(ms);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  };
  const diff = Math.round((day(nowMs) - day(Date.parse(iso))) / 86_400_000);
  const time = formatShortTime(iso);
  return diff === 0 ? t.session.todayAt(time) : diff === 1 ? t.session.yesterdayAt(time) : t.health.joinDot(formatLongDate(iso), formatTime(iso));
}

/**
 * "Costas, peito · halteres em par · 1RM estimado: 19,5 kg" (RF-SAU-EXERCICIO-006), or "Abdômen · peso corporal · por
 * lado · última vez: 25 s" of an exercise done by time, which has no 1RM.
 */
function exerciseMeta(ex: SessionExercise, lastSeconds: number | null): string {
  let text = t.health.joinDot(musclesText([...ex.primaryMuscles, ...ex.secondaryMuscles]), equipmentText(ex.equipment));
  if (timerModeOf(ex)) {
    if (isPerSide(ex.exerciseId)) text = t.health.joinDot(text, t.health.perSide);
    return lastSeconds === null ? text : t.health.joinDot(text, t.session.lastTime(setTime(lastSeconds)));
  }
  if (!weighted(ex)) text = t.health.joinDot(text, t.session.oneRmNotApplicable);
  else if (ex.oneRm) text = t.health.joinDot(text, ex.oneRm.fromLastSession ? t.session.lastEstimated1rm(formatKg(roundHalf(ex.oneRm.kg))) : t.exercises.estimated1rm(formatKg(roundHalf(ex.oneRm.kg))));
  return text;
}

/** History of the exercise without leaving the session (RF-SAU-EXERCICIO-005): last session and the 1RM bars. */
function HistorySheet({ household, member, exercise, onClose }: { readonly household: Household; readonly member: Member; readonly exercise: SessionExercise; readonly onClose: () => void }) {
  const uc = useSessionUseCases();
  const [items, setItems] = useState<ReadonlyArray<ExerciseHistoryItem> | null>(null);
  useEffect(() => {
    let alive = true;
    void uc.exerciseHistory(member.memberId, exercise.exerciseId).then((x) => alive && setItems(x), () => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, [uc, member.memberId, exercise.exerciseId]);
  const who = member.memberId === household.viewerMemberId ? t.health.youLower : member.displayName;
  const last = items?.[0];
  const chart = useMemo(() => [...(items ?? [])].reverse().filter((x) => x.estimatedOneRepMaxKg !== null).slice(-6), [items]);
  const values = chart.map((x) => roundHalf(x.estimatedOneRepMaxKg!));
  const min = Math.min(...values);
  const max = Math.max(...values);
  return (
    <Sheet open title={t.health.joinDot(exercise.exerciseName, who)} onClose={onClose} closeLabel={t.common.close}>
      {items === null ? <Spinner label={t.common.loading} /> : null}
      {last ? (
        <p className="mfp-sheet__body">
          {t.session.historyLast(formatLongDate(last.performedAt), setsLine(last.sets, exercise.equipment), last.estimatedOneRepMaxKg === null ? '—' : formatKg(roundHalf(last.estimatedOneRepMaxKg)))}
        </p>
      ) : null}
      {chart.length > 0 ? (
        <div>
          <div className="mfp-sx-chart" role="img" aria-label={t.session.historyChart(chart.length, `${listAnd(values.map(formatLoad))} ${loadUnitLabel()}`)}>
            {values.map((v, i) => (
              <span key={i} style={{ height: `${max === min ? 80 : 55 + ((v - min) / (max - min)) * 31}%` }} />
            ))}
          </div>
          <div className="mfp-sx-chart-x">
            {chart.map((x) => (
              <span key={x.sessionId}>{formatDayMonth(x.performedAt)}</span>
            ))}
          </div>
        </div>
      ) : null}
      <Link className="mfp-button mfp-button--outline mfp-button--block" to={`${routes.workouts.root()}/exercises/${encodeURIComponent(exercise.exerciseId)}/history${member.memberId === household.viewerMemberId ? '' : `?member=${encodeURIComponent(member.memberId)}`}`}>
        {t.session.viewFullHistory}
      </Link>
    </Sheet>
  );
}

/** Note of the exercise in this session (RF-SAU-EXECUCAO-006 C01; up to 500 characters, RN-SAU-EXECUCAO-009). */
function NoteSheet({ exercise, onClose, onSave }: { readonly exercise: SessionExercise; readonly onClose: () => void; readonly onSave: (note: string) => void }) {
  const [note, setNoteText] = useState(exercise.note ?? '');
  return (
    <Sheet
      open
      title={t.health.joinDot(t.health.note, exercise.exerciseName)}
      onClose={onClose}
      closeLabel={t.common.close}
      actions={
        <Button
          block
          onClick={() => {
            onSave(note.trim());
            onClose();
          }}
        >
          {t.common.save}
        </Button>
      }
    >
      <Field label={t.health.note} optionalLabel={t.common.optional} value={note} maxLength={500} onChange={(e) => setNoteText(e.target.value)} />
    </Sheet>
  );
}

/** Rest of the exercise for this session (±15 s, 0 to 10 min, RN-SAU-EXECUCAO-005). */
function RestSheet({ exercise, onClose, onChange }: { readonly exercise: SessionExercise; readonly onClose: () => void; readonly onChange: (seconds: number) => void }) {
  const [seconds, setSeconds] = useState(exercise.restSeconds);
  const set = (v: number) => {
    const next = Math.min(MAX_REST_SECONDS, Math.max(0, v));
    setSeconds(next);
    onChange(next);
  };
  return (
    <Sheet open title={t.session.restChip(formatRest(seconds))} onClose={onClose} closeLabel={t.common.close} actions={<Button block onClick={onClose}>{t.common.done}</Button>}>
      <div className="mfp-sx-rest-edit">
        <Button variant="outline" aria-label={t.session.minusSecondsLabel(15)} onClick={() => set(seconds - 15)}>
          {t.session.minusSeconds(15)}
        </Button>
        <p className="mfp-sx-rest-edit__value">{formatRest(seconds)}</p>
        <Button variant="outline" aria-label={t.session.plusSecondsLabel(15)} onClick={() => set(seconds + 15)}>
          {t.session.plusSeconds(15)}
        </Button>
      </div>
    </Sheet>
  );
}

/** Swap for today (same muscles first) or add an exercise after the current one (RF-SAU-EXECUCAO-005). */
/** "Costas · bíceps · cabo": main muscles, the others, and the equipment (as the sheets of the prototypes list them). */
const choiceMeta = (e: ExerciseChoice['exercise']): string => {
  const main = musclesText(e.primaryMuscles);
  const others = e.secondaryMuscles.filter((m) => !e.primaryMuscles.includes(m));
  const withOthers = others.length ? t.health.joinDot(main, musclesText(others).toLocaleLowerCase()) : main;
  return t.health.joinDot(withOthers, equipmentText(e.equipment));
};

/** Exercises the sheet lists before the person searches (the closest suggestions of a swap). */
const SWAP_SUGGESTIONS = 3;

/**
 * Swap only today (same muscles first, RF-SAU-EXECUCAO-005 C02) or add an exercise after this one (C03), from the
 * session. "Buscar outro exercício" opens the search in the same sheet, so the swap stays in the session.
 */
function ChoiceSheet({ mode, session, exercise, initialText = '', onClose, onPick }: { readonly mode: 'swap' | 'add'; readonly session: ActiveSession; readonly exercise: SessionExercise | null; readonly initialText?: string; readonly onClose: () => void; readonly onPick: (c: ExerciseChoice) => void }) {
  const uc = useSessionUseCases();
  const [text, setText] = useState(initialText);
  const [searching, setSearching] = useState(mode === 'add' || initialText !== '');
  const [choices, setChoices] = useState<ReadonlyArray<ExerciseChoice> | null>(null);
  /** The text whose search answered without any exercise; a failed read says nothing of the names. */
  const [noneFor, setNoneFor] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    void uc.exerciseChoices(session, mode === 'swap' ? (exercise?.exerciseId ?? null) : null, text).then(
      (x) => {
        if (!alive) return;
        setChoices(x);
        setNoneFor(x.length === 0 ? text : null);
      },
      () => {
        if (!alive) return;
        setChoices([]);
        setNoneFor(null);
      },
    );
    return () => {
      alive = false;
    };
  }, [uc, session, mode, exercise?.exerciseId, text]);
  const swap = mode === 'swap' && exercise;
  const title = swap ? t.workouts.swapSheetTitle(exercise.exerciseName) : exercise ? t.session.addAfter : t.workouts.addExercise;
  const shown = swap && !searching ? (choices ?? []).slice(0, SWAP_SUGGESTIONS) : (choices ?? []);
  return (
    <Sheet open title={title} onClose={onClose} closeLabel={t.common.close}>
      {swap ? <p className="mfp-sheet__body">{t.session.swapSheetHelp}</p> : exercise ? <p className="mfp-sheet__body">{t.session.addAfterHelp(exercise.exerciseName)}</p> : null}
      {swap && !searching ? (
        <p className="mfp-text-overline mfp-text-secondary" style={{ margin: 0 }}>
          {t.exercises.sameMuscles(listAnd(exercise.primaryMuscles.map((m) => musclesText([m]).toLocaleLowerCase())))}
        </p>
      ) : (
        <div className="mfp-field mfp-field--leading">
          <label className="mfp-visually-hidden" htmlFor="sx-choice-q">
            {t.exercises.searchLabel}
          </label>
          <div className="mfp-field__control">
            <span className="mfp-field__leading">
              <Icon d={ICON.search} />
            </span>
            <input className="mfp-field__input" id="sx-choice-q" type="search" value={text} placeholder={t.exercises.searchPlaceholder} autoFocus={searching && !initialText} onChange={(e) => setText(e.target.value)} />
          </div>
        </div>
      )}
      {choices === null ? <Spinner label={t.common.loading} /> : null}
      {/* Only the words, without "Criar exercício da família": creating here would take the person out of the workout (RN-SAU-EXECUCAO-006). */}
      {searching && noneFor?.trim() && text.trim() ? (
        <p className="mfp-sheet__body" role="status" style={{ color: 'var(--mfp-text-primary)' }}>
          {t.exercises.emptyTitle}
        </p>
      ) : null}
      {shown.length > 0 ? (
        <ul className="mfp-list mfp-list--divided mfp-rs-sheet-list">
          {shown.map((c) => (
            <li key={c.exercise.exerciseId}>
              <ListItem
                // In the session already: it says so, and there is nothing to tap; a screen reader says it is not available.
                {...(c.inSession ? { role: 'button', 'aria-disabled': true } : { as: 'button' as const, onClick: () => onPick(c) })}
                leading={
                  <span className="mfp-sx-art mfp-sx-art--sm" aria-hidden="true">
                    <Icon d={listArtOf(c.exercise.equipment)} />
                  </span>
                }
                title={c.inSession ? <span className="mfp-text-secondary">{c.exercise.exerciseName}</span> : c.exercise.exerciseName}
                meta={c.inSession ? t.session.alreadyInWorkout : choiceMeta(c.exercise)}
              />
            </li>
          ))}
        </ul>
      ) : null}
      {swap && !searching ? (
        <button type="button" className="mfp-button mfp-button--outline mfp-button--block" onClick={() => setSearching(true)}>
          <Icon d={ICON.search} className="mfp-button__icon" />
          {t.workouts.searchOther}
        </button>
      ) : null}
    </Sheet>
  );
}
