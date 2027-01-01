// Preferences of the account owner (ADR-0070, DEC-311): navigation order (RN-APP-NAV-013), Home shortcuts
// (RN-INI-ATALHO-002), first steps dismissed (RN-INI-PASSOS-003), dismissed Home notices (RN-INI-RESUMO-010) and, since
// ADR-0082, the app language (RN-IDF-MEMBRO-015) and the units of measure (RN-IDF-MEMBRO-017, -018), and the rest end
// sound (RF-SAU-EXECUCAO-014, RN-SAU-EXECUCAO-013).
// Since module 07 r11, also the best streak of the Home (RN-INI-PAINEL-009), the one field where the largest value stays.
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

/** `null`: the system language (RN-IDF-MEMBRO-015). */
export type AppLanguage = 'en-US' | 'pt-BR';

/**
 * One unit per group (RN-IDF-MEMBRO-017). One field on purpose: the simple mode changes the four groups together, so two
 * devices cannot leave a mix nobody chose (ADR-0082 §1). Values stay in SI everywhere else (RNF-I18N-008).
 */
export interface UnitChoice {
  readonly bodyWeight: 'kg' | 'lb';
  readonly bodyMeasures: 'cm' | 'in';
  readonly trainingLoad: 'kg' | 'lb';
  readonly food: 'metric' | 'us';
}

/** Sound at the end of a rest (RN-SAU-EXECUCAO-013). `null`: the default, `classic`. */
export type RestSound = 'classic' | 'low';

export interface MemberPreferences {
  readonly navigationOrder?: Timed<ReadonlyArray<string> | null> | undefined;
  readonly homeShortcuts?: Timed<ReadonlyArray<string> | null> | undefined;
  readonly firstStepsDismissed?: Timed<boolean> | undefined;
  readonly language?: Timed<AppLanguage | null> | undefined;
  readonly units?: Timed<UnitChoice | null> | undefined;
  readonly restSound?: Timed<RestSound | null> | undefined;
  readonly homeBestStreak?: Timed<number> | undefined;
  readonly notices?: ReadonlyArray<NoticeState> | undefined;
}

export interface PreferencesUpdate {
  readonly navigationOrder?: Timed<ReadonlyArray<string> | null> | undefined;
  readonly homeShortcuts?: Timed<ReadonlyArray<string> | null> | undefined;
  readonly firstStepsDismissed?: Timed<boolean> | undefined;
  readonly language?: Timed<AppLanguage | null> | undefined;
  readonly units?: Timed<UnitChoice | null> | undefined;
  readonly restSound?: Timed<RestSound | null> | undefined;
  readonly homeBestStreak?: Timed<number> | undefined;
  readonly notices?: ReadonlyArray<NoticeState> | undefined;
}

/** The fields where the latest change wins (notices are kept per key, and the best streak by its value). */
export const TIMED_FIELDS = ['navigationOrder', 'homeShortcuts', 'firstStepsDismissed', 'language', 'units', 'restSound'] as const;

export type PreferenceField = (typeof TIMED_FIELDS)[number] | 'homeBestStreak' | 'dismissedNotices';

/** Notice keys kept per account (the most recent changes). */
export const MAX_NOTICE_KEYS = 50;

const time = (iso: string): number => {
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? 0 : ms;
};

/** `incoming` replaces `current` only when it is newer; a tie keeps what is stored (the request is a retry). */
const newer = <T>(current: Timed<T> | undefined, incoming: Timed<T> | undefined): incoming is Timed<T> =>
  !!incoming && (!current || time(incoming.updatedAt) > time(current.updatedAt));

/** Destinations of the web-app after Home, which is always the first, in the default order (RN-APP-NAV-001, `@mfp/web-navigation`). */
const DEFAULT_ORDER: ReadonlyArray<string> = ['nutrition', 'health', 'assistant', 'family', 'tasks', 'calendar'];
/** With more than five destinations the bar shows Home, three others and "Mais" (RN-APP-NAV-002). */
const OTHERS_IN_BAR = 3;

const LIMITS = { navigationOrder: 20, homeShortcuts: 4 } as const;

