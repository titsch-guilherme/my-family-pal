import type { WorkoutDevice, WorkoutGateway } from '../domain/workout-gateway.ts';
import { adjusted, contextOf, followed, goTo, hasSets, isFinished, isOver, logged, MAX_LOAD_KG, MAX_REPS, pendingSet, skipped, suggested, unskipped, withRest, type SessionContext, type SetValues, type Workout, type WorkoutSummary } from '../domain/workout.ts';

export interface CoachState {
  /** `undefined` until the first reading. */
  readonly workout: Workout | null | undefined;
  /** The workout mode is on: the panel shows, and not only the strip "Treino em andamento". */
  readonly open: boolean;
  /** The person left the mode here: the strip says "Voltar ao treino". */
  readonly left: boolean;
  readonly values: SetValues;
  /** Being saved or discarded. */
  readonly ending: boolean;
}

/** The workout in progress beside the conversation (ADR-0065). What is touched here never calls the model. */
export interface Coach {
  readonly current: () => CoachState;
  readonly subscribe: (listener: () => void) => () => void;
  /**
   * Reads the session again. `changed`: something was written elsewhere, so an answer that still has the old one is read
   * again for a while. A workout that was not there before opens the mode: the person has just asked for it.
   */
  readonly refresh: (options?: { readonly changed?: boolean }) => Promise<void>;
  /** "Começar treino" on the card of the workout: the mode opens with it (RF-IA-TREINO-001). */
  readonly start: (workoutId: string, memberId?: string) => Promise<boolean>;
  readonly enter: () => void;
  readonly leave: () => void;
  readonly adjust: (values: SetValues) => void;
  /** Each change shows at once and is `false` when the service did not take it: the panel is then back to what it has. */
  readonly logSet: () => Promise<boolean>;
  readonly skip: () => Promise<boolean>;
  readonly unskip: (sessionId: string, exercise: number) => Promise<boolean>;
  readonly goTo: (exercise: number) => void;
  readonly adjustRest: (deltaSeconds: number) => void;
  readonly endRest: () => void;
  readonly finish: () => Promise<WorkoutSummary | undefined>;
  readonly discard: () => Promise<boolean>;
  /** What goes with a request in the workout mode, once every touch got to the service. */
  readonly context: (fallbackName: string) => Promise<SessionContext | undefined>;
}

/** The reading is eventual: how long to wait before each new try. */
const READ_AGAIN_MS = [400, 1_000, 2_000];

const valuesOf = (workout: Workout | null | undefined): SetValues => {
  const exercise = workout?.exercises[workout.current];
  return exercise && !isFinished(exercise) ? suggested(exercise) : {};
};

