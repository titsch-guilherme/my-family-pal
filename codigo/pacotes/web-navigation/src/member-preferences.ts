// The member's own preferences, shared by the shell and the modules (ADR-0070, DEC-311): navigation order
// (RN-APP-NAV-013), Home shortcuts (RN-INI-ATALHO-002), first steps (RN-INI-PASSOS-003) and dismissed Home notices
// (RN-INI-RESUMO-010). ADR-0042 preference pattern: a change applies at once in the tab and is sent to the service; without
// a connection it waits and is sent when the connection returns. The latest change wins per field, by the time it was
// made. One store per page (the package is a Module Federation singleton).
//
// Changes not yet accepted by the service are also kept on the device, per member, until the service accepts them: a
// reload (or closing the tab) right after "Salvar" neither loses the change nor shows the old order (RF-APP-NAV-010 C01).
// A failure that is not the lack of a connection is retried with a growing wait.
//
// A change the service accepted also stays on the device until the service's own read shows it: the read model is
// updated a moment after the command (CQRS), so a reload right after the change is accepted would otherwise show the old
// order (RF-APP-NAV-010 C01, 1 in 10 runs of web journey 00 against dev).

export interface Timed<T> {
  readonly value: T;
  readonly updatedAt: string;
}

/** App language of the account (RF-IDF-MEMBRO-011, ADR-0082); `null` follows the system (the browser). */
export type AppLanguage = 'en-US' | 'pt-BR';

/** Units of the account (RF-IDF-MEMBRO-012, ADR-0082): one choice per group; `null` follows the language. */
export interface UnitChoice {
  readonly bodyWeight: 'kg' | 'lb';
  readonly bodyMeasures: 'cm' | 'in';
  readonly trainingLoad: 'kg' | 'lb';
  readonly food: 'metric' | 'us';
}

/** Sound at the end of a rest (RF-SAU-EXECUCAO-014, RN-SAU-EXECUCAO-013); `null` is the default, `classic`. */
export type RestSound = 'classic' | 'low';

export interface MemberPreferences {
  readonly navigationOrder?: Timed<readonly string[] | null>;
  readonly homeShortcuts?: Timed<readonly string[] | null>;
  readonly firstStepsDismissed?: Timed<boolean>;
  readonly language?: Timed<AppLanguage | null>;
  readonly units?: Timed<UnitChoice | null>;
  readonly restSound?: Timed<RestSound | null>;
  /** Best streak of the Home, in days (RN-INI-PAINEL-009): the one field where the largest value stays, not the latest. */
  readonly homeBestStreak?: Timed<number>;
  /** Dismissed notice keys (`failed-invite:<id>`, `draft-menu:<menuId>`, `no-menu:<weekStart>`). */
  readonly dismissedNotices: readonly { readonly key: string; readonly dismissedAt: string }[];
}

export interface PreferencesUpdate {
  readonly navigationOrder?: Timed<readonly string[] | null>;
  readonly homeShortcuts?: Timed<readonly string[] | null>;
  readonly firstStepsDismissed?: Timed<boolean>;
  readonly language?: Timed<AppLanguage | null>;
  readonly units?: Timed<UnitChoice | null>;
  readonly restSound?: Timed<RestSound | null>;
  /** Best streak of the Home, in days (RN-INI-PAINEL-009): the one field where the largest value stays, not the latest. */
  readonly homeBestStreak?: Timed<number>;
  readonly notices?: readonly { readonly key: string; readonly dismissed: boolean; readonly updatedAt: string }[];
}

/** Where unsent changes wait on the device (localStorage in the browser; tests pass their own). */
export interface PendingStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Where the preferences live (QRY-GetMyPreferences / CMD-UpdateMyPreferences); set by the shell once there is a session. */
export interface PreferencesBackend {
  load(): Promise<MemberPreferences>;
  save(update: PreferencesUpdate): Promise<void>;
}

export interface PreferencesState {
  readonly preferences: MemberPreferences;
  /** Changes not yet accepted by the service (offline or failed). */
  readonly pending: boolean;
  /** The service answered at least once in this tab. */
  readonly loaded: boolean;
}

const EMPTY: MemberPreferences = { dismissedNotices: [] };
const listeners = new Set<() => void>();
let state: PreferencesState = { preferences: EMPTY, pending: false, loaded: false };
let backend: PreferencesBackend | null = null;
let queued: PreferencesUpdate | null = null;
/** The update on its way to the service (not in `queued` while the request runs). */
let sending: PreferencesUpdate | null = null;
let flushing: Promise<void> | null = null;
let clock: () => Date = () => new Date();
/** Key of this member's unsent changes on the device (`null` without a session). */
let pendingKey: string | null = null;
/** Changes the service accepted and its read has not shown yet (kept on the device under `sentKey`). */
let sent: PreferencesUpdate | null = null;
let sentKey: string | null = null;
let storage: PendingStorage | null = null;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let retryDelay = 0;
/** First wait before resending after a failure that is not the lack of a connection; doubles up to the maximum. */
const RETRY_FIRST_MS = 2_000;
const RETRY_MAX_MS = 60_000;

