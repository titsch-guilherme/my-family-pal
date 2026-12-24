import type { Locale } from '../../../domain/message-request.ts';
import { localDate } from '../../../domain/local-date.ts';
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

interface Units {
  readonly bodyWeight: 'kg' | 'lb';
  readonly bodyMeasures: 'cm' | 'in';
  readonly trainingLoad: 'kg' | 'lb';
  readonly food: 'metric' | 'us';
}

const INTERNATIONAL: Units = { bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'kg', food: 'metric' };
const IMPERIAL: Units = { bodyWeight: 'lb', bodyMeasures: 'in', trainingLoad: 'lb', food: 'us' };

const UNIT_LABELS: Readonly<Record<keyof Units, TextKey>> = {
  bodyWeight: 'preferences.unitsBodyWeight',
  bodyMeasures: 'preferences.unitsBodyMeasures',
  trainingLoad: 'preferences.unitsTrainingLoad',
  food: 'preferences.unitsFood',
};
const UNIT_NAMES = Object.keys(UNIT_LABELS) as ReadonlyArray<keyof Units>;
const FOOD_UNITS: Readonly<Record<string, string>> = { metric: 'g, ml', us: 'oz, fl oz' };

const LANGUAGES: Readonly<Record<string, TextKey>> = { 'en-US': 'preferences.languageEnglish', 'pt-BR': 'preferences.languagePortuguese', system: 'preferences.languageSystem' };

const isSame = (one: Units, other: Units): boolean => UNIT_NAMES.every((name) => one[name] === other[name]);

/** Every unit at once has the name of its system on the screen; otherwise, each one that was asked for. */
const unitsLabel = (asked: Partial<Units>, after: Units, locale: Locale): string => {
  const isWhole = UNIT_NAMES.every((name) => asked[name]);
  const system = isSame(after, INTERNATIONAL) ? 'preferences.unitsInternational' : isSame(after, IMPERIAL) ? 'preferences.unitsImperial' : undefined;
  if (isWhole && system) return `${textOf('preferences.units', locale)}: ${textOf(system, locale)}`;
  return joined(...UNIT_NAMES.map((name) => asked[name] && `${textOf(UNIT_LABELS[name], locale)}: ${FOOD_UNITS[asked[name]] ?? asked[name]}`));
};

/**
 * By request, the units asked for so far. The command takes the four at once and the calls of a round run together:
 * without the ones of the other calls, the last to arrive would undo them.
 */
const askedSoFar = new WeakMap<ToolContext, Partial<Units>>();

/** Always of the person of the chat: a preference is of the account (RN-IDF-MEMBRO-018). */
const updatePreferences: DescribeDirect = async (args, context, read) => {
  const { locale, caller } = context;
  const language = args.language as string | undefined;
  const asked = Object.fromEntries(UNIT_NAMES.flatMap((name) => (args[name] ? [[name, args[name]]] : []))) as Partial<Units>;
  const changesUnits = Object.keys(asked).length > 0;
  if (!language && !changesUnits) return invalid('Say the language, or at least one unit.');
  // The app would send the language of the Settings back (ADR-0082 §4).
  if (language && caller.platform === 'ios') return invalid('On the iPhone, the language of the app only changes in Settings > My Family Pal > Language. Nothing was changed.');
  askedSoFar.set(context, { ...askedSoFar.get(context), ...asked });
  const updatedAt = new Date().toISOString();
  // One field for the four units (ADR-0082 §1): the ones nobody asked for stay as the person has them.
  const current = changesUnits ? (await read<{ units?: { value: Units | null } }>('family', 'GetMyPreferences')).units?.value : undefined;
  const units: Units = { ...(current ?? (locale === 'en-US' ? IMPERIAL : INTERNATIONAL)), ...askedSoFar.get(context) };
  const value = joined(
    language && `${textOf('preferences.language', locale)}: ${textOf(LANGUAGES[language] ?? 'preferences.languageSystem', locale)}`,
    changesUnits ? unitsLabel(asked, units, locale) : undefined,
  );
  return {
    title: 'preferences.title',
    value,
    body: { ...(language ? { language: { value: language === 'system' ? null : language, updatedAt } } : {}), ...(changesUnits ? { units: { value: units, updatedAt } } : {}) },
    result: { title: textOf('preferences.title', locale), meta: value, link: { destination: 'family.preferences' } },
  };
};

/** Invites and preferences, for `RESULTS`. */
export const FAMILY_RESULTS: Readonly<Record<string, DescribeDirect>> = {
  CreateAccountLinkInvite: linkInvite,
  CreateInvite: createInvite,
  RenewInvite: renewInvite,
  UpdateMyPreferences: updatePreferences,
};
