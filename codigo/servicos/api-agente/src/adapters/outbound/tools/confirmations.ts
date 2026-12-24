import type { ConfirmationSummary } from '../../../domain/pending-action.ts';
import type { Locale } from '../../../domain/message-request.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { findDiaryEntry, findProgressEntry } from './entries.ts';
import { pendingInvites } from './family.ts';
import { MAX_VALUE, amountLabel, dateLabel, dayLabel, joined, mealLabel, measureLabel, numberLabel, textOf, type Params, type TextKey } from './labels.ts';
import { NOT_FOUND, findMember, invalid, isRefusal, reading, targetOf, type Member, type Read, type Refusal } from './reads.ts';
import type { ServiceClient } from './service-client.ts';

type Args = Readonly<Record<string, unknown>>;
type Detail = 'who' | 'effect' | 'data' | 'change';

/** What a confirmation says, by keys of the text catalog. */
interface Card {
  readonly title: TextKey;
  readonly params?: Params;
  /** A key can have several lines: `item` picks one. */
  readonly details: ReadonlyArray<readonly [label: Detail, content: { readonly text: TextKey; readonly item?: number; readonly params?: Params } | string]>;
  readonly confirm?: string;
  readonly irreversible?: boolean;
  readonly target?: ConfirmationSummary['target'];
  /** What the title alone does not say, for the line of a list. */
  readonly note?: string;
  /** The same with the day in full, for the record of actions, which is read for 90 days. */
  readonly recorded?: { readonly params?: Params; readonly note?: string };
}

export interface Described {
  readonly summary: Omit<ConfirmationSummary, 'level'>;
  /** The whole change in one line, for a list of them. */
  readonly line: string;
  readonly record?: string;
}

/** What the card says about an action, read from the services: the model only chose the ids. */
export type Describe = (services: ServiceClient, context: ToolContext, args: Args) => Promise<Described | Refusal>;

/** The titles are questions in the dialogs of the screens. */
const lineOf = (title: TextKey, params: Params | undefined, note: string | undefined, locale: Locale): string =>
  [textOf(title, locale, params).replace(/\?$/, ''), ...(note ? [note] : [])].join(': ').slice(0, MAX_VALUE);

const cardOf = ({ title, params, details, confirm, irreversible, target, note, recorded }: Card, locale: Locale): Described => ({
  summary: {
    titleKey: title,
    ...(params ? { titleParams: params } : {}),
    details: details.map(([label, content]) => ({
      labelKey: `assistant.confirm.label.${label}`,
      value: typeof content === 'string' ? content.slice(0, MAX_VALUE) : textOf(content.text, locale, content.params ?? params, content.item),
    })),
    ...(irreversible ? { consequenceKey: 'assistant.confirm.irreversible' } : {}),
    confirmLabelKey: confirm ?? 'assistant.confirm.confirm',
    ...(target ? { target } : {}),
  },
  line: lineOf(title, params, note, locale),
  ...(recorded ? { record: lineOf(title, recorded.params ?? params, recorded.note ?? note, locale) } : {}),
});

const card =
  (build: (read: Read, args: Args, context: ToolContext) => Promise<Card | Refusal>): Describe =>
  async (services, context, args) => {
    const built = await reading(services, context, (read) => build(read, args, context));
    return isRefusal(built) ? built : cardOf(built, context.locale);
  };

/** A card about one member of the family, who has to be in it now. */
const memberCard = (build: (member: Member, args: Args, context: ToolContext) => Card | Refusal): Describe =>
  card(async (read, args, context) => {
    const member = await findMember(read, args.memberId);
    return isRefusal(member) ? member : build(member, args, context);
  });

const about = ({ memberId, displayName }: Member) => ({ params: { name: displayName }, target: { memberId, displayName } });

