import type { Locale } from '../../../domain/message-request.ts';
import { localDate } from '../../../domain/local-date.ts';
import {
  MAX_SHORTCUTS,
  orderAfter,
  shortcutsAfter,
  shownOrder,
  shownShortcuts,
  type DestinationId,
  type ShortcutChange,
  type ShortcutId,
} from '../../../domain/navigation.ts';
import { IMPERIAL, INTERNATIONAL, unitsOf, type UnitChoice } from '../../../domain/units.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { shareInviteButton } from './device-actions.ts';
import { dayLabel, joined, textOf, type TextKey } from './labels.ts';
import { findMember, invalid, isRefusal, type Read } from './reads.ts';
import type { DescribeDirect, DirectCommand } from './results.ts';

export interface PendingInvite {
  readonly inviteId: string;
  readonly type: 'join' | 'link';
  readonly targetMemberId: string;
  readonly invitedName: string;
  readonly state: 'open' | 'expired';
}

export const pendingInvites = async (read: Read): Promise<readonly PendingInvite[]> => (await read<{ items: readonly PendingInvite[] }>('family', 'ListPendingInvites')).items;

/** The card says until when the link works, which only the answer of the service knows, and has the button to share it. */
const inviteCommand = (title: TextKey, name: string, { locale, today, caller }: ToolContext, kind?: TextKey): DirectCommand => ({
  title,
  value: name,
  result: { title: `${textOf('pending.invite', locale)}: ${name}`, link: { destination: 'family' } },
  completed: (made) => {
    const { inviteId, expiresAt } = made as { readonly inviteId: string; readonly expiresAt: string };
    const date = dayLabel(localDate(new Date(expiresAt), caller.timeZone), { locale, today });
    return { meta: joined(kind && textOf(kind, locale), textOf('pending.validUntil', locale, { date })), shown: [shareInviteButton(inviteId)] };
  },
});

const createInvite: DescribeDirect = ({ invitedName }, context) => inviteCommand('assistant.suggestion.invite', String(invitedName), context);

const STILL_VALID = 'The invite of this person is still valid: share the same link again instead.';

const renewInvite: DescribeDirect = async ({ memberId }, context, read) => {
  const [member, invites] = await Promise.all([findMember(read, memberId), pendingInvites(read)]);
  if (isRefusal(member)) return member;
  if (member.kind === 'dependent') return invalid('The invite of a dependent links an account: create a new link invite instead.');
  if (invites.some(({ targetMemberId, state }) => targetMemberId === memberId && state === 'open')) return invalid(STILL_VALID);
  return inviteCommand('pending.renew', member.displayName, context);
};

const linkInvite: DescribeDirect = async ({ memberId }, context, read) => {
  const [member, invites] = await Promise.all([findMember(read, memberId), pendingInvites(read)]);
  if (isRefusal(member)) return member;
  if (member.kind !== 'dependent') return invalid('Only a dependent has an account to link.');
  const previous = invites.find(({ targetMemberId }) => targetMemberId === memberId);
  // The service would replace it, and the link the person already sent would stop working without anyone asking for it.
  if (previous?.state === 'open') return invalid(STILL_VALID);
  return inviteCommand(previous ? 'dependent.renewLink' : 'dependent.shareLink', member.displayName, context, 'dependent.linkPending');
};

const UNIT_LABELS: Readonly<Record<keyof UnitChoice, TextKey>> = {
  bodyWeight: 'preferences.unitsBodyWeight',
  bodyMeasures: 'preferences.unitsBodyMeasures',
  trainingLoad: 'preferences.unitsTrainingLoad',
  food: 'preferences.unitsFood',
};
const UNIT_NAMES = Object.keys(UNIT_LABELS) as ReadonlyArray<keyof UnitChoice>;
const FOOD_UNITS: Readonly<Record<string, string>> = { metric: 'g, ml', us: 'oz, fl oz' };

const LANGUAGES: Readonly<Record<string, TextKey>> = { 'en-US': 'preferences.languageEnglish', 'pt-BR': 'preferences.languagePortuguese', system: 'preferences.languageSystem' };

const isSame = (one: UnitChoice, other: UnitChoice): boolean => UNIT_NAMES.every((name) => one[name] === other[name]);

