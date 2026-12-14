// The member's own preferences, shared by the shell and the modules (ADR-0070, DEC-311): navigation order
// (RN-APP-NAV-013), Home shortcuts (RN-INI-ATALHO-002), first steps (RN-INI-PASSOS-003) and dismissed Home notices
// (RN-INI-RESUMO-010). ADR-0042 preference pattern: a change applies at once in the tab and is sent to the service; without
// a connection it waits and is sent when the connection returns, while the tab is open. The latest change wins per field,
// by the time it was made. One store per page (the package is a Module Federation singleton).

export interface Timed<T> {
  readonly value: T;
  readonly updatedAt: string;
}

export interface MemberPreferences {
  readonly navigationOrder?: Timed<readonly string[] | null>;
  readonly homeShortcuts?: Timed<readonly string[] | null>;
  readonly firstStepsDismissed?: Timed<boolean>;
  /** Dismissed notice keys (`failed-invite:<id>`, `draft-menu:<menuId>`, `no-menu:<weekStart>`). */
  readonly dismissedNotices: readonly { readonly key: string; readonly dismissedAt: string }[];
}

export interface PreferencesUpdate {
  readonly navigationOrder?: Timed<readonly string[] | null>;
  readonly homeShortcuts?: Timed<readonly string[] | null>;
  readonly firstStepsDismissed?: Timed<boolean>;
  readonly notices?: readonly { readonly key: string; readonly dismissed: boolean; readonly updatedAt: string }[];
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
let flushing: Promise<void> | null = null;
let clock: () => Date = () => new Date();

const emit = (next: PreferencesState) => {
  state = next;
  for (const listener of listeners) listener();
};

const time = (iso: string | undefined) => (iso ? Date.parse(iso) || 0 : 0);
const newer = <T>(a: Timed<T> | undefined, b: Timed<T> | undefined): Timed<T> | undefined =>
  !a ? b : !b ? a : time(b.updatedAt) > time(a.updatedAt) ? b : a;

/** Applies an update on top of preferences, the latest per field (same rule as the service). */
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
  return {
    ...(navigationOrder ? { navigationOrder } : {}),
    ...(homeShortcuts ? { homeShortcuts } : {}),
    ...(firstStepsDismissed ? { firstStepsDismissed } : {}),
    dismissedNotices: dismissed,
  };
}

/** Joins two pending updates; the later call wins per field and per notice key. */
function joinUpdates(a: PreferencesUpdate | null, b: PreferencesUpdate): PreferencesUpdate {
  if (!a) return b;
  const notices = new Map((a.notices ?? []).map((n) => [n.key, n]));
  for (const n of b.notices ?? []) notices.set(n.key, n);
  return {
    ...a,
    ...(b.navigationOrder ? { navigationOrder: b.navigationOrder } : {}),
    ...(b.homeShortcuts ? { homeShortcuts: b.homeShortcuts } : {}),
    ...(b.firstStepsDismissed ? { firstStepsDismissed: b.firstStepsDismissed } : {}),
    ...(notices.size ? { notices: [...notices.values()] } : {}),
  };
}

async function flush(): Promise<void> {
  if (flushing) return flushing;
  flushing = (async () => {
    while (backend && queued) {
      const sending = queued;
      queued = null;
      try {
        await backend.save(sending);
      } catch {
        // Offline or the service failed: keep it for the next connection (ADR-0042).
        queued = joinUpdates(sending, queued ?? {});
        emit({ ...state, pending: true });
        return;
      }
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
  readonly dismissNotice?: string;
  readonly restoreNotice?: string;
}): void {
  const updatedAt = clock().toISOString();
  const update: PreferencesUpdate = {
    ...('navigationOrder' in change ? { navigationOrder: { value: change.navigationOrder ?? null, updatedAt } } : {}),
    ...('homeShortcuts' in change ? { homeShortcuts: { value: change.homeShortcuts ?? null, updatedAt } } : {}),
    ...(change.firstStepsDismissed !== undefined ? { firstStepsDismissed: { value: change.firstStepsDismissed, updatedAt } } : {}),
    ...(change.dismissNotice || change.restoreNotice
      ? {
          notices: [
            ...(change.dismissNotice ? [{ key: change.dismissNotice, dismissed: true, updatedAt }] : []),
            ...(change.restoreNotice ? [{ key: change.restoreNotice, dismissed: false, updatedAt }] : []),
          ],
        }
      : {}),
  };
  queued = joinUpdates(queued, update);
  emit({ ...state, preferences: applyUpdate(state.preferences, update), pending: true });
  void flush();
}

/** Reads the service and keeps, per field, what is newer than this tab's (the tab's unsent changes stay on top). */
export async function refreshMemberPreferences(): Promise<void> {
  if (!backend) return;
  const remote = await backend.load();
  const merged = queued ? applyUpdate(remote, queued) : remote;
  emit({ ...state, preferences: applyUpdate(merged, toUpdate(state.preferences)), loaded: true });
  if (queued) void flush();
}

const toUpdate = (p: MemberPreferences): PreferencesUpdate => ({
  ...(p.navigationOrder ? { navigationOrder: p.navigationOrder } : {}),
  ...(p.homeShortcuts ? { homeShortcuts: p.homeShortcuts } : {}),
  ...(p.firstStepsDismissed ? { firstStepsDismissed: p.firstStepsDismissed } : {}),
});

/**
 * Connects the store to the service (the shell does it when the session starts) and sends what waited. `null`
 * disconnects and forgets the preferences (sign out: they belong to the account).
 */
export function configureMemberPreferences(next: PreferencesBackend | null, options: { readonly now?: () => Date } = {}): void {
  backend = next;
  if (options.now) clock = options.now;
  if (!next) {
    queued = null;
    emit({ preferences: EMPTY, pending: false, loaded: false });
    return;
  }
  void refreshMemberPreferences().catch(() => undefined);
}

/** Sends what waited (the shell calls it when the browser is back online). */
export const retryMemberPreferences = (): Promise<void> => flush();
