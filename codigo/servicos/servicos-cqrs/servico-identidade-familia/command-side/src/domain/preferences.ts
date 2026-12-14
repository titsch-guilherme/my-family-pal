// Preferences of the account owner (ADR-0070, DEC-311): navigation order (RN-APP-NAV-013), Home shortcuts
// (RN-INI-ATALHO-002), first steps dismissed (RN-INI-PASSOS-003) and dismissed Home notices (RN-INI-RESUMO-010).
// They follow the ADR-0042 preference pattern: the device applies them at once and sends them later, so the latest
// change wins, field by field, by the time the device recorded it.

export interface Timed<T> {
  readonly value: T;
  readonly updatedAt: string;
}

/** One notice key: `dismissed=false` keeps the time the dismissal was undone, so an older dismissal cannot return. */
export interface NoticeState {
  readonly key: string;
  readonly dismissed: boolean;
  readonly updatedAt: string;
}

export interface MemberPreferences {
  readonly navigationOrder?: Timed<ReadonlyArray<string> | null> | undefined;
  readonly homeShortcuts?: Timed<ReadonlyArray<string> | null> | undefined;
  readonly firstStepsDismissed?: Timed<boolean> | undefined;
  readonly notices?: ReadonlyArray<NoticeState> | undefined;
}

export interface PreferencesUpdate {
  readonly navigationOrder?: Timed<ReadonlyArray<string> | null> | undefined;
  readonly homeShortcuts?: Timed<ReadonlyArray<string> | null> | undefined;
  readonly firstStepsDismissed?: Timed<boolean> | undefined;
  readonly notices?: ReadonlyArray<NoticeState> | undefined;
}

export type PreferenceField = 'navigationOrder' | 'homeShortcuts' | 'firstStepsDismissed' | 'dismissedNotices';

/** Notice keys kept per account (the most recent changes). */
export const MAX_NOTICE_KEYS = 50;

const time = (iso: string): number => {
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? 0 : ms;
};

/** `incoming` replaces `current` only when it is newer; a tie keeps what is stored (the request is a retry). */
const newer = <T>(current: Timed<T> | undefined, incoming: Timed<T> | undefined): incoming is Timed<T> =>
  !!incoming && (!current || time(incoming.updatedAt) > time(current.updatedAt));

/**
 * Applies an update to the stored preferences: the latest wins per field and, for notices, per key. Returns the new
 * preferences and the fields that actually changed (empty: nothing to store, no event).
 */
export const mergePreferences = (
  current: MemberPreferences | undefined,
  update: PreferencesUpdate,
): { readonly preferences: MemberPreferences; readonly changed: ReadonlyArray<PreferenceField> } => {
  const base = current ?? {};
  const changed: PreferenceField[] = [];
  let next: MemberPreferences = base;

  for (const field of ['navigationOrder', 'homeShortcuts', 'firstStepsDismissed'] as const) {
    const incoming = update[field] as Timed<unknown> | undefined;
    if (newer(base[field] as Timed<unknown> | undefined, incoming)) {
      next = { ...next, [field]: { value: incoming.value, updatedAt: incoming.updatedAt } };
      changed.push(field);
    }
  }

  if (update.notices?.length) {
    const byKey = new Map((base.notices ?? []).map((notice) => [notice.key, notice]));
    let noticesChanged = false;
    for (const notice of update.notices) {
      const stored = byKey.get(notice.key);
      if (!stored || time(notice.updatedAt) > time(stored.updatedAt)) {
        if (!stored || stored.dismissed !== notice.dismissed) noticesChanged = true;
        byKey.set(notice.key, { key: notice.key, dismissed: notice.dismissed, updatedAt: notice.updatedAt });
      }
    }
    if (noticesChanged) {
      const kept = [...byKey.values()]
        .sort((a, b) => time(b.updatedAt) - time(a.updatedAt) || a.key.localeCompare(b.key))
        .slice(0, MAX_NOTICE_KEYS);
      next = { ...next, notices: kept };
      changed.push('dismissedNotices');
    }
  }

  return { preferences: next, changed };
};

/** The shape of QRY-GetMyPreferences: notices as the list of dismissed keys, most recent first. */
export const preferencesView = (preferences: MemberPreferences | undefined) => {
  const p = preferences ?? {};
  return {
    ...(p.navigationOrder ? { navigationOrder: { value: p.navigationOrder.value, updatedAt: p.navigationOrder.updatedAt } } : {}),
    ...(p.homeShortcuts ? { homeShortcuts: { value: p.homeShortcuts.value, updatedAt: p.homeShortcuts.updatedAt } } : {}),
    ...(p.firstStepsDismissed
      ? { firstStepsDismissed: { value: p.firstStepsDismissed.value, updatedAt: p.firstStepsDismissed.updatedAt } }
      : {}),
    dismissedNotices: (p.notices ?? [])
      .filter((notice) => notice.dismissed)
      .map((notice) => ({ key: notice.key, dismissedAt: notice.updatedAt })),
  };
};