export function createCoach(gateway: WorkoutGateway, device: Pick<WorkoutDevice, 'now'>, options: { readonly open?: boolean; readonly left?: boolean } = {}): Coach {
  let state: CoachState = { workout: undefined, open: options.open ?? false, left: options.left ?? false, values: {}, ending: false };
  /** What the service has: where the panel goes back to when a change is not taken. */
  let saved: Workout | null = null;
  /** Changes go one after the other: each starts from the revision of the one before. */
  let queue: Promise<unknown> = Promise.resolve();
  let onTheirWay = 0;
  /** The service has something of this session that the panel has not read. Nothing that sends the whole session may go. */
  let behind = false;
  let reading = 0;
  const ended = new Set<string>();
  const listeners = new Set<() => void>();

  const set = (next: Partial<CoachState>) => {
    state = { ...state, ...next };
    for (const listener of listeners) listener();
  };
  /** The values on the panel are of one set: another set starts from its own. */
  const show = (workout: Workout | null) => {
    const before = state.workout;
    const sameSet =
      before?.sessionId === workout?.sessionId && before?.current === workout?.current && !!before && !!workout && pendingOf(before) === pendingOf(workout);
    set({ workout, ...(sameSet ? {} : { values: valuesOf(workout) }) });
  };

  const change = async (edit: (workout: Workout) => Workout, send: (workout: Workout) => Promise<Workout>): Promise<boolean> => {
    const { workout } = state;
    if (!workout || state.ending) return false;
    const next = edit(workout);
    show(next);
    onTheirWay += 1;
    const sent = queue.then(async () => {
      const revision = saved?.revision ?? next.revision;
      const answer = await send({ ...next, revision });
      // More than one step: a set done by talking or on another screen came first. The old revision stays, so that the
      // service refuses a whole session without that set, until it is read below.
      if (answer.revision > revision + 1) behind = true;
      const taken = behind ? { ...answer, revision } : answer;
      saved = taken;
      gateway.remember(taken);
      // Only the revision: the person may already have gone on.
      if (state.workout?.sessionId === taken.sessionId) set({ workout: { ...state.workout, revision: taken.revision } });
    });
    queue = sent.catch(() => undefined);
    try {
      await sent;
      return true;
    } catch {
      if (state.workout?.sessionId === next.sessionId) show(saved);
      // A touch made meanwhile may have been taken without this one: the service says what there is.
      void coach.refresh().catch(() => undefined);
      return false;
    } finally {
      onTheirWay -= 1;
      if (behind && onTheirWay === 0) void coach.refresh().catch(() => undefined);
    }
  };
  /** What only this device knows: no request. */
  const locally = (edit: (workout: Workout) => Workout) => {
    if (!state.workout) return;
    const next = edit(state.workout);
    show(next);
    if (saved?.sessionId === next.sessionId) saved = { ...saved, current: next.current, rest: next.rest };
    gateway.remember(next);
  };
  const end = async <T>(send: (workout: Workout) => Promise<T>): Promise<T | undefined> => {
    const { workout } = state;
    if (!workout || state.ending) return undefined;
    set({ ending: true });
    try {
      await queue;
      // A change that was not taken put the panel back: what is saved is what is on it now.
      const result = await send(state.workout ?? workout);
      ended.add(workout.sessionId);
      saved = null;
      set({ workout: null, open: false, left: false, values: {}, ending: false });
      return result;
    } catch {
      set({ ending: false });
      if (behind) void coach.refresh().catch(() => undefined);
      return undefined;
    }
  };

  const coach: Coach = {
    current: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    async refresh({ changed = false } = {}) {
      const mine = ++reading;
      const before = state.workout;
      for (const wait of changed ? [0, ...READ_AGAIN_MS] : [0]) {
        if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
        await queue;
        const read = await gateway.active();
        // A newer reading, or a touch on the panel meanwhile: this one is already old.
        if (mine !== reading) return;
        if (onTheirWay > 0 || state.ending) return;
        const known = state.workout;
        const workout = read && !ended.has(read.sessionId) ? followed(known, read, device.now()) : null;
        if (known && workout?.sessionId === known.sessionId && workout.revision < known.revision) continue;
        saved = workout;
        behind = false;
        if (workout) gateway.remember(workout);
        const began = before === null && workout !== null;
        if (!workout) set({ open: false, left: false });
        else if (began && changed) set({ open: true, left: false });
        show(workout);
        if (workout?.sessionId !== before?.sessionId || workout?.revision !== before?.revision) return;
      }
    },

    async start(workoutId, memberId) {
      try {
        await gateway.start(workoutId, memberId);
      } catch {
        return false;
      }
      await coach.refresh({ changed: true }).catch(() => undefined);
      if (state.workout) set({ open: true, left: false });
      return true;
    },
    enter: () => set({ open: true, left: false }),
    leave: () => set({ open: false, left: true }),
    adjust(values) {
      const next = { ...state.values, ...values };
      set({
        values: {
          ...(next.reps === undefined ? {} : { reps: Math.min(MAX_REPS, Math.max(1, next.reps)) }),
          ...(next.loadKg === undefined ? {} : { loadKg: Math.min(MAX_LOAD_KG, Math.max(0, next.loadKg)) }),
        },
      });
    },

    async logSet() {
      const { workout, values } = state;
      const exercise = workout?.exercises[workout.current];
      if (!workout || !exercise || isFinished(exercise)) return false;
      const index = workout.current;
      const setIndex = pendingSet(exercise);
      return change(
        (now) => logged(now, values, device.now()),
        // The service takes the workout out of its pause by itself (RN-SAU-EXECUCAO-014).
        (next) => gateway.logSet(next, index, setIndex),
      );
    },
    skip: () => change(skipped, (next) => gateway.save(next)),
    async unskip(sessionId, exercise) {
      if (state.workout?.sessionId !== sessionId) return false;
      return change((workout) => unskipped(workout, exercise), (next) => gateway.save(next));
    },
    goTo: (exercise) => locally((workout) => goTo(workout, exercise)),
    adjustRest: (delta) => locally((workout) => (workout.rest ? withRest(workout, adjusted(workout.rest, delta, device.now())) : workout)),
    endRest: () => locally((workout) => withRest(workout, null)),

    finish: () =>
      end((workout) => {
        if (!hasSets(workout)) throw new Error('nothing_done');
        // The last set was not taken, or there is one the panel has not read: saving now would leave it out unasked.
        if (behind || (!workout.stale && !isOver(workout))) throw new Error('not_over');
        // Left behind for hours: the workout ended with its last set, not now.
        return gateway.finish(workout, workout.stale ? workout.lastActivityAt : new Date(device.now()).toISOString());
      }),
    async discard() {
      const done = await end(async (workout) => {
        await gateway.discard(workout);
        return true;
      });
      return done === true;
    },

    async context(fallbackName) {
      if (!state.open) return undefined;
      await queue;
      return state.open && state.workout ? contextOf(state.workout, state.values, fallbackName) : undefined;
    },
  };
  return coach;
}

const pendingOf = (workout: Workout): number => {
  const exercise = workout.exercises[workout.current];
  return exercise ? pendingSet(exercise) : -1;
};