const HOME = 'home';

/** The order the web-app shows: the chosen one, then what it does not name. */
const shownOrder = (preferences: MemberPreferences): ReadonlyArray<string> => [...new Set([...(preferences.navigationOrder?.value ?? []), ...DEFAULT_ORDER])];

/** The shortcuts the web-app shows: the chosen ones or, without a choice, the destinations in "Mais" (RN-INI-ATALHO-003). */
const shownShortcuts = (preferences: MemberPreferences): ReadonlyArray<string> =>
  preferences.homeShortcuts?.value ?? shownOrder(preferences).filter((id) => id !== HOME).slice(OTHERS_IN_BAR);

/**
 * A list an app saved, with the destinations it does not have put back, each in the place it had (DEC-1268). What the
 * person has just chosen always fits: of the others, only those the limit still takes.
 */
const keepingMissing = (shown: ReadonlyArray<string>, saved: ReadonlyArray<string>, missing: ReadonlyArray<string>, limit: number): ReadonlyArray<string> => {
  const list = [...saved];
  // The web-app and the iPhone leave Home out of the order; the Android app may send it.
  const shift = Number(saved.includes(HOME)) - Number(shown.includes(HOME));
  shown.forEach((id, place) => {
    if (missing.includes(id) && !list.includes(id) && list.length < limit) list.splice(Math.max(0, place + shift), 0, id);
  });
  return list;
};

/**
 * What an app without the `missing` destinations meant with its update: it removes only what it shows. Back to the
 * default (`null`) is the default of every device.
 */
export const fromAppWithout = (missing: ReadonlyArray<string>, current: MemberPreferences | undefined, update: PreferencesUpdate): PreferencesUpdate => {
  if (missing.length === 0) return update;
  const kept = (field: keyof typeof LIMITS, shown: (preferences: MemberPreferences) => ReadonlyArray<string>) => {
    const saved = update[field];
    return saved?.value ? { [field]: { ...saved, value: keepingMissing(shown(current ?? {}), saved.value, missing, LIMITS[field]) } } : {};
  };
  return { ...update, ...kept('navigationOrder', shownOrder), ...kept('homeShortcuts', shownShortcuts) };
};

/**
 * Applies an update to the stored preferences: the latest wins per field and, for notices, per key; of two best streaks
 * the largest stays, whichever device sent it last (INI-P-21). Returns the new
 * preferences and the fields that actually changed (empty: nothing to store, no event).
 */
export const mergePreferences = (
  current: MemberPreferences | undefined,
  update: PreferencesUpdate,
): { readonly preferences: MemberPreferences; readonly changed: ReadonlyArray<PreferenceField> } => {
  const base = current ?? {};
  const changed: PreferenceField[] = [];
  let next: MemberPreferences = base;

  for (const field of TIMED_FIELDS) {
    const incoming = update[field] as Timed<unknown> | undefined;
    if (newer(base[field] as Timed<unknown> | undefined, incoming)) {
      next = { ...next, [field]: { value: incoming.value, updatedAt: incoming.updatedAt } };
      changed.push(field);
    }
  }

  const streak = update.homeBestStreak;
  if (streak && streak.value > (base.homeBestStreak?.value ?? 0)) {
    next = { ...next, homeBestStreak: { value: streak.value, updatedAt: streak.updatedAt } };
    changed.push('homeBestStreak');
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
    ...(p.language ? { language: { value: p.language.value, updatedAt: p.language.updatedAt } } : {}),
    ...(p.units ? { units: { value: p.units.value, updatedAt: p.units.updatedAt } } : {}),
    ...(p.restSound ? { restSound: { value: p.restSound.value, updatedAt: p.restSound.updatedAt } } : {}),
    ...(p.homeBestStreak ? { homeBestStreak: { value: p.homeBestStreak.value, updatedAt: p.homeBestStreak.updatedAt } } : {}),
    dismissedNotices: (p.notices ?? [])
      .filter((notice) => notice.dismissed)
      .map((notice) => ({ key: notice.key, dismissedAt: notice.updatedAt })),
  };
};