const PENDING_PREFIX = 'mfp.preferences.pending.';
const SENT_PREFIX = 'mfp.preferences.sent.';

const browserStorage = (): PendingStorage | null => {
  try {
    return typeof globalThis.localStorage === 'undefined' ? null : globalThis.localStorage;
  } catch {
    return null;
  }
};

/** Writes what this member still has to send (the update on its way and the queued one), or clears it. */
function persistPending(): void {
  if (!storage || !pendingKey) return;
  const unsent = sending ? joinUpdates(sending, queued ?? {}) : queued;
  try {
    if (unsent) storage.setItem(pendingKey, JSON.stringify(unsent));
    else storage.removeItem(pendingKey);
  } catch {
    // Storage full or blocked: the change still goes from this tab.
  }
}

function readStored(key: string | null): PreferencesUpdate | null {
  if (!storage || !key) return null;
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as PreferencesUpdate) : null;
  } catch {
    return null;
  }
}

/** Writes the accepted changes the service's read has not shown yet, or clears them. */
function persistSent(): void {
  if (!storage || !sentKey) return;
  try {
    if (sent) storage.setItem(sentKey, JSON.stringify(sent));
    else storage.removeItem(sentKey);
  } catch {
    // Storage full or blocked: only a reload in the next moment could show the old value.
  }
}

/** What of `update` the service's read does not show yet: each field (and notice) newer than what `remote` has. */
function notYetRead(update: PreferencesUpdate, remote: MemberPreferences): PreferencesUpdate | null {
  const ahead = <T>(mine: Timed<T> | undefined, theirs: Timed<T> | undefined) =>
    mine && (!theirs || time(theirs.updatedAt) < time(mine.updatedAt)) ? mine : undefined;
  const navigationOrder = ahead(update.navigationOrder, remote.navigationOrder);
  const homeShortcuts = ahead(update.homeShortcuts, remote.homeShortcuts);
  const firstStepsDismissed = ahead(update.firstStepsDismissed, remote.firstStepsDismissed);
  const language = ahead(update.language, remote.language);
  const units = ahead(update.units, remote.units);
  const restSound = ahead(update.restSound, remote.restSound);
  const homeBestStreak = update.homeBestStreak && update.homeBestStreak.value > (remote.homeBestStreak?.value ?? 0) ? update.homeBestStreak : undefined;
  const notices = (update.notices ?? []).filter((n) => {
    const there = remote.dismissedNotices.find((d) => d.key === n.key);
    return n.dismissed ? !there || time(there.dismissedAt) < time(n.updatedAt) : !!there && time(there.dismissedAt) < time(n.updatedAt);
  });
  const rest: PreferencesUpdate = {
    ...(navigationOrder ? { navigationOrder } : {}),
    ...(homeShortcuts ? { homeShortcuts } : {}),
    ...(firstStepsDismissed ? { firstStepsDismissed } : {}),
    ...(language ? { language } : {}),
    ...(units ? { units } : {}),
    ...(restSound ? { restSound } : {}),
    ...(homeBestStreak ? { homeBestStreak } : {}),
    ...(notices.length ? { notices } : {}),
  };
  return Object.keys(rest).length ? rest : null;
}

const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

function cancelRetry(): void {
  if (retryTimer) clearTimeout(retryTimer);
  retryTimer = null;
}

/** After a failure with a connection (a 5xx, a timeout): resend later, waiting longer each time. */
function scheduleRetry(): void {
  if (retryTimer || offline()) return; // without a connection the `online` event resends
  retryDelay = retryDelay ? Math.min(retryDelay * 2, RETRY_MAX_MS) : RETRY_FIRST_MS;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    void flush();
  }, retryDelay);
}

const emit = (next: PreferencesState) => {
  state = next;
  for (const listener of listeners) listener();
};

const time = (iso: string | undefined) => (iso ? Date.parse(iso) || 0 : 0);
const newer = <T>(a: Timed<T> | undefined, b: Timed<T> | undefined): Timed<T> | undefined =>
  !a ? b : !b ? a : time(b.updatedAt) > time(a.updatedAt) ? b : a;

/** Of two best streaks the largest stays, whichever device saw it last (INI-P-21). */
const largest = (a: Timed<number> | undefined, b: Timed<number> | undefined): Timed<number> | undefined => (!a ? b : !b ? a : b.value > a.value ? b : a);