/** Every unit at once has the name of its system on the screen; otherwise, each one that was asked for. */
const unitChanges = (asked: Partial<UnitChoice>, after: UnitChoice, locale: Locale): Changed[] => {
  const isWhole = UNIT_NAMES.every((name) => asked[name]);
  const system = isSame(after, INTERNATIONAL) ? 'preferences.unitsInternational' : isSame(after, IMPERIAL) ? 'preferences.unitsImperial' : undefined;
  if (isWhole && system) return [{ name: 'preferences.units', text: textOf(system, locale) }];
  return UNIT_NAMES.flatMap((name) => (asked[name] ? [{ name: UNIT_LABELS[name], text: FOOD_UNITS[asked[name]] ?? asked[name] }] : []));
};

/** The same names of the navigation of the app (RN-APP-NAV-001). */
const PLACES: Readonly<Record<DestinationId | ShortcutId, TextKey>> = {
  home: 'nav.home',
  nutrition: 'nav.menu',
  'nutrition/diary': 'nav.diary',
  'nutrition/menu': 'nav.menuSection',
  'nutrition/recipes': 'nav.recipes',
  'nutrition/foods': 'nav.foods',
  health: 'nav.workouts',
  'health/workouts': 'nav.workoutsSection',
  'health/goals': 'nav.goals',
  'health/measurements': 'nav.measurements',
  assistant: 'nav.assistant',
  family: 'nav.family',
  tasks: 'tasks.title',
  calendar: 'calendar.title',
};
const placesLabel = (places: ReadonlyArray<DestinationId | ShortcutId>, locale: Locale): string => places.map((id) => textOf(PLACES[id], locale)).join(', ') || '0';

type Asked = { readonly units: Partial<UnitChoice>; readonly shortcuts: Readonly<Required<ShortcutChange>> };

/**
 * By request, what was asked for so far. The command takes the four units at once, and the whole list of shortcuts, and
 * the calls of a round run together: without what the other calls ask for, the last to arrive would undo them.
 */
const askedSoFar = new WeakMap<ToolContext, Asked>();

/** Of two calls that disagree, the last one is what the person wants: a shortcut added and then taken out stays out. */
const withAsked = (context: ToolContext, units: Partial<UnitChoice>, { add = [], remove = [], first = [] }: ShortcutChange, restoresShortcuts: boolean): void => {
  const before = askedSoFar.get(context);
  const shortcuts = restoresShortcuts ? undefined : before?.shortcuts;
  const without = (ids: readonly ShortcutId[] = [], undone: readonly ShortcutId[]) => ids.filter((id) => !undone.includes(id));
  askedSoFar.set(context, {
    units: { ...before?.units, ...units },
    shortcuts: { add: [...without(shortcuts?.add, remove), ...add], remove: [...without(shortcuts?.remove, add), ...remove], first: [...without(shortcuts?.first, remove), ...first] },
  });
};

interface Preferences {
  readonly units?: { readonly value: UnitChoice | null };
  readonly navigationOrder?: { readonly value: readonly string[] | null };
  readonly homeShortcuts?: { readonly value: readonly string[] | null };
}

/** A change of the card: what it is, and how it became. */
interface Changed {
  readonly name: TextKey;
  readonly text: string;
}