const cancelInvite = card(async (read, { inviteId }) => {
  const invite = (await pendingInvites(read)).find((each) => each.inviteId === inviteId);
  if (!invite) return NOT_FOUND;
  const name = invite.invitedName;
  // Of a dependent, only the link goes away: the profile stays.
  if (invite.type === 'link') return { title: 'dependent.cancelLinkTitle', params: { name }, details: [['who', name], ['effect', { text: 'dependent.cancelLinkBody' }]], note: name };
  return { title: 'assistant.confirm.title.cancelInvite', params: { name }, details: [['who', name], ['effect', { text: 'pending.cancelBody' }]] };
});

const removeMember = memberCard((member, _args, context) => {
  if (member.memberId === context.member.memberId) return invalid('To leave the family is another action.');
  const who = ['who', member.displayName] as const;
  if (member.kind === 'dependent') {
    return {
      ...about(member),
      title: 'dependent.removeTitle',
      details: [who, ['effect', { text: 'dependent.removeItems', item: 1 }], ['data', { text: 'dependent.removeItems' }]],
      confirm: 'dependent.removeConfirm',
      irreversible: true,
    };
  }
  return {
    ...about(member),
    title: 'assistant.confirm.title.removeMember',
    details: [who, ['effect', { text: 'adult.removeItems' }], ['data', { text: 'adult.removeItems', item: 1 }], ['data', { text: 'adult.removeItems', item: 2 }]],
    confirm: 'assistant.confirm.removeMember',
    irreversible: true,
  };
});

const changeRole = memberCard((member, { role }, context) => {
  if (member.kind !== 'adult' || member.status !== 'active') return invalid('Only an active adult has a role.');
  if (member.role === role) return invalid('The member already has this role.');
  const who = ['who', member.displayName] as const;
  if (role === 'admin') return { ...about(member), title: 'adult.promoteTitle', details: [who, ['effect', { text: 'adult.promoteBody' }]] };
  if (member.memberId === context.member.memberId) return { title: 'adult.demoteSelfTitle', details: [who, ['effect', { text: 'adult.demoteSelfBody' }]] };
  return { ...about(member), title: 'adult.demoteTitle', details: [who, ['effect', { text: 'adult.demoteBody' }]] };
});

const unlinkAccount = memberCard((member) =>
  member.kind === 'dependent' && member.hasLinkedAccount
    ? { ...about(member), title: 'dependent.unlinkTitle', details: [['who', member.displayName], ['effect', { text: 'dependent.unlinkBody' }]] }
    : invalid('This member is not a dependent with a linked account.'),
);

const convertToAdult = memberCard((member) =>
  member.kind === 'dependent' && member.hasLinkedAccount
    ? {
        ...about(member),
        title: 'dependent.convertTitle',
        details: [['who', member.displayName], ['effect', { text: 'dependent.convertItems' }], ['effect', { text: 'dependent.convertItems', item: 1 }]],
        confirm: 'dependent.convertConfirm',
        irreversible: true,
      }
    : invalid('Only a dependent with a linked account can be converted. The account is linked in the profile, on the Family screen.'),
);

const renameFamily = card(async (read, { name }) => {
  const family = await read<{ name: string }>('family', 'GetFamily');
  const change = `${family.name} → ${String(name)}`;
  return { title: 'family.rename', details: [['change', change]], note: change };
});

/** Made right away when it is alone. In a list, the line says whose name changes. */
const renameMember = memberCard((member, { displayName }) => {
  const change = `${member.displayName} → ${String(displayName)}`;
  return { title: 'adult.editName', details: [['change', change]], note: change, target: { memberId: member.memberId, displayName: member.displayName } };
});

export const leaveFamily = card(async (read, _args, { member }) => {
  const [family, { items }] = await Promise.all([read<{ name: string }>('family', 'GetFamily'), read<{ items: readonly Member[] }>('family', 'ListFamilyMembers')]);
  const others = items.filter((each) => each.kind === 'adult' && each.status === 'active' && each.memberId !== member.memberId);
  // Deleting a family is only done on the screen (RN-IA-LIMITES-006).
  if (others.length === 0) return invalid('The person is the only adult: leaving deletes the family, and that is only done on the Family screen.');
  if (member.role === 'admin' && !others.some(({ role }) => role === 'admin')) return invalid('The person is the only administrator: another adult has to become one first.');
  return {
    title: 'adult.leaveTitle',
    params: { family: family.name },
    details: [['effect', { text: 'adult.leaveItems' }], ['data', { text: 'adult.leaveItems', item: 1 }], ['effect', { text: 'adult.leaveItems', item: 2 }]],
    confirm: 'adult.leave',
  };
});