/** Applies an update on top of preferences, the latest per field and the largest best streak (same rule as the service). */
export function applyUpdate(base: MemberPreferences, update: PreferencesUpdate): MemberPreferences {
  let dismissed = base.dismissedNotices;
  for (const notice of update.notices ?? []) {
    const current = dismissed.find((n) => n.key === notice.key);
    if (current && time(current.dismissedAt) >= time(notice.updatedAt)) continue;
    dismissed = dismissed.filter((n) => n.key !== notice.key);
    if (notice.dismissed) dismissed = [{ key: notice.key, dismissedAt: notice.updatedAt }, ...dismissed];
  }
  const navigationOrder = newer(base.navigationOrder, update.navigationOrder);
  const homeShortcuts = newer(base.homeShortcuts, update.homeShortcuts);
  const firstStepsDismissed = newer(base.firstStepsDismissed, update.firstStepsDismissed);
  const language = newer(base.language, update.language);
  const units = newer(base.units, update.units);
  const restSound = newer(base.restSound, update.restSound);
  const homeBestStreak = largest(base.homeBestStreak, update.homeBestStreak);
  return {
    ...(navigationOrder ? { navigationOrder } : {}),
    ...(homeShortcuts ? { homeShortcuts } : {}),
    ...(firstStepsDismissed ? { firstStepsDismissed } : {}),
    ...(language ? { language } : {}),
    ...(units ? { units } : {}),
    ...(restSound ? { restSound } : {}),
    ...(homeBestStreak ? { homeBestStreak } : {}),
    dismissedNotices: dismissed,
  };
}

/** Joins two pending updates; the later call wins per field and per notice key. */
function joinUpdates(a: PreferencesUpdate | null, b: PreferencesUpdate): PreferencesUpdate {
  if (!a) return b;
  const homeBestStreak = largest(a.homeBestStreak, b.homeBestStreak);
  const notices = new Map((a.notices ?? []).map((n) => [n.key, n]));
  for (const n of b.notices ?? []) notices.set(n.key, n);
  return {
    ...a,
    ...(b.navigationOrder ? { navigationOrder: b.navigationOrder } : {}),
    ...(b.homeShortcuts ? { homeShortcuts: b.homeShortcuts } : {}),
    ...(b.firstStepsDismissed ? { firstStepsDismissed: b.firstStepsDismissed } : {}),
    ...(b.language ? { language: b.language } : {}),
    ...(b.units ? { units: b.units } : {}),
    ...(b.restSound ? { restSound: b.restSound } : {}),
    ...(homeBestStreak ? { homeBestStreak } : {}),
    ...(notices.size ? { notices: [...notices.values()] } : {}),
  };
}

async function flush(): Promise<void> {
  if (flushing) return flushing;
  flushing = (async () => {
    while (backend && queued) {
      const source = backend;
      const update = queued;
      sending = update;
      queued = null;
      try {
        await source.save(update);
      } catch {
        // Offline or the service failed: keep it (here and on the device) for the next try (ADR-0042), unless the
        // session changed meanwhile (another member's changes never go with this session).
        sending = null;
        if (backend !== source) return;
        queued = joinUpdates(update, queued ?? {});
        persistPending();
        emit({ ...state, pending: true });
        scheduleRetry();
        return;
      } finally {
        sending = null;
      }
      if (backend !== source) return;
      retryDelay = 0;
      sent = joinUpdates(sent, update);
      persistSent();
      persistPending();
    }
    emit({ ...state, pending: false });
  })().finally(() => {
    flushing = null;
  });
  return flushing;
}

export const getMemberPreferences = (): PreferencesState => state;