/** Always of the person of the chat: a preference is of the account (RN-IDF-MEMBRO-018, RN-APP-NAV-013, RN-INI-ATALHO-002). */
const updatePreferences: DescribeDirect = async (args, context, read) => {
  const { locale, caller, member } = context;
  const language = args.language as string | undefined;
  const units = Object.fromEntries(UNIT_NAMES.flatMap((name) => (args[name] ? [[name, args[name]]] : []))) as Partial<UnitChoice>;
  const shortcuts: ShortcutChange = { add: args.addShortcuts, remove: args.removeShortcuts, first: args.firstShortcuts } as ShortcutChange;
  const order = args.navigationOrder as readonly string[] | undefined;
  const restored = (args.restoreDefault ?? []) as readonly string[];
  const changesUnits = Object.keys(units).length > 0;
  const editsShortcuts = Boolean(shortcuts.add ?? shortcuts.remove ?? shortcuts.first);
  const restoresShortcuts = restored.includes('homeShortcuts');
  const restoresOrder = restored.includes('navigationOrder');
  if (!language && !changesUnits && !order && !editsShortcuts && restored.length === 0) return invalid('Say what changes: the language, at least one unit, the order of the navigation or the shortcuts of Home.');
  // The app would send the language of the Settings back (ADR-0082 §4).
  if (language && caller.platform === 'ios') return invalid('On the iPhone, the language of the app only changes in Settings > My Family Pal > Language. Nothing was changed.');
  if (order?.includes('home') && order[0] !== 'home') return invalid('Home is always the first destination. Nothing was changed: offer the second place.');
  if ((order && restoresOrder) || (editsShortcuts && restoresShortcuts)) return invalid('Either change it or restore its default, not both.');
  if ((editsShortcuts || restoresShortcuts) && member.role === 'dependent') return invalid('The Home of this person has no shortcuts. Nothing was changed: offer to change the order of the navigation.');

  withAsked(context, units, shortcuts, restoresShortcuts);
  const updatedAt = new Date().toISOString();
  const readsFirst = changesUnits || order !== undefined || editsShortcuts || restoresShortcuts;
  const current = readsFirst ? await read<Preferences>('family', 'GetMyPreferences') : {};
  const asked = askedSoFar.get(context);
  const body: Record<string, { readonly value: unknown; readonly updatedAt: string }> = {};
  const changes: Changed[] = [];
  const places: Changed[] = [];

  if (language) {
    body.language = { value: language === 'system' ? null : language, updatedAt };
    changes.push({ name: 'preferences.language', text: textOf(LANGUAGES[language] ?? 'preferences.languageSystem', locale) });
  }
  if (changesUnits) {
    // One field for the four units (ADR-0082 §1): the ones nobody asked for stay as the person has them.
    const after: UnitChoice = { ...unitsOf(current.units?.value ?? undefined, locale), ...asked?.units };
    body.units = { value: after, updatedAt };
    changes.push(...unitChanges(units, after, locale));
  }
  const orderNow = restoresOrder ? orderAfter(null) : orderAfter(current.navigationOrder?.value, order);
  if (order || restoresOrder) {
    body.navigationOrder = { value: restoresOrder ? null : orderNow, updatedAt };
    places.push({ name: 'navigation.customize', text: placesLabel(shownOrder(orderNow), locale) });
  }
  if (editsShortcuts || restoresShortcuts) {
    const now = shownShortcuts(restoresShortcuts ? null : current.homeShortcuts?.value, orderAfter(current.navigationOrder?.value));
    const after = restoresShortcuts ? now : shortcutsAfter(now, asked?.shortcuts ?? shortcuts);
    if (after.length > MAX_SHORTCUTS) return invalid(`Home has at most ${MAX_SHORTCUTS} shortcuts, and it has ${placesLabel(now, locale)}. Nothing was changed: tell the person which ones are there and ask which one goes out.`);
    body.homeShortcuts = { value: restoresShortcuts ? null : after, updatedAt };
    places.push({ name: 'navigation.homeShortcutsTitle', text: placesLabel(after, locale) });
  }

  const [only] = places;
  const alone = only && changes.length === 0 && places.length === 1 ? only : undefined;
  const title: TextKey = alone?.name ?? 'preferences.title';
  const value = alone?.text ?? joined(...[...changes, ...places].map(({ name, text }) => `${textOf(name, locale)}: ${text}`));
  return {
    title,
    value,
    body,
    result: { title: textOf(title, locale), meta: value, link: { destination: changes.length === 0 ? 'family.navigation' : 'family.preferences' } },
    ...(places.length > 0 ? { data: Object.fromEntries(places.map(({ name, text }) => [name === 'navigation.customize' ? 'navigationOrder' : 'homeShortcuts', text === '0' ? 'none: this area is no longer on Home' : text])) } : {}),
  };
};

/** Invites and preferences, for `RESULTS`. */
export const FAMILY_RESULTS: Readonly<Record<string, DescribeDirect>> = {
  CreateAccountLinkInvite: linkInvite,
  CreateInvite: createInvite,
  RenewInvite: renewInvite,
  UpdateMyPreferences: updatePreferences,
};
