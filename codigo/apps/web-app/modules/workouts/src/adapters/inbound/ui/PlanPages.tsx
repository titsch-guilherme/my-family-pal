// Tela TreinosPlano (RF-SAU-TREINO-001, -002, -005, -006, -008, -010..-016): the member's plan (by structure or by
// weekday) with the next workout, the day's exercises with their targets and supersets, the exercise actions (sets,
// swap, superset, move, remove), copies to another member, the session in progress and the empty state; and the
// workout form (RF-SAU-TREINO-003, -004) at /workouts/new and /workouts/:workoutId/edit.
// Logging a workout as done without the guided session (RF-SAU-TREINO-007) opens LogDoneSheet.
// Taking a workout out of the plan (RF-SAU-TREINO-017), archiving the plan and the state without a plan
// (RF-SAU-TREINO-018) are here; the plans screen is PlansPage.

import { ActionDock, Avatar, Badge, Dialog, EmptyState, Field, ListItemContent, ListItemIcon, Screen, SegmentedControl, Sheet, iconButtonClass, listItemClass, useSnackbar } from '@mfp/ui';
import { routes, uiLocale } from '@mfp/web-navigation';
import { retryLateMember } from '@mfp/web-networking';
import { useQuery } from '@tanstack/react-query';
import { onFamilyForgotten } from '@mfp/web-runtime/device-storage';
import { useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import type { PlanOverview } from '../../../application/library-use-cases.ts';
import { useLibraryUseCases, useProtoState, useProtoTyped, useSessionUseCases } from '../../../di/workouts-dependencies.tsx';
import { cycleAfterLog, type QuickLog } from '../../../domain/quick-log.ts';
import { blocksOf, cycleCount, editedMinutes, estimateMinutes, makeSuperset, moveCyclePosition, moveExercise, moveExerciseBeside, newWorkoutExercise, nextInWeek, removeExercise, supersetRestSeconds, swapExercise, undoSuperset, weekOf, WEEKDAYS, workoutInput, workoutMuscles } from '../../../domain/plan.ts';
import { MAX_CYCLE_DAYS, firstPlan, placementOf, placementParam } from '../../../domain/new-workout.ts';
import { doneExerciseCount, type SessionProgress } from '../../../domain/session.ts';
import { TEAM_AUTHOR, type ExerciseSummary, type Household, type Member, type Plan, type PlanDay, type Weekday, type Workout, type WorkoutExercise } from '../../../domain/workouts.ts';
import { BodyMapIcon, ClockIcon, ExerciseArt, HandleIcon, LinkIcon, LoadScreen, LoadState, MembersHeader, MoreIcon, PlanIcon, PlusIcon, SearchIcon, TrashIcon, EditIcon, CopyIcon, ArchiveIcon, DoneIcon, keys, memberParam, nameOf, toneOf, useCommand, useHousehold, useMember, withParams, WorkoutsTopBar, problemCode } from './library-common.tsx';
import { clock, dot, duration, lastDone, list, target, weekdayName, workoutGroups } from './library-format.ts';
import { CopyDialog, ExerciseActionsSheet, MusclesSheet, SetsSheet, SupersetSheet, SwapSheet } from './plan-sheets.tsx';
import { useLoadUnit } from './load-unit.ts';
import { LogDoneSheet } from './LogDoneSheet.tsx';
import { NewWorkoutSheet } from './NewWorkoutSheet.tsx';
import { FreeWorkouts, cycleSummaryText } from './PlansPage.tsx';
import { t } from './texts.ts';

const ROOT = routes.workouts.root();
const DAY_STATES = ['dia', 'arrastar', 'acoes', 'series', 'trocar', 'removido', 'sessaoAberta', 'acoesTreino', 'registrarFeito', 'tirarDoPlano'];
/** The day the prototype's day states show: Dia 3, Pernas 1 (TreinosPlano r09). */
const PROTO_DAY = 3;
/** Prototype state `arrastar`: "Mesa flexora", the fourth exercise of the day, dragged above "Leg press 45°". */
const PROTO_DRAG: Drag = { from: 3, beside: 1, side: 'before' };

/** The time prototype state `registrarFeito` shows. */
const PROTO_LOG_TIME = '08:14';

type Overlay =
  | { readonly kind: 'actions' | 'sets' | 'swap' | 'superset'; readonly index: number }
  /** `newPlan`: name of a plan being created, saved only with its first workout (RN-SAU-TREINO-010 and -017). */
  | { readonly kind: 'weekly'; readonly newPlan?: string }
  | { readonly kind: 'newWorkout'; readonly newPlan?: { readonly name: string; readonly model: 'cycle' | 'weekly' } }
  | { readonly kind: 'copy'; readonly scope: 'plan' | 'workout'; readonly id: string; readonly name: string }
  | { readonly kind: 'planActions' | 'workoutActions' | 'conflict' | 'muscles' | 'createPlan' | 'addToPlan' | 'deleteWorkout' | 'copyFrom' | 'removeFromPlan' | 'needsWorkout' | 'archive' | 'logDone' }
  | null;

const countText = (n: number, one: (n: number) => string, many: (n: number) => string) => (n === 1 ? one(n) : many(n));
const exercisesText = (n: number) => countText(n, t.workouts.countExercisesOne, t.workouts.countExercises);
/** The place chosen in the plan is no longer there (RN-SAU-TREINO-017). */
const PLACE_REFUSED: ReadonlySet<string> = new Set(['plan-placement-invalid', 'plan-cycle-full']);
const timeOf = (iso: string) => new Intl.DateTimeFormat(uiLocale(), { hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

/** "Puxar 1 · 3 de 7 exercícios · começou às 7:42". */
export const ongoingText = (s: SessionProgress): string => t.workouts.ongoingMeta(s.workoutName ?? t.workouts.freeWorkout, doneExerciseCount(s), s.exercises.length, timeOf(s.startedAt));

/** The most common rest of a workout ("descanso padrão 1:30"). */
const usualRest = (w: Workout): number => {
  const counts = new Map<number, number>();
  for (const e of w.exercises) counts.set(e.restSeconds, (counts.get(e.restSeconds) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 90;
};

function planMeta(plan: Plan, view: PlanOverview, household: Household, member: Member, weeklyNext: ReturnType<typeof nextInWeek>): string {
  const builtBy = plan.createdBy === TEAM_AUTHOR ? TEAM_AUTHOR : plan.createdBy === member.memberId ? undefined : household.members.find((m) => m.memberId === plan.createdBy)?.displayName;
  if (plan.model === 'cycle') {
    const c = cycleCount(plan.cycle ?? []);
    const workouts = countText(c.workouts, t.workouts.countWorkoutsOne, t.workouts.countWorkouts);
    const rests = countText(c.rests, t.workouts.countRestsOne, t.workouts.countRests);
    const next = view.view.next;
    const nextRef = next && next.position != null ? t.workouts.nextRef(t.workouts.dayWithName(next.position + 1, next.workoutName)) : null;
    if (builtBy) return dot(t.workouts.workoutPlanByStructure, t.workouts.workoutsAndRests(workouts, rests), t.workouts.builtBy(builtBy), nextRef);
    return dot(t.workouts.workoutPlanByStructure, cycleSummaryText(c.days, workouts, rests), nextRef);
  }
  const n = (plan.days ?? []).filter((d) => d.workoutId).length;
  return dot(t.workouts.planByWeekday, countText(n, t.workouts.countWorkoutsOne, t.workouts.countWorkouts), builtBy ? t.workouts.builtBy(builtBy) : null, weeklyNext ? t.workouts.nextRef(weeklyWhen(weeklyNext)) : null);
}

/** "amanhã 18:00", "hoje 7:00", "quarta 18:00" (RF-SAU-TREINO-006). */
export function weeklyWhen(n: NonNullable<ReturnType<typeof nextInWeek>>): string {
  const time = n.day.time ?? '';
  return (n.inDays === 0 ? t.workouts.todayAt(time) : n.inDays === 1 ? t.workouts.tomorrowAt(time) : t.workouts.weekdayAt(weekdayName(n.day.weekday), time)).trim();
}

/**
 * For how long the day view shows what it saved over a read that does not bring it yet (DEC-372: the same 30 s window
 * of the app do iOS). The read that confirms it ends the window at once.
 */
const DRAFT_HOLD_MS = 30_000;
type Cycle = NonNullable<Plan['cycle']>;
const sameCycle = (a: Cycle, b: Cycle): boolean => a.length === b.length && a.every((day, i) => day.workoutId === b[i]?.workoutId);
const sameExercises = (a: ReadonlyArray<WorkoutExercise>, b: ReadonlyArray<WorkoutExercise>): boolean => {
  const key = (list: ReadonlyArray<WorkoutExercise>) => JSON.stringify(list.map((e) => [e.exerciseId, e.sets.map((x) => [x.reps ?? null, x.durationSeconds ?? null, x.loadKg ?? null]), e.restSeconds, e.supersetGroup ?? null]));
  return key(a) === key(b);
};

export function PlanPage() {
  // Loads in the unit of whoever uses the app; re-renders when it changes (RN-SAU-EXECUCAO-016).
  useLoadUnit();
  const uc = useLibraryUseCases();
  // Back at the root of Treinos, the workout that was being created is over (saved or given up).
  useEffect(() => {
    forgetNewWorkoutDraft();
  }, []);
  const sessions = useSessionUseCases();
  const proto = useProtoState();
  const household = useHousehold();
  const hh = household.data;
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const onScreen = useOnScreen();
  const protoMember = proto === 'dependente' && hh ? hh.members.find((m) => m.kind === 'dependent') : undefined;
  const [asked, familyRead] = useMember(household, 'viewer');
  const member = (params.get('member') ? undefined : protoMember) ?? asked;
  const memberId = member?.memberId ?? '';
  const overview = useQuery({ retry: retryLateMember, queryKey: keys.plan(memberId), queryFn: ({ signal }) => uc.planOverview(memberId, { signal }), enabled: !!member });
  // The exercises to choose from come after the plan is on screen.
  const planShown = overview.isSuccess;
  useEffect(() => {
    if (planShown) uc.warmLibrary(memberId);
  }, [uc, memberId, planShown]);
  const askSession = !proto || proto === 'emAndamento' || proto === 'sessaoAberta';
  const ongoing = useQuery({ retry: retryLateMember, queryKey: keys.session(memberId), queryFn: ({ signal }) => sessions.getSessionProgress(memberId, { signal }), enabled: !!member && askSession });
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [draft, setDraft] = useState<{ readonly workoutId: string; readonly exercises: WorkoutExercise[]; readonly since: string } | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const save = useCommand(uc.saveExercises);
  const sending = useRef<Promise<unknown>>(Promise.resolve());
  /** The order the last changes of the cycle left, until a read shows it; `sent` once the service answered the last one. */
  const [cycleDraft, setCycleDraft] = useState<{ readonly planId: string; readonly cycle: Cycle; readonly sent: boolean } | null>(null);
  /** A day is being taken out: the order of the others waits for it, because the days change places. */
  const [takingOut, setTakingOut] = useState(false);
  /** Changes of the cycle that were not saved, to tell a later command that the days are not where the screen showed. */
  const refused = useRef(0);
  /** The last change asked for in the exercises of a workout, to tell once when a run of changes is not saved. */
  const lastChange = useRef<{ readonly workoutId: string; readonly exercises: WorkoutExercise[] } | null>(null);
  const setPlan = useCommand(uc.setPlan);
  const copy = useCommand(uc.copy);
  const remove = useCommand(uc.deleteWorkout);
  const takeOut = useCommand(uc.removeFromPlan);
  const archive = useCommand(uc.archivePlan);
  const logDone = useCommand(uc.logDone);
  const seeded = useRef(false);
  // Who left the family with a sheet open gave place to the viewer: what the sheet saves would go to the wrong person (DIV-2144).
  useEffect(() => setOverlay(null), [memberId]);

  const data = overview.data;
  const readPlan = data?.view.active ?? null;
  const drafted = cycleDraft && readPlan?.cycle && readPlan.planId === cycleDraft.planId ? cycleDraft : null;
  const plan = readPlan && drafted ? { ...readPlan, cycle: drafted.cycle } : readPlan;
  const today = uc.today();
  const nowDate = new Date(uc.now());
  const weeklyNext = plan?.model === 'weekly' && plan.days ? nextInWeek(plan.days, today, nowDate.getHours() * 60 + nowDate.getMinutes()) : null;
  // The service says which day is the next one: while the new order is on its way, none is marked.
  const nextPosition = drafted ? null : (data?.view.next?.position ?? null);
  const dayParam = params.get('day');
  const workoutParam = params.get('workout');
  const dayLike = !!dayParam || !!workoutParam || DAY_STATES.includes(proto ?? '');
  // Prototype states select Dia 3 (Pernas 1) as the day shown beside or after the overview.
  const protoDay = !dayParam && !workoutParam && !!proto && plan?.model === 'cycle' && member?.memberId === hh?.viewerMemberId ? PROTO_DAY : null;
  const position = dayParam ? Number(dayParam) - 1 : protoDay !== null ? protoDay - 1 : !workoutParam && plan?.model === 'cycle' ? nextPosition : null;
  const selectedId = workoutParam ?? (position !== null && plan?.cycle ? (plan.cycle[position]?.workoutId ?? null) : (weeklyNext?.day.workoutId ?? data?.view.next?.workoutId ?? null));
  const workout = selectedId ? (data?.workouts.get(selectedId) ?? null) : null;
  const exercises = draft && workout && draft.workoutId === workout.workoutId ? draft.exercises : (workout?.exercises ?? []);
  const dayLabel = position !== null ? t.workouts.dayN(position + 1) : (workout?.name ?? '');
  // In a weekly plan the day tab names the weekday of the workout on screen (the next one, when it repeats).
  const weekday = selectedId && plan?.model === 'weekly' ? (weeklyNext?.day.workoutId === selectedId ? weeklyNext.day.weekday : plan.days?.find((d) => d.workoutId === selectedId)?.weekday) : undefined;
  const session = ongoing.data ?? null;

  // The draft is what the last command of this screen saved. It stays until the read shows the same: the read model is
  // eventual, and a read that is still behind would otherwise bring the old exercises back and the next change would
  // be built on them, undoing the previous one (E2E journey 05 against dev, 2026-12-14). After a while it goes anyway,
  // so that a change made elsewhere shows.
  // The read that shows the same only counts when it is newer than the one this screen had when the changes began
  // (`since`, the service's stamp of the workout): a change undone right away saves what the old read already showed,
  // and that old read would pass for the confirmation while the change in between was still on its way to the read
  // (superset made and undone, E2E journey 05 against dev, 2026-12-14).
  useEffect(() => {
    if (!draft) return;
    if (!workout || draft.workoutId !== workout.workoutId) setDraft(null);
    else if (workout.updatedAt !== draft.since && sameExercises(workout.exercises, draft.exercises)) setDraft(null);
  }, [workout, draft]);
  useEffect(() => {
    if (!draft) return undefined;
    const timer = setTimeout(() => setDraft(null), DRAFT_HOLD_MS);
    return () => clearTimeout(timer);
  }, [draft]);

  /** The confirmation closed with the tap: what the service refused, or did not answer, is said here (DIV-2180). */
  const notSaved = () => snackbar({ text: t.workouts.saveFailed, tone: 'error' });

  /** Saves the exercises of the workout on screen; tells whether they were saved. */
  const commit = async (next: WorkoutExercise[]): Promise<boolean> => {
    if (!workout) return false;
    const target = workout;
    const change = { workoutId: target.workoutId, exercises: next };
    lastChange.current = change;
    setDraft((shown) => ({ workoutId: target.workoutId, exercises: next, since: shown && shown.workoutId === target.workoutId ? shown.since : target.updatedAt }));
    // One command at a time: two changes in a row to the same workout reached the service together and one of them
    // failed (E2E journey 05 against dev, 2026-12-14). A change that was not saved does not stay on screen.
    const sent = sending.current.then(() => save.mutateAsync([target, next]));
    sending.current = sent.catch(() => undefined);
    try {
      await sent;
      return true;
    } catch {
      setDraft((shown) => (shown && shown.exercises === next ? null : shown));
      // Each change carries the whole workout: a later one still on its way may save this one too, and it speaks for both.
      if (lastChange.current === change || lastChange.current?.workoutId !== change.workoutId) notSaved();
      return false;
    }
  };
  // The order stays as the person left it while it is on its way, and until a read shows the same (DIV-2083).
  useEffect(() => {
    if (!cycleDraft?.sent) return undefined;
    if (!readPlan || readPlan.planId !== cycleDraft.planId || !readPlan.cycle || sameCycle(readPlan.cycle, cycleDraft.cycle)) {
      setCycleDraft(null);
      return undefined;
    }
    const timer = setTimeout(() => setCycleDraft(null), DRAFT_HOLD_MS);
    return () => clearTimeout(timer);
  }, [readPlan, cycleDraft]);
  /** One command of the plan at a time, in the order the person made them. */
  const inOrder = <T,>(command: () => Promise<T>): Promise<T> => {
    const sent = sending.current.then(command);
    sending.current = sent.catch(() => undefined);
    return sent;
  };

  const removeAt = async (index: number, keepShown = false) => {
    if (!workout) return;
    const before = exercises;
    const gone = exercises[index];
    setOverlay(null);
    const saved = await commit(removeExercise(exercises, index));
    if (saved && gone) snackbar({ text: t.workouts.removed(gone.exerciseName, dayLabel), action: { label: t.common.undo, onAction: () => void commit([...before]) }, ...(keepShown ? { duration: 0 } : {}) });
  };

  // Opens what a prototype state shows (fake adapters only), once the data is there.
  useEffect(() => {
    if (seeded.current || !proto || !data || !member) return;
    seeded.current = true;
    if (proto === 'acoes') setOverlay({ kind: 'actions', index: 1 });
    if (proto === 'acoesTreino') setOverlay({ kind: 'workoutActions' });
    if (proto === 'registrarFeito') setOverlay({ kind: 'logDone' });
    // TreinosPlano `registrado`: "Pernas 1" was just logged, so the plan is already at Day 5 (DIV-2150).
    if (proto === 'registrado') {
      const legs = data.summaries.find((s) => s.name === 'Pernas 1');
      if (legs) {
        void logDone
          .mutateAsync([{ sessionId: 'proto-logged', memberId: member.memberId, workoutId: legs.workoutId, performedAt: nowDate.toISOString() }])
          .then(() => snackbar({ text: t.workouts.loggedNext(legs.name, t.workouts.lastDoneToday, t.workouts.dayN(5)), duration: 0 }));
      }
    }
    if (proto === 'tirarDoPlano') setOverlay({ kind: 'removeFromPlan' });
    if (proto === 'acoesPlano') setOverlay({ kind: 'planActions' });
    // TreinosPlano `semPlano`: the plan was just archived (fake adapters only).
    if (proto === 'semPlano') snackbar({ text: t.workouts.archived('Empurrar, puxar e pernas'), duration: 0 });
    if (proto === 'criarPlano') setOverlay({ kind: 'createPlan' });
    if (proto && ['novoTreino', 'novoTreinoSemanal', 'novoTreinoSemPlano'].includes(proto)) setOverlay({ kind: 'newWorkout' });
    if (proto === 'copiarDe') setOverlay({ kind: 'copyFrom' });
    if (proto === 'series') setOverlay({ kind: 'sets', index: 1 });
    if (proto === 'trocar') setOverlay({ kind: 'swap', index: 1 });
    // The prototype state keeps the snackbar on screen (fake adapters only).
    if (proto === 'removido') void removeAt(3, true);
    if (proto === 'copiar' && plan) setOverlay({ kind: 'copy', scope: 'plan', id: plan.planId, name: plan.name });
    if (proto === 'copiado') {
      const marina = hh?.members.find((m) => m.kind === 'adult' && m.memberId !== hh.viewerMemberId);
      if (marina) snackbar({ text: t.workouts.workoutPlanCopied(marina.displayName), duration: 0 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proto, data, member]);
  useEffect(() => {
    if (proto === 'sessaoAberta' && ongoing.data) setOverlay({ kind: 'conflict' });
  }, [proto, ongoing.data]);

  // `/workouts/new` without a name (the first steps of the Home) opens the sheet that asks for it.
  const askNew = params.has('new');
  useEffect(() => {
    if (!askNew || !data) return;
    setOverlay({ kind: 'newWorkout' });
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        next.delete('new');
        return next;
      },
      { replace: true },
    );
  }, [askNew, data, setParams]);

  if (!hh || !member) return <LoadScreen of={[familyRead]} overline={t.nav.health} title={t.nav.workoutsSection} actions={<Link to={`${ROOT}/exercises`} className={iconButtonClass()} aria-label={t.workouts.libraryLabel}><SearchIcon /></Link>} />;
  const keep = memberParam(hh, member);
  const here = (p: Record<string, string>) => withParams(ROOT, { ...keep, ...p });
  const libraryHref = (p: Record<string, string> = {}) => withParams(`${ROOT}/exercises`, { ...keep, ...p });
  const sessionHref = (workoutId?: string) => withParams(`${ROOT}/session`, { ...keep, ...(workoutId ? { workout: workoutId } : {}) });
  const close = () => setOverlay(null);
  const start = (workoutId: string) => (session ? setOverlay({ kind: 'conflict' }) : navigate(sessionHref(workoutId)));
  const startWorkoutId = dayLike ? workout?.workoutId : (data?.view.next?.workoutId ?? weeklyNext?.day.workoutId ?? undefined);
  const empty = !!data && data.summaries.length === 0 && !plan;
  // Where the workout on screen is in the active plan, to take it out (RF-SAU-TREINO-017).
  const cycleAt = workout && plan?.cycle ? (position !== null && plan.cycle[position]?.workoutId === workout.workoutId ? position : plan.cycle.findIndex((d) => d.workoutId === workout.workoutId)) : -1;
  const inPlanAt: { readonly position: number } | { readonly weekday: Weekday } | null = plan?.model === 'cycle' ? (cycleAt >= 0 ? { position: cycleAt } : null) : weekday ? { weekday } : null;
  const takeOutOfPlan = async () => {
    if (!plan || !workout || !inPlanAt) return;
    close();
    setTakingOut(true);
    try {
      const before = refused.current;
      const taken = await inOrder(async () => {
        // The day goes by its position: after an order that was not saved, it would be another one.
        if (refused.current !== before) return false;
        await takeOut.mutateAsync([plan.planId, inPlanAt, plan.cycle ?? plan.days ?? []]);
        return true;
      });
      if (!taken) return;
      // An order still on screen loses the day too, instead of holding it there against the next read.
      setCycleDraft((shown) => (shown && cycleAt >= 0 ? { ...shown, cycle: shown.cycle.filter((_, i) => i !== cycleAt) } : shown));
    } catch (e) {
      // The plan keeps at least one workout: the way to stop following it is to archive it (RF-SAU-TREINO-017 C03).
      if (problemCode(e) === 'plan-needs-a-workout') return setOverlay({ kind: 'needsWorkout' });
      return notSaved();
    } finally {
      setTakingOut(false);
    }
    snackbar({ text: t.workouts.removedFromPlan(workout.name) });
    if (onScreen.current) setParams(keep);
  };
  // The guided session of this workout is open: it goes on from there, and there is no quick log (RF-SAU-TREINO-007 C06).
  const ongoingHere = !!session && !!workout && session.workoutId === workout.workoutId;
  const logWorkout = async (log: QuickLog) => {
    if (!workout) return;
    const after = cycleAfterLog(plan, nextPosition, workout.workoutId);
    try {
      await logDone.mutateAsync([log]);
    } catch {
      snackbar({ text: t.workouts.logDoneFailed, tone: 'error' });
      return;
    }
    close();
    const when = lastDone(log.performedAt, today) ?? '';
    snackbar({ text: after ? t.workouts.loggedNext(workout.name, when, t.workouts.dayN(after.next + 1)) : t.workouts.logged(workout.name, when) });
  };
  const archivePlan = async () => {
    if (!plan) return;
    close();
    try {
      await inOrder(() => archive.mutateAsync([plan.planId]));
    } catch {
      return notSaved();
    }
    snackbar({ text: t.workouts.archived(plan.name) });
    if (onScreen.current) setParams(keep);
  };
  const plansHref = withParams(`${ROOT}/plans`, keep);
  const compactDay = dayLike;
  const days = plan?.model === 'cycle' ? (plan.cycle ?? []) : [];
  /** No day fits any more: what adds one is not offered (RN-SAU-TREINO-010, DIV-2176). */
  const cycleFull = days.length >= MAX_CYCLE_DAYS;
  const others = data ? data.summaries.filter((s) => !s.inActivePlan) : [];
  const summaryOf = (workoutId: string) => data?.summaries.find((s) => s.workoutId === workoutId);
  const workoutMeta = (workoutId: string) => {
    const w = data?.workouts.get(workoutId);
    if (!w || !data) return '';
    return t.workouts.dayMeta(workoutGroups(w.exercises, data.muscles), duration(w.estimatedMinutes), exercisesText(w.exercises.length));
  };
  const savePlan = (next: Omit<Plan, 'planId'>) => inOrder(() => setPlan.mutateAsync([member.memberId, next, plan?.planId ?? undefined] as [string, Omit<Plan, 'planId'>, string | undefined]));
  /**
   * A new order of the cycle shows at once, and the next change starts from it. Each one carries the whole cycle, so a
   * later change that is saved also brings one that failed; when the last one fails, the screen goes back to what is saved.
   */
  const saveCycle = async (cycle: Cycle) => {
    if (!plan || takingOut) return;
    setCycleDraft({ planId: plan.planId, cycle, sent: false });
    try {
      await savePlan({ ...plan, cycle });
      setCycleDraft((shown) => (shown?.cycle === cycle ? { ...shown, sent: true } : shown));
    } catch {
      refused.current += 1;
      setCycleDraft((shown) => (shown?.cycle === cycle ? null : shown));
      notSaved();
    }
  };
  const reorder = (from: number, to: number) => {
    if (!plan?.cycle || from === to) return;
    void saveCycle(moveCyclePosition(plan.cycle, from, to));
  };
  const dropOn = (to: number) => (e: DragEvent) => {
    e.preventDefault();
    if (drag !== null) reorder(drag, to);
    setDrag(null);
  };

  const dock =
    ongoingHere && dayLike && !overlay && !proto ? (
      <ActionDock aria-label={t.common.mainAction} role="group" withTabBar>
        <div className="tp-dock">
          <Link to={sessionHref()} className="mfp-button mfp-button--primary mfp-button--lg">
            {t.workouts.continueWorkout}
          </Link>
        </div>
      </ActionDock>
    ) : overlay || empty || !data || (session && !proto) || proto === 'emAndamento' || !startWorkoutId ? undefined : (
      <ActionDock aria-label={t.common.mainAction} role="group" withTabBar>
        <div className="tp-dock">
          <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" onClick={() => start(startWorkoutId)}>
            {dayLike ? t.workouts.startThis : nextPosition !== null && plan?.model === 'cycle' ? t.workouts.startDay(t.workouts.dayN(nextPosition + 1)) : t.workouts.start}
          </button>
        </div>
      </ActionDock>
    );

  return (
    <Screen className="tp-screen"
      centered
      gap={4}
      aria-labelledby="tp-title"
      topBar={
        <WorkoutsTopBar
          overline={member.memberId !== hh.viewerMemberId ? t.health.overlineMember(member.displayName) : t.nav.health}
          title={<span id="tp-title">{t.nav.workoutsSection}</span>}
          actions={
            <Link to={libraryHref()} className={iconButtonClass()} aria-label={t.workouts.libraryLabel}>
              <SearchIcon />
            </Link>
          }
        />
      }
      dock={dock}
    >
      <MembersHeader household={hh} member={member} to={(m) => withParams(ROOT, memberParam(hh, m))} />
      {session && (!proto || proto === 'emAndamento' || proto === 'sessaoAberta') ? (
        <section className="mfp-banner mfp-banner--success tp-ongoing" role="status">
          <span className="mfp-banner__icon">
            <ClockIcon />
          </span>
          <div className="mfp-banner__content">
            <p className="mfp-banner__title">{t.workouts.ongoingTitle}</p>
            <p className="mfp-banner__body" style={{ margin: 0 }}>
              {ongoingText(session)}
            </p>
          </div>
          <Link to={sessionHref()} className="mfp-button mfp-button--primary mfp-button--sm">
            {t.common.continue}
          </Link>
        </section>
      ) : null}
      {overview.isPending || overview.error ? <LoadState of={[overview]} /> : null}
      {empty ? (
        <EmptyState
          tone="saude"
          illustration={<DumbbellArt />}
          title={t.workouts.emptyTitle}
          body={t.workouts.emptyBodyPlan}
          actions={
            <>
              <button type="button" className="mfp-button mfp-button--primary" onClick={() => setOverlay({ kind: 'newWorkout' })}>
                {t.workouts.newWorkout}
              </button>
              <button type="button" className="mfp-button mfp-button--outline" onClick={() => setOverlay({ kind: 'createPlan' })}>
                {t.workouts.createWorkoutPlan}
              </button>
              {copySources(hh, member).length ? (
                <button type="button" className="mfp-button mfp-button--text" onClick={() => setOverlay({ kind: 'copyFrom' })}>
                  {t.workouts.copyFromFamily}
                </button>
              ) : null}
              <Link to={sessionHref('free')} className="mfp-button mfp-button--text">
                {t.workouts.freeWorkout}
              </Link>
            </>
          }
        />
      ) : null}
      {data && !empty ? (
        <>
          {plan ? (
            <section className="tp-plan" aria-label={t.workouts.activeWorkoutPlan}>
              <span className="tp-plan__icon">
                <PlanIcon />
              </span>
              <div className="tp-plan__text">
                <p className="tp-plan__name">{plan.name}</p>
                <p className="tp-plan__meta">{planMeta(plan, drafted ? { ...data, view: { ...data.view, next: null } } : data, hh, member, weeklyNext)}</p>
              </div>
              <button type="button" className={iconButtonClass('outline')} aria-label={t.workouts.workoutPlanActions} onClick={() => setOverlay({ kind: 'planActions' })}>
                <MoreIcon />
              </button>
            </section>
          ) : null}
          {workout ? (
            <SegmentedControl
              className="tp-tabs tp-only-compact"
              label={t.workouts.workoutPlanView}
              value={compactDay ? 'day' : 'overview'}
              items={[
                { id: 'overview', label: t.workouts.tabOverview },
                { id: 'day', label: position !== null ? t.workouts.dayTab(position + 1, workout.name) : weekday ? dot(weekdayName(weekday, 'short'), workout.name) : workout.name },
              ]}
              onChange={(id) => setParams(id === 'day' ? { ...keep, ...(position !== null ? { day: String(position + 1) } : { workout: workout.workoutId }) } : keep)}
            />
          ) : null}
          <div className="tp-split">
            <section className="tp-pane" hidden={compactDay && !!workout} aria-label={t.workouts.workoutPlanDays}>
              {plan?.model === 'cycle' ? (
                <>
                  <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
                    {t.workouts.planHint}
                  </p>
                  <ol className="tp-days" aria-label={t.workouts.workoutPlanDays}>
                    {days.map((d, i) => {
                      const drop = { draggable: !takingOut, onDragStart: () => setDrag(i), onDragOver: (e: DragEvent) => e.preventDefault(), onDrop: dropOn(i) };
                      if (!d.workoutId) {
                        return (
                          <li key={i} {...drop} data-position={i + 1}>
                            <div className="tp-day tp-day--rest">
                              <HandleIcon />
                              <DayNumber n={i + 1} />
                              <span>
                                <p className="tp-day__name">{t.workouts.rest}</p>
                                <p className="tp-day__meta">{i === days.length - 1 ? t.workouts.restSuggestedCycleEnd : t.workouts.restSuggestedBetween}</p>
                              </span>
                              <span className="tp-day__right" />
                            </div>
                          </li>
                        );
                      }
                      const s = summaryOf(d.workoutId);
                      return (
                        <li key={i} {...drop} data-position={i + 1}>
                          <Link className="tp-day" to={here({ day: String(i + 1) })} aria-current={i === nextPosition ? true : undefined}>
                            <HandleIcon />
                            <DayNumber n={i + 1} />
                            <span>
                              <p className="tp-day__name">{s?.name}</p>
                              <p className="tp-day__meta">{workoutMeta(d.workoutId)}</p>
                            </span>
                            <span className="tp-day__right">
                              {i === nextPosition ? <Badge tone="success">{t.workouts.next}</Badge> : null}
                              {s ? <span>{lastDone(s.lastSessionAt, today)}</span> : null}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                  <div className="tp-add">
                    <button type="button" className="mfp-button mfp-button--outline" onClick={() => setOverlay({ kind: 'newWorkout' })}>
                      <PlusIcon />
                      {t.workouts.addWorkout}
                    </button>
                    {cycleFull ? null : (
                      <button type="button" className="mfp-button mfp-button--text" disabled={takingOut} onClick={() => void saveCycle([...days, { workoutId: null }])}>
                        {t.workouts.addRest}
                      </button>
                    )}
                  </div>
                </>
              ) : null}
              {plan?.model === 'weekly' ? (
                <>
                  <WeekView plan={plan} data={data} today={today} next={weeklyNext} here={here} workoutMeta={workoutMeta} />
                  <div className="tp-add">
                    <button type="button" className="mfp-button mfp-button--outline" onClick={() => setOverlay({ kind: 'newWorkout' })}>
                      <PlusIcon />
                      {t.workouts.addWorkout}
                    </button>
                  </div>
                </>
              ) : null}
              {!plan ? (
                <>
                  <EmptyState
                    tone="saude"
                    illustration={<PlanIcon />}
                    title={t.workouts.noPlanTitle}
                    body={t.workouts.noPlanBody}
                    actions={
                      <>
                        <button type="button" className="mfp-button mfp-button--primary" onClick={() => setOverlay({ kind: 'createPlan' })}>
                          {t.workouts.createWorkoutPlan}
                        </button>
                        <Link to={plansHref} className="mfp-button mfp-button--outline">
                          {t.workouts.choosePlan}
                        </Link>
                      </>
                    }
                  />
                  <FreeWorkouts
                    household={hh}
                    member={member}
                    today={today}
                    workouts={others.map((s) => {
                      const w = data.workouts.get(s.workoutId);
                      return { workoutId: s.workoutId, name: s.name, exerciseCount: w?.exercises.length ?? 0, estimatedMinutes: w?.estimatedMinutes ?? 0, lastSessionAt: s.lastSessionAt };
                    })}
                  >
                    <div className="tp-add">
                      <button type="button" className="mfp-button mfp-button--outline" onClick={() => setOverlay({ kind: 'newWorkout' })}>
                        <PlusIcon />
                        {t.workouts.newWorkout}
                      </button>
                    </div>
                  </FreeWorkouts>
                </>
              ) : null}
            </section>
            {workout ? (
              <section className="tp-pane" hidden={!compactDay} aria-label={t.workouts.dayDetail}>
                <div className="tp-dayhead">
                  {position !== null ? <DayNumber n={position + 1} /> : null}
                  <div className="tp-dayhead__text">
                    <h2>{workout.name}</h2>
                    <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: '2px 0 0' }}>
                      {t.workouts.dayDetailMeta(duration(workout.estimatedMinutes), exercisesText(exercises.length), clock(usualRest(workout)))}
                    </p>
                  </div>
                  <button type="button" className={iconButtonClass('outline')} aria-label={t.workouts.dayMuscles} onClick={() => setOverlay({ kind: 'muscles' })}>
                    <BodyMapIcon />
                  </button>
                  <button type="button" className={iconButtonClass('outline')} aria-label={t.workouts.workoutActions} onClick={() => setOverlay({ kind: 'workoutActions' })}>
                    <MoreIcon />
                  </button>
                </div>
                <DayExercises exercises={exercises} open={(index) => `${sessionHref(workout.workoutId)}&exercise=${index + 1}`} onMenu={(index) => setOverlay({ kind: 'actions', index })} onUndo={(group) => void commit(undoSuperset(exercises, group))} onOrder={(next) => void commit(next)} lifted={proto === 'arrastar' ? PROTO_DRAG : undefined} />
                <Link to={libraryHref({ add: workout.workoutId, ...(position !== null ? { day: String(position + 1) } : {}) })} className="mfp-button mfp-button--outline">
                  <PlusIcon />
                  {t.workouts.addExercise}
                </Link>
              </section>
            ) : null}
          </div>
        </>
      ) : null}

      <ExerciseActionsSheet
        exercise={overlay?.kind === 'actions' ? (exercises[overlay.index] ?? null) : null}
        canUp={overlay?.kind === 'actions' && blocksOf(exercises).findIndex((b) => b.includes(overlay.index)) > 0}
        canDown={overlay?.kind === 'actions' && blocksOf(exercises).findIndex((b) => b.includes(overlay.index)) < blocksOf(exercises).length - 1}
        onSets={() => overlay?.kind === 'actions' && setOverlay({ kind: 'sets', index: overlay.index })}
        onSwap={() => overlay?.kind === 'actions' && setOverlay({ kind: 'swap', index: overlay.index })}
        onSuperset={() => overlay?.kind === 'actions' && setOverlay({ kind: 'superset', index: overlay.index })}
        onMove={(direction) => {
          if (overlay?.kind !== 'actions') return;
          close();
          void commit(moveExercise(exercises, overlay.index, direction));
        }}
        onRemove={() => overlay?.kind === 'actions' && void removeAt(overlay.index)}
        onClose={close}
      />
      {overlay?.kind === 'sets' ? (
        <SetsSheet
          workout={workout}
          index={overlay.index}
          exercises={exercises}
          onClose={close}
          onDone={(e) => {
            close();
            void commit(exercises.map((x, i) => (i === overlay.index ? e : x)));
          }}
        />
      ) : null}
      <SwapSheet
        exercise={overlay?.kind === 'swap' ? (exercises[overlay.index] ?? null) : null}
        memberId={member.memberId}
        inWorkout={exercises.map((e) => e.exerciseId)}
        searchHref={overlay?.kind === 'swap' && workout ? libraryHref({ swap: `${workout.workoutId}:${overlay.index}`, ...(position !== null ? { day: String(position + 1) } : {}) }) : ROOT}
        onPick={(x) => {
          if (overlay?.kind !== 'swap') return;
          close();
          void commit(exercises.map((e, i) => (i === overlay.index ? swapExercise(e, x) : e)));
        }}
        onClose={close}
      />
      <SupersetSheet
        exercises={exercises}
        index={overlay?.kind === 'superset' ? overlay.index : null}
        onPick={(withIndex) => {
          if (overlay?.kind !== 'superset') return;
          close();
          void commit(makeSuperset(exercises, overlay.index, withIndex));
        }}
        onClose={close}
      />
      {workout && data ? (
        <MusclesSheet open={overlay?.kind === 'muscles'} {...workoutMuscles(exercises, (id) => data.muscles.get(id))} onClose={close} />
      ) : null}
      <Sheet open={overlay?.kind === 'planActions'} title={plan?.name ?? ''} onClose={close} closeLabel={t.common.close}>
        {plan ? (
          <ul className="mfp-list tp-sheet-list">
            <li>
              <Link to={plansHref} className={listItemClass(false, 'mfp-list-item--interactive')}>
                <ListItemContent leading={<ListItemIcon><PlanIcon /></ListItemIcon>} title={t.workouts.plans} meta={t.workouts.plansMeta} />
              </Link>
            </li>
            <li>
              <button type="button" className={listItemClass(false, 'mfp-list-item--interactive')} onClick={() => setOverlay({ kind: 'copy', scope: 'plan', id: plan.planId, name: plan.name })}>
                <ListItemContent leading={<ListItemIcon><CopyIcon /></ListItemIcon>} title={t.workouts.copyTo} />
              </button>
            </li>
            <li>
              <button
                type="button"
                className={listItemClass(false, 'mfp-list-item--interactive')}
                onClick={() => (plan.model === 'cycle' ? setOverlay({ kind: 'weekly' }) : (close(), void savePlan({ name: plan.name, model: 'cycle', cycle: weekOf(plan.days).map((d) => ({ workoutId: d.workoutId })) }).catch(notSaved)))}
              >
                <ListItemContent leading={<ListItemIcon><PlanIcon /></ListItemIcon>} title={plan.model === 'cycle' ? t.workouts.planByWeekday : t.workouts.workoutPlanByStructure} />
              </button>
            </li>
            <li>
              <button type="button" className={listItemClass(false, 'mfp-list-item--interactive')} onClick={() => setOverlay({ kind: 'archive' })}>
                <ListItemContent leading={<ListItemIcon><ArchiveIcon /></ListItemIcon>} title={t.workouts.archivePlan} meta={t.workouts.archivePlanMeta} />
              </button>
            </li>
          </ul>
        ) : null}
      </Sheet>
      <Sheet open={overlay?.kind === 'workoutActions'} title={workout?.name ?? ''} onClose={close} closeLabel={t.common.close}>
        {workout ? (
          <ul className="mfp-list tp-sheet-list">
            {ongoingHere ? null : (
              <li>
                <button type="button" className={listItemClass(false, 'mfp-list-item--interactive')} onClick={() => setOverlay({ kind: 'logDone' })}>
                  <ListItemContent leading={<ListItemIcon><DoneIcon /></ListItemIcon>} title={t.workouts.logDone} meta={t.workouts.logDoneMeta} />
                </button>
              </li>
            )}
            <li>
              <Link to={withParams(`${ROOT}/${workout.workoutId}/edit`, keep)} className={listItemClass(false, 'mfp-list-item--interactive')}>
                <ListItemContent leading={<ListItemIcon><EditIcon /></ListItemIcon>} title={t.workouts.editWorkout} />
              </Link>
            </li>
            <li>
              <button type="button" className={listItemClass(false, 'mfp-list-item--interactive')} onClick={() => setOverlay({ kind: 'copy', scope: 'workout', id: workout.workoutId, name: workout.name })}>
                <ListItemContent leading={<ListItemIcon><CopyIcon /></ListItemIcon>} title={t.workouts.copyTo} />
              </button>
            </li>
            {inPlanAt ? (
              <li>
                <button type="button" className={listItemClass(false, 'mfp-list-item--interactive')} onClick={() => setOverlay({ kind: 'removeFromPlan' })}>
                  <ListItemContent leading={<ListItemIcon><ArchiveIcon /></ListItemIcon>} title={t.workouts.removeFromPlan} meta={t.workouts.removeFromPlanMeta} />
                </button>
              </li>
            ) : null}
            <li>
              <button type="button" className={listItemClass(false, 'mfp-list-item--interactive tp-danger')} onClick={() => setOverlay({ kind: 'deleteWorkout' })}>
                <ListItemContent leading={<ListItemIcon tone="danger"><TrashIcon /></ListItemIcon>} title={t.workouts.deleteWorkout} />
              </button>
            </li>
          </ul>
        ) : null}
      </Sheet>
      {overlay?.kind === 'logDone' && workout ? (
        <LogDoneSheet
          workout={workout}
          plan={plan}
          nextPosition={nextPosition}
          time={proto === 'registrarFeito' ? PROTO_LOG_TIME : undefined}
          saving={logDone.isPending}
          onLog={(log) => void logWorkout(log)}
          onClose={close}
        />
      ) : null}
      <Dialog
        open={overlay?.kind === 'deleteWorkout'}
        title={t.workouts.deleteTitle(workout?.name ?? '')}
        body={t.workouts.deleteWorkoutBody}
        onClose={close}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={close}>
              {t.common.cancel}
            </button>
            <button
              type="button"
              className="mfp-button mfp-button--danger"
              onClick={async () => {
                if (!workout) return;
                close();
                const { workoutId } = workout;
                setTakingOut(true);
                try {
                  await inOrder(() => remove.mutateAsync([workoutId]));
                  // It leaves the plan as well, also from an order still on screen.
                  setCycleDraft((shown) => (shown ? { ...shown, cycle: shown.cycle.filter((day) => day.workoutId !== workoutId) } : shown));
                } catch {
                  return notSaved();
                } finally {
                  setTakingOut(false);
                }
                if (onScreen.current) setParams(keep);
              }}
            >
              {t.common.delete}
            </button>
          </>
        }
      />
      <Dialog
        open={overlay?.kind === 'removeFromPlan' && !!workout && !!inPlanAt}
        title={t.workouts.removeFromPlanTitle(workout?.name ?? '')}
        body={plan?.model === 'cycle' ? (days.length === 2 ? t.workouts.removeFromPlanCycleBodyOne : t.workouts.removeFromPlanCycleBody)(days.length - 1) : t.workouts.removeFromPlanWeeklyBody}
        onClose={close}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={close}>
              {t.common.cancel}
            </button>
            <button type="button" className="mfp-button mfp-button--primary" onClick={() => void takeOutOfPlan()}>
              {t.workouts.removeFromPlan}
            </button>
          </>
        }
      />
      <Dialog
        open={overlay?.kind === 'needsWorkout'}
        title={t.workouts.planNeedsWorkoutTitle}
        body={t.workouts.planNeedsWorkoutBody}
        onClose={close}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={close}>
              {t.common.cancel}
            </button>
            <button type="button" className="mfp-button mfp-button--primary" onClick={() => setOverlay({ kind: 'archive' })}>
              {t.workouts.archivePlan}
            </button>
          </>
        }
      />
      <Dialog
        open={overlay?.kind === 'archive' && !!plan}
        alert={false}
        title={t.workouts.archiveTitle(plan?.name ?? '')}
        body={t.workouts.archiveBody(countText(plan ? cycleCount(plan.model === 'cycle' ? (plan.cycle ?? []) : weekOf(plan.days)).workouts : 0, t.workouts.countWorkoutsOne, t.workouts.countWorkouts))}
        onClose={close}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={close}>
              {t.common.cancel}
            </button>
            <button type="button" className="mfp-button mfp-button--primary" onClick={() => void archivePlan()}>
              {t.workouts.archive}
            </button>
          </>
        }
      />
      <CopyDialog
        open={overlay?.kind === 'copy'}
        name={overlay?.kind === 'copy' ? overlay.name : ''}
        household={hh}
        owner={member}
        onClose={close}
        onCopy={async (to) => {
          if (overlay?.kind !== 'copy') return;
          close();
          try {
            await copy.mutateAsync([overlay.scope, overlay.id, to.memberId]);
          } catch {
            return notSaved();
          }
          snackbar({ text: t.workouts.workoutPlanCopied(nameOf(hh, to)) });
        }}
      />
      <Dialog
        open={overlay?.kind === 'conflict' && !!session}
        title={t.workouts.conflictTitle}
        body={session ? t.workouts.conflictBody(ongoingText(session), workout?.name ?? data?.view.next?.workoutName ?? '') : ''}
        onClose={close}
        actions={
          <>
            <button
              type="button"
              className="mfp-button mfp-button--text"
              onClick={async () => {
                if (!session) return;
                close();
                try {
                  await sessions.discard(session);
                } catch {
                  return notSaved();
                }
                if (startWorkoutId && onScreen.current) navigate(sessionHref(startWorkoutId));
              }}
            >
              {t.workouts.discardAndStart}
            </button>
            <Link to={sessionHref()} className="mfp-button mfp-button--primary">
              {t.workouts.continueSession}
            </Link>
          </>
        }
      />
      {data ? (
        <>
          {overlay?.kind === 'newWorkout' ? (
            <NewWorkoutSheet
              plan={overlay.newPlan ? { planId: '', name: overlay.newPlan.name, model: overlay.newPlan.model } : plan}
              firstOfPlan={!!overlay.newPlan}
              workouts={data.summaries}
              today={today}
              onChoose={(name, placement) => {
                // A new one starts clean, whatever was left from another (RF-SAU-TREINO-003 C05).
                forgetNewWorkoutDraft();
                navigate(libraryHref({ add: 'new', name, place: placementParam(placement) ?? '', plan: overlay.newPlan?.name ?? '' }));
              }}
              onExisting={!overlay.newPlan && plan && !cycleFull && data.summaries.length ? () => setOverlay({ kind: plan.model === 'weekly' ? 'weekly' : 'addToPlan' }) : undefined}
              onClose={close}
            />
          ) : null}
          <CreatePlanDialog
            open={overlay?.kind === 'createPlan'}
            onClose={close}
            onCreate={async (name, model) => {
              // A plan needs a workout: without any, the first one is made now and the plan is saved with it.
              if (data.summaries.length === 0) return setOverlay({ kind: 'newWorkout', newPlan: { name, model } });
              if (model === 'weekly') return setOverlay({ kind: 'weekly', newPlan: name });
              close();
              await savePlan({ name, model, cycle: data.summaries.slice(0, MAX_CYCLE_DAYS).map((s) => ({ workoutId: s.workoutId })) }).catch(notSaved);
            }}
          />
          <CopyFromFamilySheet open={overlay?.kind === 'copyFrom'} household={hh} member={member} onClose={close} />
          <WeeklySheet
            open={overlay?.kind === 'weekly'}
            plan={plan}
            data={data}
            onClose={close}
            onSave={async (days) => {
              close();
              await savePlan({ name: (overlay?.kind === 'weekly' ? overlay.newPlan : undefined) ?? plan?.name ?? t.workouts.activeWorkoutPlan, model: 'weekly', days }).catch(notSaved);
            }}
          />
          <Sheet open={overlay?.kind === 'addToPlan'} title={t.workouts.addWorkout} onClose={close} closeLabel={t.common.close}>
            <ul className="mfp-list tp-sheet-list">
              {data.summaries.map((s) => (
                <li key={s.workoutId}>
                  <button
                    type="button"
                    className={listItemClass(false, 'mfp-list-item--interactive')}
                    onClick={() => {
                      close();
                      if (plan?.cycle) void saveCycle([...plan.cycle, { workoutId: s.workoutId }]);
                    }}
                  >
                    <ListItemContent title={s.name} meta={workoutMeta(s.workoutId)} />
                  </button>
                </li>
              ))}
            </ul>
          </Sheet>
        </>
      ) : null}
    </Screen>
  );
}

function DumbbellArt() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11" />
    </svg>
  );
}

function DayNumber(props: { readonly n: number; readonly small?: string }) {
  return (
    <span className="tp-num" aria-hidden="true">
      <small>{props.small ?? t.workouts.dayLabel}</small>
      <strong>{props.n}</strong>
    </span>
  );
}

/** Exercises of the day: single exercises and supersets (one block that moves together), each with its menu. */
/** An exercise being dragged, and the one it would land next to. */
interface Drag {
  readonly from: number;
  readonly beside: number;
  readonly side: 'before' | 'after';
}

/**
 * `flat` (the workout form): one row per exercise, supersets are made and undone in the day view; `plainArt`: the
 * generic art of the form instead of the equipment's.
 */
function DayExercises(props: { readonly exercises: ReadonlyArray<WorkoutExercise>; readonly onMenu: (index: number) => void; readonly onUndo: (group: number) => void; readonly onOrder: (exercises: WorkoutExercise[]) => void; readonly lifted?: Drag | undefined; readonly flat?: boolean; readonly plainArt?: boolean; readonly open?: (index: number) => string }) {
  const { exercises } = props;
  const [drag, setDrag] = useState<Drag | null>(props.lifted ?? null);
  // The browser cancels a drag whose source changes while it starts: the card lifts right after.
  const [lifted, setLifted] = useState(!!props.lifted);
  const lift = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hovered = useRef<number | null>(null);
  useEffect(() => () => clearTimeout(lift.current), []);
  // While dragging, the list shows the order it will have: the dashed place moves with the pointer (RF-SAU-TREINO-012 C01).
  const order = drag ? moveExerciseBeside(exercises, drag.from, drag.beside, drag.side) : exercises;
  const indexOf = (e: WorkoutExercise) => exercises.indexOf(e);
  const blockOf = (index: number) => blocksOf(exercises).find((block) => block.includes(index))![0]!;
  const start = (index: number) => (ev: DragEvent) => {
    // Our own card shows what is being dragged, so the browser's copy of the row is hidden; Firefox only drags with data.
    ev.dataTransfer?.setData('text/plain', exercises[index]!.exerciseName);
    ev.dataTransfer?.setDragImage?.(document.createElement('span'), 0, 0);
    if (ev.dataTransfer) ev.dataTransfer.effectAllowed = 'move';
    hovered.current = null;
    setDrag({ from: index, beside: index, side: 'before' });
    lift.current = setTimeout(() => setLifted(true), 0);
  };
  const over = (index: number) => (ev: DragEvent) => {
    ev.preventDefault();
    // A superset moves as one, so its rows count as one place: in the form, where each has its own row, passing from one
    // to the other would send the dragged exercise back and forth under a pointer that is not moving.
    const block = blockOf(index);
    if (!drag || hovered.current === block) return;
    hovered.current = block;
    if (block === blockOf(drag.from)) return;
    const at = order.indexOf(exercises[index]!);
    setDrag({ from: drag.from, beside: index, side: at > order.indexOf(exercises[drag.from]!) ? 'after' : 'before' });
  };
  const end = () => {
    clearTimeout(lift.current);
    setLifted(false);
    setDrag(null);
  };
  const drop = (ev: DragEvent) => {
    ev.preventDefault();
    end();
    if (drag && order.some((e, i) => e !== exercises[i])) props.onOrder([...order]);
  };
  const dragProps = (index: number) => ({ draggable: true, onDragStart: start(index), onDragOver: over(index), onDragEnd: end });
  const isLifted = (index: number) => lifted && drag?.from === index;
  const row = (i: number, handle: boolean) => {
    const e = exercises[i]!;
    const content = (
      <>
        {handle ? <HandleIcon /> : null}
        <ExerciseArt equipment={props.plainArt ? 'barbell' : e.equipment} />
        {props.open ? (
          // RF-SAU-EXECUCAO-001 C05, C06: the workout at this exercise, without starting it, or the session in progress.
          <Link className="tp-ex__open" to={props.open(i)} draggable={false}>
            <p className="tp-ex__name">{e.exerciseName}</p>
            <p className="tp-ex__target">{target(e)}</p>
          </Link>
        ) : (
          <span>
            <p className="tp-ex__name">{e.exerciseName}</p>
            <p className="tp-ex__target">{target(e)}</p>
          </span>
        )}
        <button type="button" className={`${iconButtonClass()} tp-ex__menu`} aria-label={t.workouts.exerciseActions(e.exerciseName)} onClick={() => props.onMenu(i)}>
          <MoreIcon />
        </button>
      </>
    );
    const up = handle && isLifted(i);
    return (
      <li key={`${e.exerciseId}-${i}`} className={up ? 'tp-drop' : 'tp-ex__item'} data-index={i} {...(handle ? dragProps(i) : {})}>
        {up ? <div className="tp-ex__item tp-ex__item--lifted">{content}</div> : content}
      </li>
    );
  };
  return (
    <ul className="tp-ex" aria-label={t.workouts.dayExercises} onDrop={drop} onDragOver={(ev) => ev.preventDefault()}>
      {(props.flat ? order.map((_, i) => [i]) : blocksOf(order)).map((positions) => {
        const block = positions.map((at) => indexOf(order[at]!));
        if (block.length === 1) return row(block[0]!, true);
        const members = block.map((i) => exercises[i]!);
        const group = members[0]!.supersetGroup!;
        const rests = members.map((m) => clock(m.restSeconds));
        return (
          <li key={`ss-${block[0]}`} className={isLifted(block[0]!) ? 'tp-ss tp-ss--lifted' : 'tp-ss'} {...dragProps(block[0]!)}>
            <p className="tp-ss__label">
              <LinkIcon />
              {t.workouts.supersetRest(clock(supersetRestSeconds(members)), rests.reduce((a, b) => t.health.plus(a, b)))}
              <button type="button" className="mfp-button mfp-button--text mfp-button--sm" style={{ marginLeft: 'auto', textTransform: 'none', letterSpacing: 0, flex: 'none' }} onClick={() => props.onUndo(group)}>
                {t.workouts.undoSuperset}
              </button>
            </p>
            <ul className="tp-ex" aria-label={t.workouts.superset}>
              {block.map((i) => row(i, false))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

/** Weekly plan (RF-SAU-TREINO-006): the week strip, the next workout with its time, and each day (a missing one is "Folga"). */
function WeekView(props: { readonly plan: Plan; readonly data: PlanOverview; readonly today: string; readonly next: ReturnType<typeof nextInWeek>; readonly here: (p: Record<string, string>) => string; readonly workoutMeta: (id: string) => string }) {
  const week = weekOf(props.plan.days);
  const name = (id: string | null) => (id ? (props.data.workouts.get(id)?.name ?? '') : '');
  const n = props.next;
  const when = n ? weeklyWhen(n) : '';
  const last = (id: string) => lastDone(props.data.summaries.find((s) => s.workoutId === id)?.lastSessionAt ?? null, props.today);
  return (
    <>
      <ol className="tp-week" aria-label={t.workouts.weekLabel}>
        {week.map((d) => (
          <li key={d.weekday} data-workout={d.workoutId ? 'true' : 'false'} aria-label={dot(weekdayName(d.weekday), d.workoutId ? name(d.workoutId) : t.workouts.rest)}>
            <span aria-hidden="true">{weekdayName(d.weekday, 'short')}</span>
            <strong aria-hidden="true">{d.workoutId ? name(d.workoutId).charAt(0) : '–'}</strong>
          </li>
        ))}
      </ol>
      {n ? (
        <p className="mfp-text-body-sm" style={{ margin: 0 }}>
          {dot(t.workouts.nextWorkout(when), name(n.day.workoutId))}
        </p>
      ) : null}
      <ol className="tp-days" aria-label={t.workouts.workoutPlanDays}>
        {week.map((d) => (
          <li key={d.weekday}>
            {d.workoutId ? (
              <Link className="tp-day" to={props.here({ workout: d.workoutId })} aria-current={n?.day.weekday === d.weekday ? true : undefined}>
                <HandleIcon />
                <span className="tp-num" aria-hidden="true">
                  <small>{weekdayName(d.weekday, 'short')}</small>
                  {d.time ? <strong className="tp-num__time">{d.time}</strong> : null}
                </span>
                <span>
                  <p className="tp-day__name">{name(d.workoutId)}</p>
                  <p className="tp-day__meta">{props.workoutMeta(d.workoutId)}</p>
                </span>
                <span className="tp-day__right">
                  {n?.day.weekday === d.weekday ? <Badge tone="success">{t.workouts.next}</Badge> : null}
                  {last(d.workoutId) ? <span>{last(d.workoutId)}</span> : null}
                </span>
              </Link>
            ) : (
              <div className="tp-day tp-day--rest">
                <HandleIcon />
                <span className="tp-num" aria-hidden="true">
                  <small>{weekdayName(d.weekday, 'short')}</small>
                </span>
                <span>
                  <p className="tp-day__name">{t.workouts.rest}</p>
                  <p className="tp-day__meta">{weekdayName(d.weekday, 'plain')}</p>
                </span>
                <span className="tp-day__right" />
              </div>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}

/** Each weekday gets a workout or a rest, and an optional time (RF-SAU-TREINO-006, -010 C08). */
function WeeklySheet(props: { readonly open: boolean; readonly plan: Plan | null; readonly data: PlanOverview; readonly onSave: (days: PlanDay[]) => void; readonly onClose: () => void }) {
  const initial = (): PlanDay[] => {
    if (props.plan?.model === 'weekly') return weekOf(props.plan.days);
    // From a structure: the workouts in order on the first days, the rest as rests (the person adjusts).
    const ids = (props.plan?.cycle ?? []).map((c) => c.workoutId);
    return WEEKDAYS.map((weekday, i) => ({ weekday, workoutId: ids[i] ?? null }));
  };
  const [days, setDays] = useState<PlanDay[]>(initial);
  const [noWorkout, setNoWorkout] = useState(false);
  useEffect(() => {
    if (!props.open) return;
    setDays(initial());
    setNoWorkout(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open]);
  const set = (weekday: Weekday, patch: Partial<PlanDay>) => setDays((all) => all.map((d) => (d.weekday === weekday ? { ...d, ...patch } : d)));
  return (
    <Sheet open={props.open} title={t.workouts.planByWeekday} onClose={props.onClose} closeLabel={t.common.close} actions={<button type="button" className="mfp-button mfp-button--primary mfp-button--block" onClick={() => (days.some((d) => d.workoutId) ? props.onSave(days.map((d) => ({ weekday: d.weekday, workoutId: d.workoutId, ...(d.time ? { time: d.time } : {}) }))) : setNoWorkout(true))}>{t.common.save}</button>}>
      <div className="tp-sets-sheet">
        {days.map((d) => (
          <div key={d.weekday} className="tp-week-row" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: 8 }}>
            <div className="mfp-field">
              <label className="mfp-field__label" htmlFor={`wd-${d.weekday}`}>
                {weekdayName(d.weekday)}
              </label>
              <select id={`wd-${d.weekday}`} className="mfp-field__input" value={d.workoutId ?? ''} onChange={(e) => set(d.weekday, { workoutId: e.target.value || null })}>
                <option value="">{t.workouts.rest}</option>
                {props.data.summaries.map((s) => (
                  <option key={s.workoutId} value={s.workoutId}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <Field label={t.workouts.timeOf(weekdayName(d.weekday))} type="time" value={d.time ?? ''} onChange={(e) => set(d.weekday, { time: e.target.value || null })} />
          </div>
        ))}
        {noWorkout && days.every((d) => !d.workoutId) ? (
          <p className="mfp-field__error" role="alert" style={{ display: 'flex', margin: 0 }}>
            {t.workouts.planNeedsWorkoutTitle}
          </p>
        ) : null}
      </div>
    </Sheet>
  );
}

function CreatePlanDialog(props: { readonly open: boolean; readonly onClose: () => void; readonly onCreate: (name: string, model: 'cycle' | 'weekly') => void }) {
  const typed = useProtoTyped();
  const [name, setName] = useState(typed);
  const [model, setModel] = useState<'cycle' | 'weekly'>('cycle');
  const [error, setError] = useState(false);
  const ok = name.trim().length >= 1 && name.trim().length <= 60;
  return (
    <Dialog
      open={props.open}
      alert={false}
      title={t.workouts.createWorkoutPlan}
      onClose={props.onClose}
      actions={
        <>
          <button type="button" className="mfp-button mfp-button--text" onClick={props.onClose}>
            {t.common.cancel}
          </button>
          <button type="button" className="mfp-button mfp-button--primary" onClick={() => (ok ? props.onCreate(name.trim(), model) : setError(true))}>
            {t.common.save}
          </button>
        </>
      }
    >
      <Field label={t.common.name} value={name} onChange={(e) => setName(e.target.value)} {...(error && !ok ? { error: t.common.nameInvalid } : {})} />
      <div>
        <p className="mfp-field__label" aria-hidden="true" style={{ margin: '0 0 8px' }}>
          {t.workouts.workoutPlanModel}
        </p>
        <SegmentedControl mode="radio" label={t.workouts.workoutPlanModel} value={model} onChange={setModel} items={[{ id: 'cycle', label: t.workouts.workoutPlanByStructure }, { id: 'weekly', label: t.workouts.planByWeekday }]} />
        <p className="mfp-field__help" aria-live="polite" style={{ margin: '8px 0 0' }}>
          {model === 'cycle' ? t.workouts.modelCycleHelp : t.workouts.modelWeeklyHelp}
        </p>
      </div>
    </Dialog>
  );
}

/** Members whose plan can be copied: the other adults of the family, the viewer among them for a dependent (RF-SAU-TREINO-016). */
function copySources(household: Household, member: Member): Member[] {
  if (household.viewerKind === 'dependent') return [];
  return household.members.filter((m) => m.memberId !== member.memberId && m.kind === 'adult');
}

/** "Copiar de alguém da família": the plan of another visible member becomes this member's. */
function CopyFromFamilySheet(props: { readonly open: boolean; readonly household: Household; readonly member: Member; readonly onClose: () => void }) {
  const uc = useLibraryUseCases();
  const copy = useCommand(uc.copy);
  const snackbar = useSnackbar();
  const sources = copySources(props.household, props.member);
  const plans = useQuery({ queryKey: keys.plan(`from-${props.member.memberId}`), queryFn: async ({ signal }) => Promise.all(sources.map(async (m) => ({ member: m, view: await uc.planOverview(m.memberId, { signal }) }))), enabled: props.open });
  const shown = (plans.data ?? []).filter((p) => p.view.view.active);
  return (
    <Sheet open={props.open} title={t.workouts.copyFromFamily} onClose={props.onClose} closeLabel={t.common.close}>
      <ul className="mfp-list tp-sheet-list">
        {shown.map((p) => (
          <li key={p.member.memberId}>
            <button
              type="button"
              className={listItemClass(false, 'mfp-list-item--interactive')}
              onClick={async () => {
                props.onClose();
                try {
                  await copy.mutateAsync(['plan', p.view.view.active!.planId, props.member.memberId]);
                } catch {
                  return snackbar({ text: t.workouts.saveFailed, tone: 'error' });
                }
                snackbar({ text: t.workouts.workoutPlanCopied(nameOf(props.household, props.member)) });
              }}
            >
              <ListItemContent leading={<Avatar name={p.member.displayName} tone={toneOf(props.household, p.member)} />} title={p.view.view.active!.name} meta={nameOf(props.household, p.member)} />
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

/* --------------------------------------------------------------------------------- workout form */

/** Novo treino (RF-SAU-TREINO-003) and Editar treino (RF-SAU-TREINO-004): name, exercises with their sets, at least one. */
/**
 * The exercises of the workout being created, as the editor last had them. Adding an exercise leaves the editor for the
 * library and comes back with only the ids in the address; without this, the sets and supersets already set were lost
 * (E2E journey 05 against dev, 2026-12-14). In memory only: it is a draft of this visit, and of one member: it is never
 * used for another member (or another account in the same tab), whose new workout starts clean.
 *
 * `createdId`: the workout was already saved, by whoever left before the answer or when only its plan failed. Saving
 * again changes that workout, also after a visit to the library, instead of making a second one. `planSaved` is the same
 * for the plan created with it, and `saving` is the save on its way, which the next one waits for.
 *
 * One object per workout, changed in place: a save that ends late writes in its own draft, never in the next one.
 */
interface NewWorkoutDraft {
  readonly memberId: string;
  /** As typed in the editor: the address keeps only the one the workout started with (RN-APP-NAV-004). */
  name: string;
  exercises: ReadonlyArray<WorkoutExercise>;
  createdId?: string;
  planSaved?: boolean;
  saving?: Promise<void>;
}
let newWorkoutDraft: NewWorkoutDraft | null = null;

/** The next workout starts clean: at the root of Treinos, at a new workout, and in each app a test renders. */
export const forgetNewWorkoutDraft = (): void => {
  newWorkoutDraft = null;
};
onFamilyForgotten(forgetNewWorkoutDraft);

/** Who leaves with a command still on its way stays where they went: ask before navigating after it. */
function useOnScreen() {
  const onScreen = useRef(false);
  useEffect(() => {
    onScreen.current = true;
    return () => void (onScreen.current = false);
  }, []);
  return onScreen;
}

export function WorkoutEditPage() {
  // Loads in the unit of whoever uses the app; re-renders when it changes (RN-SAU-EXECUCAO-016).
  useLoadUnit();
  const uc = useLibraryUseCases();
  const { workoutId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const household = useHousehold();
  const hh = household.data;
  const [member, familyRead] = useMember(household);
  const editing = useQuery({ queryKey: keys.workout(workoutId ?? ''), queryFn: ({ signal }) => uc.getWorkout(workoutId!, { signal }), enabled: !!workoutId });
  const chosenIds = useMemo(() => (params.get('ex') ?? '').split(',').filter(Boolean), [params]);
  const chosen = useQuery({ queryKey: keys.search({ ids: chosenIds }), queryFn: ({ signal }) => Promise.all(chosenIds.map((id) => uc.getExercise(id, { signal }))), enabled: !workoutId && chosenIds.length > 0 });
  // Of the owner of the workout, whoever builds it (RF-SAU-TREINO-019). Not kept after the screen: Preferências changes them.
  const defaults = useQuery({ queryKey: keys.trainingDefaults(member?.memberId ?? ''), queryFn: ({ signal }) => uc.trainingDefaults(member!.memberId, { signal }), enabled: !workoutId && !!member && chosenIds.length > 0, gcTime: 0 });
  const [name, setName] = useState(params.get('name') ?? '');
  // The place in the plan chosen with the name, before the exercises (RN-SAU-TREINO-017).
  const askedPlace = params.get('place');
  // The service refused that place: the plan changed while the workout was being made. The next save keeps it free.
  const [placeRefused, setPlaceRefused] = useState(false);
  const place = placeRefused ? '' : askedPlace;
  // The plan being created with this workout as its first one.
  const newPlan = params.get('plan');
  const [exercises, setExercises] = useState<WorkoutExercise[] | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [errors, setErrors] = useState<{ name?: boolean; exercises?: boolean }>({});
  const create = useCommand(uc.createWorkout);
  const createPlan = useCommand(uc.setPlan);
  const snackbar = useSnackbar();
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const save = useCommand(uc.saveExercises);
  const remove = useCommand(uc.deleteWorkout);
  const proto = useProtoState();
  const onScreen = useOnScreen();

  useEffect(() => {
    if (proto === 'excluirTreino' && workoutId) setOverlay({ kind: 'deleteWorkout' });
  }, [proto, workoutId]);
  useEffect(() => {
    if (editing.data && exercises === null) {
      setName(editing.data.name);
      setExercises([...editing.data.exercises]);
    }
  }, [editing.data, exercises]);
  useEffect(() => {
    if (!workoutId && exercises === null && member && (chosenIds.length === 0 || (chosen.data && defaults.data))) {
      // Coming back from the library: what was already set in the exercises of the workout being created stays.
      const own = newWorkoutDraft?.memberId === member.memberId ? newWorkoutDraft : null;
      if (own) setName(own.name);
      const kept = [...(own?.exercises ?? [])];
      const take = (id: string) => {
        const i = kept.findIndex((x) => x.exerciseId === id);
        return i < 0 ? undefined : kept.splice(i, 1)[0];
      };
      setExercises((chosen.data ?? []).map((e) => take(e.exerciseId) ?? newWorkoutExercise(e as ExerciseSummary, defaults.data!)));
    }
  }, [workoutId, chosen.data, defaults.data, chosenIds.length, exercises, member]);
  useEffect(() => {
    if (workoutId || exercises === null || !member) return;
    if (newWorkoutDraft?.memberId === member.memberId) Object.assign(newWorkoutDraft, { name, exercises });
    else newWorkoutDraft = { memberId: member.memberId, name, exercises };
  }, [workoutId, name, exercises, member]);
  // Another member in the same editor (the address changed): his workout is built again from the address.
  const draftOf = useRef(member?.memberId);
  useEffect(() => {
    if (draftOf.current !== undefined && member && draftOf.current !== member.memberId && !workoutId) setExercises(null);
    if (member) draftOf.current = member.memberId;
  }, [member, workoutId]);

  if (hh && member && !workoutId && !params.has('name') && chosenIds.length === 0) return <Navigate replace to={withParams(ROOT, { ...memberParam(hh, member), new: '1' })} />;
  if (!hh || !member || exercises === null) return <LoadScreen of={[familyRead, editing, chosen, defaults]} overline={t.health.overlineWorkouts} title={workoutId ? t.workouts.editTitle : t.workouts.newWorkout} back={ROOT} />;
  const keep = memberParam(hh, member);
  const list_ = exercises;
  const base: Workout = editing.data ?? { workoutId: '', memberId: member.memberId, name, estimatedMinutes: 0, estimatedMinutesSource: 'calculated', exercises: list_, updatedAt: '' };
  const saveAll = async () => {
    const bad = { name: name.trim().length < 1 || name.trim().length > 60, exercises: list_.length === 0 };
    setErrors(bad);
    if (bad.name || bad.exercises || saving) return;
    if (editing.data) {
      await save.mutateAsync([{ ...editing.data, name: name.trim() }, list_]);
      if (onScreen.current) navigate(withParams(ROOT, { ...keep, workout: editing.data.workoutId }));
    } else {
      // Kept also when the save comes before the effect that starts the draft: the next save must find what this one created.
      if (newWorkoutDraft?.memberId !== member.memberId) newWorkoutDraft = { memberId: member.memberId, name, exercises: list_ };
      const draft = newWorkoutDraft as NewWorkoutDraft;
      const before = draft.saving;
      const now = (async () => {
        // Its own editor showed the failure, if it was still there; this save tries again what is missing.
        await before?.catch(() => undefined);
        await saveNew(draft);
      })();
      draft.saving = now;
      await now;
      if (onScreen.current) navigate(withParams(ROOT, { ...keep, workout: draft.createdId }));
    }
  };
  const saveNew = async (draft: NewWorkoutDraft) => {
    const placement = placementOf(place);
    if (draft.createdId) {
      await save.mutateAsync([{ ...base, workoutId: draft.createdId, name: name.trim() }, list_]);
    } else {
      draft.createdId = (await create.mutateAsync([member.memberId, workoutInput({ ...base, name: name.trim() }, list_), newPlan ? null : placement])).workoutId;
    }
    if (newPlan && placement && !draft.planSaved) {
      await createPlan.mutateAsync([member.memberId, firstPlan(newPlan, placement, draft.createdId)]);
      draft.planSaved = true;
    }
  };
  const submit = async () => {
    setFailed(false);
    setSaving(true);
    try {
      await saveAll();
    } catch (e) {
      // What was typed stays on the screen, to save again (FL-SAU-TREINO-02, E2).
      if (PLACE_REFUSED.has(problemCode(e) ?? '')) setPlaceRefused(true);
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };
  const addHref = withParams(`${ROOT}/exercises`, { ...keep, add: workoutId ?? 'new', ...(workoutId ? {} : { ex: list_.map((e) => e.exerciseId).join(','), name, place, plan: newPlan }) });
  const close = () => setOverlay(null);
  return (
    <Screen className="tp-screen"
      form
      gap={5}
      aria-labelledby="we-title"
      topBar={
        <WorkoutsTopBar
          overline={editing.data ? editing.data.name : member.kind === 'dependent' && hh.viewerKind !== 'dependent' ? t.health.overlineMember(member.displayName) : t.health.overlineWorkouts}
          title={<span id="we-title">{workoutId ? t.workouts.editTitle : t.workouts.newWorkout}</span>}
          back={withParams(ROOT, { ...keep, ...(workoutId ? { workout: workoutId } : {}) })}
          actions={
            <Link to={addHref} className={iconButtonClass()} aria-label={t.workouts.libraryLabel}>
              <SearchIcon />
            </Link>
          }
        />
      }
      dock={
        <ActionDock aria-label={t.common.mainAction} role="group">
          <div className="tp-dock">
            <button type="button" className="mfp-button mfp-button--primary mfp-button--lg" aria-busy={saving || undefined} onClick={() => void submit()}>
              {t.common.save}
            </button>
          </div>
        </ActionDock>
      }
    >
      <div className="tp-editor">
        <Field label={t.workouts.workoutName} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} {...(errors.name ? { error: t.common.nameInvalid } : {})} />
        {list_.length ? (
          <DayExercises flat plainArt exercises={list_} onMenu={(index) => setOverlay({ kind: 'actions', index })} onUndo={(g) => setExercises(undoSuperset(list_, g))} onOrder={setExercises} />
        ) : null}
        {list_.length ? (
          <p className="mfp-text-body-sm mfp-text-secondary" style={{ margin: 0 }}>
            {t.workouts.estimatedDuration(duration(editing.data ? editedMinutes(editing.data, list_) : estimateMinutes(list_)))}
          </p>
        ) : null}
        {errors.exercises && list_.length === 0 ? (
          <p className="mfp-field__error" role="alert" style={{ display: 'flex', margin: 0 }}>
            {t.workouts.needOneExercise}
          </p>
        ) : null}
        {failed ? (
          <p className="mfp-field__error" role="alert" style={{ display: 'flex', margin: 0 }}>
            {placeRefused ? t.workouts.placeRefused : t.workouts.saveFailed}
          </p>
        ) : null}
        <Link to={addHref} className="mfp-button mfp-button--outline">
          <PlusIcon />
          {t.workouts.addExercise}
        </Link>
        {workoutId ? (
          <button type="button" className="mfp-button mfp-button--text tp-danger" onClick={() => setOverlay({ kind: 'deleteWorkout' })}>
            {t.workouts.deleteWorkout}
          </button>
        ) : null}
      </div>
      <ExerciseActionsSheet
        exercise={overlay?.kind === 'actions' ? (list_[overlay.index] ?? null) : null}
        canUp={overlay?.kind === 'actions' && overlay.index > 0}
        canDown={overlay?.kind === 'actions' && overlay.index < list_.length - 1}
        onSets={() => overlay?.kind === 'actions' && setOverlay({ kind: 'sets', index: overlay.index })}
        onSwap={() => overlay?.kind === 'actions' && setOverlay({ kind: 'swap', index: overlay.index })}
        onSuperset={() => overlay?.kind === 'actions' && setOverlay({ kind: 'superset', index: overlay.index })}
        onMove={(d) => {
          if (overlay?.kind !== 'actions') return;
          close();
          setExercises(moveExercise(list_, overlay.index, d));
        }}
        onRemove={() => {
          if (overlay?.kind !== 'actions') return;
          close();
          setExercises(removeExercise(list_, overlay.index));
        }}
        onClose={close}
      />
      {overlay?.kind === 'sets' ? (
        <SetsSheet
          workout={base}
          index={overlay.index}
          exercises={list_}
          onClose={close}
          onDone={(e) => {
            close();
            setExercises(list_.map((x, i) => (i === overlay.index ? e : x)));
          }}
        />
      ) : null}
      <SwapSheet
        exercise={overlay?.kind === 'swap' ? (list_[overlay.index] ?? null) : null}
        memberId={member.memberId}
        inWorkout={list_.map((e) => e.exerciseId)}
        searchHref={addHref}
        onPick={(x) => {
          if (overlay?.kind !== 'swap') return;
          close();
          setExercises(list_.map((e, i) => (i === overlay.index ? swapExercise(e, x) : e)));
        }}
        onClose={close}
      />
      <SupersetSheet
        exercises={list_}
        index={overlay?.kind === 'superset' ? overlay.index : null}
        onPick={(w) => {
          if (overlay?.kind !== 'superset') return;
          close();
          setExercises(makeSuperset(list_, overlay.index, w));
        }}
        onClose={close}
      />
      <Dialog
        open={overlay?.kind === 'deleteWorkout'}
        title={t.workouts.deleteTitle(name)}
        body={t.workouts.deleteWorkoutBody}
        onClose={close}
        actions={
          <>
            <button type="button" className="mfp-button mfp-button--text" onClick={close}>
              {t.common.cancel}
            </button>
            <button
              type="button"
              className="mfp-button mfp-button--danger"
              onClick={async () => {
                if (!workoutId) return;
                close();
                try {
                  await remove.mutateAsync([workoutId]);
                } catch {
                  return snackbar({ text: t.workouts.saveFailed, tone: 'error' });
                }
                if (onScreen.current) navigate(withParams(ROOT, keep));
              }}
            >
              {t.common.delete}
            </button>
          </>
        }
      />
    </Screen>
  );
}

export type { ReactNode };
void list;