export function subscribeMemberPreferences(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Changes preferences now, in this tab, and sends them to the service. Each field gets the current time. */
export function updateMemberPreferences(change: {
  readonly navigationOrder?: readonly string[] | null;
  readonly homeShortcuts?: readonly string[] | null;
  readonly firstStepsDismissed?: boolean;
  readonly language?: AppLanguage | null;
  readonly units?: UnitChoice | null;
  readonly restSound?: RestSound | null;
  /** A streak not above the one kept changes nothing and is not sent. */
  readonly homeBestStreak?: number;
  readonly dismissNotice?: string;
  readonly restoreNotice?: string;
}): void {
  const updatedAt = clock().toISOString();
  const record = change.homeBestStreak !== undefined && change.homeBestStreak > (state.preferences.homeBestStreak?.value ?? 0) ? change.homeBestStreak : undefined;
  const update: PreferencesUpdate = {
    ...('navigationOrder' in change ? { navigationOrder: { value: change.navigationOrder ?? null, updatedAt } } : {}),
    ...('homeShortcuts' in change ? { homeShortcuts: { value: change.homeShortcuts ?? null, updatedAt } } : {}),
    ...(change.firstStepsDismissed !== undefined ? { firstStepsDismissed: { value: change.firstStepsDismissed, updatedAt } } : {}),
    ...('language' in change ? { language: { value: change.language ?? null, updatedAt } } : {}),
    ...('units' in change ? { units: { value: change.units ?? null, updatedAt } } : {}),
    ...('restSound' in change ? { restSound: { value: change.restSound ?? null, updatedAt } } : {}),
    ...(record !== undefined ? { homeBestStreak: { value: record, updatedAt } } : {}),
    ...(change.dismissNotice || change.restoreNotice
      ? {
          notices: [
            ...(change.dismissNotice ? [{ key: change.dismissNotice, dismissed: true, updatedAt }] : []),
            ...(change.restoreNotice ? [{ key: change.restoreNotice, dismissed: false, updatedAt }] : []),
          ],
        }
      : {}),
  };
  if (Object.keys(update).length === 0) return;
  queued = joinUpdates(queued, update);
  // On the device before anything else: a reload right now still has the change (RF-APP-NAV-010 C01).
  persistPending();
  emit({ ...state, preferences: applyUpdate(state.preferences, update), pending: true });
  void flush();
}

/** Reads the service and keeps, per field, what is newer than this tab's (the tab's unsent changes stay on top). */
export async function refreshMemberPreferences(): Promise<void> {
  const source = backend;
  if (!source) return;
  const remote = await source.load();
  if (backend !== source) return; // the session changed while reading
  // This device's changes stay on top: the unsent ones, the one on its way and what is already applied here.
  // What the service accepted stays until its read shows it (the read model follows the command a moment later).
  if (sent) {
    sent = notYetRead(sent, remote);
    persistSent();
  }
  let merged = remote;
  for (const local of [sent, sending, queued, toUpdate(state.preferences)]) if (local) merged = applyUpdate(merged, local);
  emit({ ...state, preferences: merged, loaded: true });
  if (queued) void flush();
}

const toUpdate = (p: MemberPreferences): PreferencesUpdate => ({
  ...(p.navigationOrder ? { navigationOrder: p.navigationOrder } : {}),
  ...(p.homeShortcuts ? { homeShortcuts: p.homeShortcuts } : {}),
  ...(p.firstStepsDismissed ? { firstStepsDismissed: p.firstStepsDismissed } : {}),
  ...(p.language ? { language: p.language } : {}),
  ...(p.units ? { units: p.units } : {}),
  ...(p.restSound ? { restSound: p.restSound } : {}),
  ...(p.homeBestStreak ? { homeBestStreak: p.homeBestStreak } : {}),
  ...(p.dismissedNotices.length ? { notices: p.dismissedNotices.map((n) => ({ key: n.key, dismissed: true, updatedAt: n.dismissedAt })) } : {}),
});

/**
 * Connects the store to the service (the shell does it when the session starts) and sends what waited. `null`
 * disconnects and forgets the preferences (sign out: they belong to the account); `keepUnsent` leaves on the device the
 * changes still to be sent, for the same member to come back to.
 */
export function configureMemberPreferences(
  next: PreferencesBackend | null,
  options: {
    readonly now?: () => Date;
    /** The member the session belongs to: their unsent changes are kept on the device under this id. */
    readonly member?: string;
    readonly storage?: PendingStorage | null;
    readonly keepUnsent?: boolean;
  } = {},
): void {
  const changed = next !== backend;
  if (options.now) clock = options.now;
  if (!next && !options.keepUnsent && pendingKey && storage) {
    // Sign-out: what this member had not sent stays with the account, not with the device.
    try {
      storage.removeItem(pendingKey);
      if (sentKey) storage.removeItem(sentKey);
    } catch {
      // ignore
    }
  }
  backend = next;
  // Another session (sign-out, or one account straight to another): forget the previous member's preferences and
  // whatever of theirs was waiting to be sent.
  if (changed) {
    cancelRetry();
    // A request of the previous session that never answers must not hold this session's changes back (the old loop
    // stops by itself when it sees the backend changed).
    flushing = null;
    sending = null;
    retryDelay = 0;
    queued = null;
    storage = next ? (options.storage === undefined ? browserStorage() : options.storage) : null;
    pendingKey = next && options.member ? `${PENDING_PREFIX}${options.member}` : null;
    sentKey = next && options.member ? `${SENT_PREFIX}${options.member}` : null;
    // This member's changes that a reload interrupted: they show at once and are sent again. The accepted ones the
    // service's read did not show yet also show at once, and stay until it does.
    queued = readStored(pendingKey);
    sent = readStored(sentKey);
    const local = sent ? applyUpdate(EMPTY, sent) : EMPTY;
    emit({ preferences: queued ? applyUpdate(local, queued) : local, pending: !!queued, loaded: false });
  }
  if (!next) return;
  void refreshMemberPreferences().catch(() => undefined);
}

/** Sends what waited (the shell calls it when the browser is back online). */
export const retryMemberPreferences = (): Promise<void> => {
  cancelRetry();
  return flush();
};
