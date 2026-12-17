// ExecucaoTreino: the guided session (RF-SAU-EXECUCAO-001..006, -009, -010; RF-SAU-EXERCICIO-005 history sheet,
// -006 record mark). ResumoTreino lives in SummaryPage.tsx.
//
// Route `/workouts/session` (what the plan and the other screens may link to):
//   ?member=<memberId>   whose session (default: the viewer; a guardian leads a dependent's, RF-SAU-EXECUCAO-010)
//   ?workout=<workoutId> start this workout when the member has no session (RF-SAU-EXECUCAO-001 C01, C02); with a
//                        session of another workout the conflict dialog offers to continue or discard (C04)
//   ?workout=free        start a free workout, empty (C03)
//   ?state=<estado>      prototype state (fake adapters only): serie, permissao, descanso, descansoFim, pesoCorporal,
//                        superset, menu, historico, dependente (with member=m-theo), retomar, livre
// Without a session and without `workout`, it goes back to the plan.

import { Banner, Button, Chip, Dialog, EmptyState, Field, ListItem, ListItemIcon, RestTimer, Screen, SetRow, SetTable, Sheet, Spinner, StepProgress, iconButtonClass, useCountdown, useFooterPanelFits, useKeyboardOpen, useSnackbar, type SetCell } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { useProtoState, useSessionUseCases } from '../../../di/workouts-dependencies.tsx';
import {
  addExerciseAfter,
  addSet,
  currentExercise,
  doneExerciseCount,
  doneSetCount,
  doneSets,
  isDone,
  isFinished,
  nextExercise,
  pendingSet,
  perDumbbell,
  recordSets,
  removeSet,
  roundHalf,
  setNote,
  skipExercise,
  supersetOf,
  swapExercise,
  totalSetCount,
  weighted,
  type ActiveSession,
  type SessionExercise,
  type SessionSet,
} from '../../../domain/session.ts';
import type { ExerciseChoice } from '../../../domain/session-gateway.ts';
import type { ExerciseHistoryItem, Household, Member } from '../../../domain/workouts.ts';
import { ICON, Icon, artOf } from './session-icons.tsx';
import { equipmentText, formatDayMonth, formatElapsed, formatKg, formatLongDate, formatNumber, formatRest, formatShortTime, formatTime, listAnd, musclesText, parseNumber } from './session-format.ts';
import { leadsDependent, useSerial, useSessionData } from './session-state.ts';
import { t } from './texts.ts';
import './session.css';

export { SummaryPage } from './SummaryPage.tsx';

const MAX_REST = 600;
const sessionPath = () => `${routes.workouts.root()}/session`;
export const withMember = (path: string, household: Household, member: Member) => (member.memberId === household.viewerMemberId ? path : `${path}?member=${encodeURIComponent(member.memberId)}`);

export function SessionPage() {
  const { state, setSession, retry } = useSessionData();
  if (state.status === 'loading') return <Loading />;
  if (state.status === 'error') return <LoadError onRetry={retry} />;
  return <SessionStart household={state.data.household} member={state.data.member} session={state.data.session} setSession={setSession} reload={retry} />;
}

export function Loading() {
  return (
    <Screen centered>
      <Spinner label={t.common.loading} />
    </Screen>
  );
}

export function LoadError({ onRetry }: { readonly onRetry: () => void }) {
  return (
    <Screen centered>
      <Banner tone="danger" role="alert" actions={<Button variant="text" onClick={onRetry}>{t.common.continue}</Button>}>
        {t.common.loadError}
      </Banner>
    </Screen>
  );
}

interface ViewProps {
  readonly household: Household;
  readonly member: Member;
  readonly session: ActiveSession | null;
  readonly setSession: (s: ActiveSession | null) => void;
}