/** The card says whose it is when it is not of the person of the chat. */
const cardOfSomeone = ({ target }: { readonly target?: Card['target'] }, ...details: Card['details']): Pick<Card, 'details' | 'target' | 'note'> =>
  target ? { details: [['who', target.displayName], ...details], target, note: target.displayName } : { details };

const deleteWorkout = card(async (read, { workoutId }, context) => {
  const { name, memberId } = await read<{ name: string; memberId: string }>('health', 'GetWorkout', { workoutId: String(workoutId) });
  const whose = await targetOf(read, context, memberId);
  if (isRefusal(whose)) return whose;
  return { title: 'workouts.deleteTitle', params: { name }, ...cardOfSomeone(whose, ['effect', { text: 'workouts.deleteWorkoutBody' }]) };
});

const deleteItem = (query: string, id: string, title: TextKey, effect: TextKey): Describe =>
  card(async (read, args) => {
    const { name } = await read<{ name: string }>('nutrition', query, { [id]: String(args[id]) });
    return { title, params: { name: name.slice(0, 120) }, details: [['effect', { text: effect }]] };
  });

const deleteProgressEntry = card(async (read, args, context) => {
  const { locale } = context;
  const [whose, entry] = await Promise.all([targetOf(read, context, String(args.memberId)), findProgressEntry(read, args)]);
  if (isRefusal(whose)) return whose;
  if (isRefusal(entry)) return entry;
  if (entry.isGoalInitial) return invalid('It is the starting value of a goal: it can be corrected, and only goes away with the goal.');
  const { note, ...shown } = cardOfSomeone(whose, ['data', measureLabel(entry, locale)], ['effect', { text: 'progress.deleteBody', params: { value: amountLabel(entry.value, entry, locale) } }]);
  return { title: 'progress.deleteTitle', params: { date: dateLabel(entry.date, context) }, recorded: { params: { date: dayLabel(entry.date, context) } }, ...shown, note: joined(measureLabel(entry, locale), note) };
});

const deleteDiaryEntry = card(async (read, args, context) => {
  const { locale } = context;
  const [whose, entry] = await Promise.all([targetOf(read, context, String(args.memberId)), findDiaryEntry(read, args)]);
  if (isRefusal(whose)) return whose;
  if (isRefusal(entry)) return entry;
  const date = String(args.entryDate);
  const meal = mealLabel(entry.meal, locale);
  const when = joined(meal, dateLabel(date, context));
  const { note, ...shown } = cardOfSomeone(whose, ['data', joined(when, `${numberLabel(entry.values.kcal, locale)} kcal`)]);
  return { title: 'nutrition.deleteNamed', params: { name: entry.name }, ...shown, note: joined(when, note), recorded: { note: joined(meal, dayLabel(date, context), note) } };
});

/** By command. One that needs confirmation cannot be offered without its entry: the catalog refuses to load. */
export const CONFIRMATIONS: Readonly<Record<string, Describe>> = {
  ChangeMemberRole: changeRole,
  ConvertDependentToAdult: convertToAdult,
  DeleteDiaryEntry: deleteDiaryEntry,
  DeleteFood: deleteItem('GetFood', 'foodId', 'nutrition.deleteNamed', 'foods.deleteBody'),
  DeleteProgressEntry: deleteProgressEntry,
  DeleteRecipe: deleteItem('GetRecipe', 'recipeId', 'nutrition.deleteNamed', 'recipes.deleteBodyPlain'),
  DeleteWorkout: deleteWorkout,
  LeaveFamily: leaveFamily,
  RemoveMember: removeMember,
  RenameFamily: renameFamily,
  RevokeInvite: cancelInvite,
  UnlinkAccountFromMember: unlinkAccount,
  UpdateMemberProfile: renameMember,
};