/** Starts the asked workout, or offers to continue the session in progress (RF-SAU-EXECUCAO-001). */
function SessionStart({ household, member, session, setSession, reload }: ViewProps & { readonly reload: () => void }) {
  const uc = useSessionUseCases();
  const [params, setParams] = useSearchParams();
  const wanted = params.get('workout');
  const wantedId = wanted === 'free' ? null : wanted;
  const snackbar = useSnackbar();
  const [starting, setStarting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [wantedName, setWantedName] = useState<string | null>(null);
  const plan = withMember(routes.workouts.root(), household, member);
  const dropWanted = () => {
    const next = new URLSearchParams(params);
    next.delete('workout');
    setParams(next, { replace: true });
  };
  const start = async () => {
    setStarting(true);
    setFailed(false);
    try {
      setSession(await uc.startSession(member.memberId, wantedId));
      dropWanted();
    } catch {
      setFailed(true);
    } finally {
      setStarting(false);
    }
  };
  const conflict = !!session && wanted !== null && session.workoutId !== wantedId;
  useEffect(() => {
    if (!session && wanted !== null && !starting) void start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, wanted]);
  useEffect(() => {
    if (session && wanted !== null && session.workoutId === wantedId) dropWanted();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, wanted]);
  useEffect(() => {
    if (conflict && wantedId) void uc.workoutName(wantedId).then(setWantedName);
  }, [conflict, wantedId, uc]);
  // Reads the session again before starting: when only the answer was lost, the service already has it and would refuse
  // a second start (409 session-in-progress) every time.
  if (!session && wanted !== null && failed) return <LoadError onRetry={reload} />;
  if (!session) return wanted === null ? <Navigate to={plan} replace /> : <Loading />;
  const started = formatTime(session.startedAt);
  return (
    <>
      <ActiveSessionView household={household} member={member} session={session} setSession={setSession} />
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
                  snackbar({ text: t.common.loadError, tone: 'error' });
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

type Overlay =
  | { readonly kind: 'menu' | 'history' | 'note' | 'rest' | 'swap' | 'add' | 'permission' }
  | { readonly kind: 'set'; readonly set: number }
  | null;

const initialOverlay = (proto: string | null): Overlay =>
  proto === 'menu'
    ? { kind: 'menu' }
    : proto === 'historico'
      ? { kind: 'history' }
      : proto === 'permissao'
        ? { kind: 'permission' }
        : proto === 'trocarNaHora' || proto === 'trocarBusca'
          ? { kind: 'swap' }
          : proto === 'adicionarNaHora'
            ? { kind: 'add' }
            : null;

/** The searches the prototype's adicionarNaHora and trocarBusca states show typed (fake adapters only). */
const PROTO_ADD_SEARCH = 'encolhimento';
const PROTO_SWAP_SEARCH = 'supino';

/** Values of a set for its log type: the shown numbers become the logged ones (RN-SAU-EXECUCAO-003). */
function valuesOf(ex: SessionExercise, load: string, reps: string): SessionSet {
  const out: { loadKg?: number; reps?: number; durationSeconds?: number } = {};
  const r = parseNumber(reps);
  if (ex.logType === 'duration' || ex.logType === 'distance_duration') {
    if (r !== null && r > 0) out.durationSeconds = Math.round(r);
  } else if (r !== null && r > 0) out.reps = Math.round(r);
  const l = parseNumber(load);
  if (weighted(ex) && l !== null) out.loadKg = Math.round(l * 10) / 10;
  return out;
}

const shownValue = (ex: SessionExercise, set: SessionSet): string => {
  const n = ex.logType === 'duration' || ex.logType === 'distance_duration' ? set.durationSeconds : set.reps;
  return n === undefined ? '' : formatNumber(n);
};

/** "14 kg × 12" (or "12 repetições" without load) of a set target. */
export function setTarget(ex: SessionExercise, set: SessionSet): string {
  const reps = shownValue(ex, set);
  if (weighted(ex) && set.loadKg !== undefined) return t.health.setWeightReps(formatKg(set.loadKg), reps);
  return set.reps === 1 ? t.health.countRepsOne(1) : t.health.countReps(set.reps ?? 0);
}

function ActiveSessionView({ household, member, session, setSession }: ViewProps & { readonly session: ActiveSession }) {
  const uc = useSessionUseCases();
  const proto = useProtoState();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const serial = useSerial();
  const latest = useRef(session);
  latest.current = session;
  // What the service has, and how many changes were made: the screen shows each change at once and the service follows.
  const confirmed = useRef(session);
  const changes = useRef(0);
  const [overlay, setOverlay] = useState<Overlay>(() => initialOverlay(proto));
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<number | null>(null);
  const pendingLog = useRef<{ ex: number; set: number; values: SessionSet } | null>(null);
  const [resumeOpen, setResumeOpen] = useState(session.stale);
  const plan = withMember(routes.workouts.root(), household, member);
  const summary = withMember(`${sessionPath()}/summary`, household, member);
  const device = uc.device;

  const show = (s: ActiveSession) => {
    latest.current = s;
    setSession(s);
  };
  /**
   * Shows the change and then sends it, one after the other (RN-SAU-EXECUCAO-003: the person never waits for the
   * service). Each draft carries the whole session, so a later change that is saved also brings a failed one; when the
   * last change fails, the screen goes back to what the service has, with the message.
   */
  const run = (edit: (s: ActiveSession) => ActiveSession, save: (s: ActiveSession) => Promise<ActiveSession>) => {
    const n = ++changes.current;
    const shown = edit(latest.current);
    show(shown);
    return serial(async () => {
      const saved = await save({ ...shown, revision: confirmed.current.revision });
      confirmed.current = saved;
      if (uc.hasEnded(shown)) return;
      show({ ...latest.current, revision: saved.revision });
    }).catch(() => {
      if (uc.hasEnded(shown)) return;
      if (n === changes.current) show(confirmed.current);
      snackbar({ text: t.common.loadError, tone: 'error' });
    });
  };
  const change = (edit: (s: ActiveSession) => ActiveSession) => run(edit, uc.change);
  /** The summary reads the session from the service: it opens when every change got there. */
  const openSummary = async (path: string) => {
    const n = changes.current;
    await serial(async () => undefined);
    if (n === changes.current && doneSetCount(latest.current) === doneSetCount(confirmed.current)) navigate(path);
  };
  useEffect(() => {
    const controller = new AbortController();
    void uc.workoutSupersets(latest.current, { signal: controller.signal }).then((regroup) => {
      if (regroup && !controller.signal.aborted) void change(regroup);
    });
    return () => controller.abort();
    // Once per session opened: the workout may have changed since the session was copied from it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uc, session.sessionId]);

  const index = currentExercise(session);
  const ex = session.exercises[index];
  const free = session.workoutId === null;
  const total = session.exercises.length;
  const allDone = total > 0 && session.exercises.every(isFinished);
  const current = ex && !ex.skipped ? pendingSet(ex) : -1;

  /* rest (RF-SAU-EXECUCAO-004): counted from the end time, so it survives reloads (RF-SAU-EXECUCAO-009) */
  const rest = session.rest ?? null;
  // The hook ticks the screen; the value is read from the end time on every render (no stale 0 when a rest starts).
  useCountdown(rest ? rest.endsAt : null, uc.now);
  const remaining = rest ? Math.max(0, Math.ceil((rest.endsAt - uc.now()) / 1000)) : 0;
  const resting = !!rest && remaining > 0;
  const typing = useKeyboardOpen();
  const restEnded = !!rest && remaining <= 0;
  const pane = useRef<HTMLElement>(null);
  const restPanel = useRef<HTMLDivElement>(null);
  const restFits = useFooterPanelFits(pane, restPanel, resting || restEnded);
  const pulsed = useRef<number | null>(null);
  const notified = useRef<number | null>(null);
  const restExercise = ex;
  const restSetIndex = current;
  useEffect(() => {
    if (!rest) return;
    if (remaining > 0 && remaining <= 3 && pulsed.current !== remaining) {
      pulsed.current = remaining;
      device.pulse();
    }
    if (remaining <= 0 && notified.current !== rest.endsAt && restExercise && restSetIndex >= 0) {
      notified.current = rest.endsAt;
      device.notify(t.session.restDoneNotification(restSetIndex + 1, restExercise.exerciseName));
    }
  }, [remaining, rest, device, restExercise, restSetIndex]);

  const key = (e: number, s: number, field: 'load' | 'reps') => `${e}:${s}:${field}`;
  const draftOf = (e: number, s: number, field: 'load' | 'reps', fallback: string) => drafts[key(e, s, field)] ?? fallback;

  const doLog = (e: number, s: number, values: SessionSet) => {
    pulsed.current = null;
    void run((x) => uc.logged(x, e, s, values), (x) => uc.saveSet(x, e, s));
  };
  const submit = (e: number, s: number) => {
    const exercise = latest.current.exercises[e]!;
    const set = exercise.sets[s]!;
    const values = valuesOf(exercise, draftOf(e, s, 'load', set.loadKg === undefined ? '' : formatNumber(set.loadKg)), draftOf(e, s, 'reps', shownValue(exercise, set)));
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
    const p = pendingLog.current ?? (ex && current >= 0 ? { ex: index, set: current, values: valuesOf(ex, formatNumber(ex.sets[current]!.loadKg ?? 0), shownValue(ex, ex.sets[current]!)) } : null);
    pendingLog.current = null;
    if (p) doLog(p.ex, p.set, p.values);
  };
  const correct = (e: number, s: number) => {
    const exercise = latest.current.exercises[e]!;
    const set = exercise.sets[s]!;
    const values = valuesOf(exercise, draftOf(e, s, 'load', set.loadKg === undefined ? '' : formatNumber(set.loadKg)), draftOf(e, s, 'reps', shownValue(exercise, set)));
    setEditing(null);
    void run((x) => uc.corrected(x, e, s, values), (x) => uc.saveSet(x, e, s));
  };
  const remove = (s: number) => {
    const before = latest.current;
    setOverlay(null);
    void change((x) => removeSet(x, index, s));
    snackbar({ text: t.session.setRemoved(s + 1), action: { label: t.common.undo, onAction: () => void change(() => before) } });
  };
  const adjustRest = (delta: number) =>
    change((x) => {
      if (!x.rest) return x;
      const now = uc.now();
      const left = Math.min(MAX_REST, Math.max(0, Math.ceil((x.rest.endsAt - now) / 1000) + delta));
      return { ...x, rest: { endsAt: now + left * 1000, totalSeconds: Math.max(x.rest.totalSeconds + delta, left) } };
    });
  const skipRest = () => change((x) => ({ ...x, rest: null }));
  const goTo = (i: number) => {
    setEditing(null);
    void change((x) => ({ ...x, current: i }));
  };

  /* header */
  const leads = leadsDependent(household, member);
  const workoutName = session.workoutName ?? t.workouts.freeWorkout;
  const title = leads ? t.health.joinDot(workoutName, member.displayName) : workoutName;
  const elapsed = t.session.elapsed(formatElapsed(uc.now() - Date.parse(session.startedAt)));
  const steps = session.exercises.map((e, i) => ({
    label: e.skipped
      ? t.session.stepItem(i + 1, total, t.session.skipped(e.exerciseName))
      : i === index
        ? t.session.stepItemCurrent(i + 1, total, e.exerciseName)
        : isFinished(e)
          ? t.session.stepItemDone(i + 1, total, e.exerciseName)
          : t.session.stepItem(i + 1, total, e.exerciseName),
    status: e.skipped ? ('skipped' as const) : i === index ? ('current' as const) : isFinished(e) ? ('done' as const) : ('pending' as const),
  }));
  const skippedBefore = session.exercises.slice(0, index).filter((e) => e.skipped).at(-1);
  const caption = !ex
    ? t.health.joinDot(t.workouts.freeWorkout, t.session.noExercisesYet)
    : skippedBefore
      ? t.health.joinDot(t.session.step(index + 1, total), t.session.skipped(skippedBefore.exerciseName))
      : t.session.step(index + 1, total);

  /* main action: with the keyboard open the rest shrinks to one line (with its own "Pular") and the set can be logged */
  let main: { label: string; secondary?: boolean; onClick: () => void };
  if (!ex) main = { label: t.workouts.addExercise, onClick: () => setOverlay({ kind: 'add' }) };
  else if (resting && !typing) main = { label: t.session.skipRest, secondary: true, onClick: () => void skipRest() };
  else if (allDone) main = { label: t.session.finish, onClick: () => void openSummary(summary) };
  else if (current >= 0) main = { label: t.session.logSet, onClick: () => submit(index, current) };
  else main = { label: t.session.logSet, onClick: () => goTo(nextExercise(session, index)) };

  /* rest panel: what comes next */
  const nextUp = (() => {
    if (!ex) return null;
    const i = current >= 0 ? index : nextExercise(session, index);
    const e = session.exercises[i];
    const s = e ? pendingSet(e) : -1;
    if (!e || s < 0) return null;
    return { n: s + 1, target: setTarget(e, e.sets[s]!) };
  })();

  const group = ex ? supersetOf(session, index) : [];
  const groupRestSeconds = group.reduce((n, i) => n + (session.exercises[i]?.restSeconds ?? 0), 0);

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
          {elapsed}
        </p>
        <button type="button" className={iconButtonClass()} aria-label={t.session.exerciseActions} disabled={!ex} onClick={() => setOverlay({ kind: 'menu' })}>
          <Icon d={ICON.more} />
        </button>
      </div>
      <StepProgress className="mfp-sx-progress" label={t.session.exercises} steps={steps} caption={caption} onSelect={goTo} />
      <div className="mfp-screen__body mfp-sx-body">
        <div className="mfp-sx-wrap">
          <div>
            {ex && group.length > 1 ? (
              <div className="mfp-sx-ss">
                {t.session.supersetBanner(group.indexOf(index) + 1, group.length, ex.exerciseName, session.exercises[group[group.length - 1]!]!.exerciseName, formatRest(groupRestSeconds))}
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
                      {ex.exerciseName}
                    </h1>
                    <p className="mfp-sx-meta">{exerciseMeta(ex)}</p>
                  </div>
                </div>
                <div className="mfp-sx-chips">
                  <Chip mode="action" icon={<Icon d={ICON.clock} />} onClick={() => setOverlay({ kind: 'rest' })}>
                    {t.session.restChip(formatRest(ex.restSeconds))}
                  </Chip>
                  <Chip mode="action" icon={<Icon d={ICON.chart} />} onClick={() => setOverlay({ kind: 'history' })}>
                    {t.session.history}
                  </Chip>
                  <Chip mode="action" icon={<Icon d={ICON.note} />} onClick={() => setOverlay({ kind: 'note' })}>
                    {t.health.note}
                  </Chip>
                </div>
                {ex.lastNote && !leads ? (
                  <p className="mfp-sx-note">
                    <strong>{t.session.lastNote(ex.lastNote).slice(0, -ex.lastNote.length).trimEnd()}</strong> {ex.lastNote}
                  </p>
                ) : null}
                {ex.note ? <p className="mfp-sx-note">{t.health.noteRef(ex.note)}</p> : null}
                <SetTable
                  label={t.session.setsOf(ex.exerciseName)}
                  headers={{ index: t.health.colSet, values: weighted(ex) ? [t.health.unitKg, t.health.colReps] : [t.health.colReps], done: t.session.colDone }}
                  addLabel={t.health.addSet}
                  onAdd={() => void change((x) => addSet(x, index))}
                >
                  {ex.sets.map((set, s) => {
                    const records = recordSets(ex);
                    const done = isDone(set);
                    const isCurrent = (editing === null && s === current) || editing === s;
                    const cells: SetCell[] = [];
                    if (weighted(ex))
                      cells.push({
                        value: isCurrent ? draftOf(index, s, 'load', set.loadKg === undefined ? '' : formatNumber(set.loadKg)) : set.loadKg === undefined ? '' : formatNumber(set.loadKg),
                        inputLabel: t.health.weightOfSet(s + 1),
                        inputMode: 'decimal',
                        onChange: (v) => setDrafts((d) => ({ ...d, [key(index, s, 'load')]: v })),
                        ...(isCurrent && perDumbbell(ex) ? { hint: t.health.perDumbbell } : {}),
                      });
                    cells.push({
                      value: isCurrent ? draftOf(index, s, 'reps', shownValue(ex, set)) : shownValue(ex, set),
                      inputLabel: t.health.repsOfSet(s + 1),
                      inputMode: 'numeric',
                      onChange: (v) => setDrafts((d) => ({ ...d, [key(index, s, 'reps')]: v })),
                      ...(done && records.has(s) && !isCurrent ? { record: t.health.recordBadge } : {}),
                    });
                    if (isCurrent)
                      return (
                        <SetRow key={s} index={s + 1} status="current" cells={cells} checkLabel={editing === s ? t.common.save : t.session.logSetN(s + 1)} onSubmit={() => (editing === s ? correct(index, s) : submit(index, s))} />
                      );
                    return (
                      <SetRow
                        key={s}
                        index={s + 1}
                        status={done ? 'done' : 'pending'}
                        cells={cells}
                        checkLabel={done ? t.session.editSetN(s + 1) : t.health.setN(s + 1)}
                        onSelect={done ? () => setEditing(s) : () => setOverlay({ kind: 'set', set: s })}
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
                  <span>{e.skipped ? t.session.sideSkipped : t.session.setsDone(doneSets(e), e.sets.length)}</span>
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
          {resting && rest && restFits ? (
            <RestTimer
              label={t.session.rest}
              remainingSeconds={remaining}
              totalSeconds={rest.totalSeconds}
              ariaLabel={t.session.restTimer(remaining)}
              minusLabel={t.session.minusSecondsLabel(15)}
              plusLabel={t.session.plusSecondsLabel(15)}
              minusText={t.session.minusSeconds(15)}
              plusText={t.session.plusSeconds(15)}
              onAdjust={(d) => void adjustRest(d)}
              compact={typing}
              skipText={t.session.skipRestShort}
              skipLabel={t.session.skipRest}
              onSkip={() => void skipRest()}
              next={nextUp ? t.session.restNext(nextUp.n, nextUp.target) : undefined}
            />
          ) : restEnded ? (
            <RestTimer label={t.session.restDone} remainingSeconds={0} totalSeconds={0} done compact={typing} next={nextUp ? t.health.joinDot(t.health.setN(nextUp.n), nextUp.target) : undefined} />
          ) : null}
        </div>
        <div className="mfp-sx-dock">
          <button type="button" className={iconButtonClass('outline', 'lg')} aria-label={t.exercises.swapTitle} disabled={!ex} onClick={() => setOverlay({ kind: 'swap' })}>
            <Icon d={ICON.swap} />
          </button>
          <Button size="lg" variant={main.secondary ? 'secondary' : 'primary'} onClick={main.onClick}>
            {main.label}
          </Button>
        </div>
      </div>

      {ex ? (
        <Sheet open={overlay?.kind === 'menu'} title={ex.exerciseName} onClose={() => setOverlay(null)} closeLabel={t.common.close}>
          <ul className="mfp-list">
            <li>
              <ListItem as="button" leading={<ListItemIcon><Icon d={ICON.swap} /></ListItemIcon>} title={t.session.swapToday} meta={t.session.swapTodayHelp} onClick={() => setOverlay({ kind: 'swap' })} />
            </li>
            <li>
              <ListItem as="button" leading={<ListItemIcon><Icon d={ICON.plus} /></ListItemIcon>} title={t.session.addAfter} onClick={() => setOverlay({ kind: 'add' })} />
            </li>
            <li>
              <ListItem
                as="button"
                leading={<ListItemIcon><Icon d={ICON.skip} /></ListItemIcon>}
                title={t.session.skipExercise}
                onClick={() => {
                  setOverlay(null);
                  void change((x) => {
                    const skipped = skipExercise(x, index);
                    return { ...skipped, current: nextExercise(skipped, index), rest: null };
                  });
                }}
              />
            </li>
            <li>
              <ListItem as="button" leading={<ListItemIcon><Icon d={ICON.chart} /></ListItemIcon>} title={t.session.viewHistory} onClick={() => setOverlay({ kind: 'history' })} />
            </li>
            <li>
              <ListItem as="button" leading={<ListItemIcon><Icon d={ICON.check} /></ListItemIcon>} title={t.session.finishNow} meta={t.session.finishNowHelp} onClick={() => void openSummary(`${summary}${summary.includes('?') ? '&' : '?'}finish=1`)} />
            </li>
          </ul>
        </Sheet>
      ) : null}
      {ex && overlay?.kind === 'history' ? <HistorySheet member={member} household={household} exercise={ex} onClose={() => setOverlay(null)} /> : null}
      {ex && overlay?.kind === 'note' ? <NoteSheet exercise={ex} onClose={() => setOverlay(null)} onSave={(note) => void change((x) => setNote(x, index, note))} /> : null}
      {ex && overlay?.kind === 'rest' ? (
        <RestSheet
          exercise={ex}
          onClose={() => setOverlay(null)}
          onChange={(seconds) => void change((x) => ({ ...x, exercises: x.exercises.map((e, i) => (i === index ? { ...e, restSeconds: seconds } : e)) }))}
        />
      ) : null}
      {overlay?.kind === 'swap' || overlay?.kind === 'add' ? (
        <ChoiceSheet
          mode={overlay.kind}
          memberId={member.memberId}
          exercise={ex ?? null}
          {...(proto === 'adicionarNaHora' && overlay.kind === 'add' ? { initialText: PROTO_ADD_SEARCH } : proto === 'trocarBusca' && overlay.kind === 'swap' ? { initialText: PROTO_SWAP_SEARCH } : {})}
          onClose={() => setOverlay(null)}
          onPick={(choice) => {
            setOverlay(null);
            if (overlay.kind === 'swap') void change((x) => swapExercise(x, index, choice.exercise));
            else
              void change((x) => {
                const added = addExerciseAfter(x, index, { ...choice.exercise, restSeconds: 90 }, choice.last ?? {});
                return { ...added, current: x.exercises.length === 0 ? 0 : index + 1 };
              });
          }}
        />
      ) : null}
      {overlay?.kind === 'set' ? (
        <Sheet open title={t.health.setN(overlay.set + 1)} onClose={() => setOverlay(null)} closeLabel={t.common.close}>
          <ul className="mfp-list">
            <li>
              <ListItem as="button" leading={<ListItemIcon tone="danger"><Icon d={ICON.trash} /></ListItemIcon>} title={t.workouts.removeSet(overlay.set + 1)} onClick={() => remove(overlay.set)} />
            </li>
          </ul>
        </Sheet>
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
        onClose={() => setResumeOpen(false)}
        actions={
          <>
            <Button
              variant="text"
              onClick={async () => {
                try {
                  await uc.discard(session);
                  navigate(plan);
                } catch {
                  snackbar({ text: t.common.loadError, tone: 'error' });
                }
              }}
            >
              {t.common.discard}
            </Button>
            <Button onClick={() => navigate(summary)}>{t.session.finishWithLogged}</Button>
          </>
        }
      />
    </section>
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

/** "Costas, peito · halteres em par · 1RM estimado: 19,5 kg" (RF-SAU-EXERCICIO-006). */
function exerciseMeta(ex: SessionExercise): string {
  let text = t.health.joinDot(musclesText([...ex.primaryMuscles, ...ex.secondaryMuscles]), equipmentText(ex.equipment));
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
  const lastSets = last ? listAnd(last.sets.map((s) => formatNumber(s.reps ?? 0))) : '';
  const loads = last ? [...new Set(last.sets.map((s) => s.loadKg ?? 0))] : [];
  const setsText = last ? (weighted(exercise) && loads.length === 1 ? t.health.setWeightReps(formatKg(loads[0]!), lastSets) : lastSets) : '';
  return (
    <Sheet open title={t.health.joinDot(exercise.exerciseName, who)} onClose={onClose} closeLabel={t.common.close}>
      {items === null ? <Spinner label={t.common.loading} /> : null}
      {last ? (
        <p className="mfp-sheet__body">
          {t.session.historyLast(formatLongDate(last.performedAt), perDumbbell(exercise) ? t.health.perDumbbellValue(setsText) : setsText, last.estimatedOneRepMaxKg === null ? '—' : formatKg(roundHalf(last.estimatedOneRepMaxKg)))}
        </p>
      ) : null}
      {chart.length > 0 ? (
        <div>
          <div className="mfp-sx-chart" role="img" aria-label={t.session.historyChart(chart.length, `${listAnd(values.map(formatNumber))} ${t.health.unitKg}`)}>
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
    const next = Math.min(MAX_REST, Math.max(0, v));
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
function ChoiceSheet({ mode, memberId, exercise, initialText = '', onClose, onPick }: { readonly mode: 'swap' | 'add'; readonly memberId: string; readonly exercise: SessionExercise | null; readonly initialText?: string; readonly onClose: () => void; readonly onPick: (c: ExerciseChoice) => void }) {
  const uc = useSessionUseCases();
  const [text, setText] = useState(initialText);
  const [searching, setSearching] = useState(mode === 'add' || initialText !== '');
  const [choices, setChoices] = useState<ReadonlyArray<ExerciseChoice> | null>(null);
  useEffect(() => {
    let alive = true;
    void uc.exerciseChoices(memberId, mode === 'swap' ? (exercise?.exerciseId ?? null) : null, text).then((x) => alive && setChoices(x), () => alive && setChoices([]));
    return () => {
      alive = false;
    };
  }, [uc, memberId, mode, exercise?.exerciseId, text]);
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
      <ul className="mfp-list mfp-list--divided">
        {shown.map((c) => (
          <li key={c.exercise.exerciseId}>
            <ListItem
              as="button"
              leading={
                <span className="mfp-sx-art mfp-sx-art--sm" aria-hidden="true">
                  <Icon d={artOf(c.exercise.equipment, c.exercise.logType)} />
                </span>
              }
              title={c.exercise.exerciseName}
              meta={choiceMeta(c.exercise)}
              onClick={() => onPick(c)}
            />
          </li>
        ))}
      </ul>
      {swap && !searching ? (
        <button type="button" className="mfp-button mfp-button--outline mfp-button--block" onClick={() => setSearching(true)}>
          <Icon d={ICON.search} className="mfp-button__icon" />
          {t.workouts.searchOther}
        </button>
      ) : null}
    </Sheet>
  );
}
