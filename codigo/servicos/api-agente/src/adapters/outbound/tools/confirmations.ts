import type { ConfirmationSummary } from '../../../domain/pending-action.ts';
import type { Locale } from '../../../domain/message-request.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import type { ServiceOutcome, ServiceClient } from './service-client.ts';
import { TEXTS } from './card-lines.generated.ts';

type Args = Readonly<Record<string, unknown>>;
type Params = Readonly<Record<string, string>>;
export type TextKey = keyof typeof TEXTS;
type Detail = 'who' | 'effect' | 'data' | 'change';

/** What a confirmation says, by keys of the text catalog. */
interface Card {
  readonly title: TextKey;
  readonly params?: Params;
  /** A key can have several lines: `item` picks one. */
  readonly details: ReadonlyArray<readonly [label: Detail, content: { readonly text: TextKey; readonly item?: number } | string]>;
  readonly confirm?: string;
  readonly irreversible?: boolean;
  readonly target?: ConfirmationSummary['target'];
  /** What the title alone does not say, for the line of a list. */
  readonly note?: string;
}

export type Refusal = Exclude<ServiceOutcome, { state: 'ok' }> & { readonly reason?: string };

export interface Described {
  readonly summary: Omit<ConfirmationSummary, 'level'>;
  /** The whole change in one line, for a list of them. */
  readonly line: string;
}

/** What the card says about an action, read from the services: the model only chose the ids. */
export type Describe = (services: ServiceClient, context: ToolContext, args: Args) => Promise<Described | Refusal>;

const NOT_FOUND: Refusal = { state: 'refused', status: 404 };
const invalid = (reason: string): Refusal => ({ state: 'refused', status: 422, reason });

/** Limit of the contract for the value of a line. */
const MAX_VALUE = 200;

export const textOf = (key: TextKey, locale: Locale, params: Params = {}, item = 0): string => {
  const lines: readonly string[] = TEXTS[key][locale];
  return (lines[item] ?? '').replace(/\{(\w+)\}/g, (whole, name: string) => params[name] ?? whole).slice(0, MAX_VALUE);
};

const cardOf = ({ title, params, details, confirm, irreversible, target, note }: Card, locale: Locale): Described => ({
  summary: {
    titleKey: title,
    ...(params ? { titleParams: params } : {}),
    details: details.map(([label, content]) => ({
      labelKey: `assistant.confirm.label.${label}`,
      value: typeof content === 'string' ? content.slice(0, MAX_VALUE) : textOf(content.text, locale, params, content.item),
    })),
    ...(irreversible ? { consequenceKey: 'assistant.confirm.irreversible' } : {}),
    confirmLabelKey: confirm ?? 'assistant.confirm.confirm',
    ...(target ? { target } : {}),
  },
  // The titles are questions in the dialogs of the screens.
  line: [textOf(title, locale, params).replace(/\?$/, ''), ...(note ? [note] : [])].join(': ').slice(0, MAX_VALUE),
});

const card =
  (build: (read: <T>(slug: 'family' | 'health' | 'nutrition', query: string, params?: Params) => Promise<T>, args: Args, context: ToolContext) => Promise<Card | Refusal>): Describe =>
  async (services, context, args) => {
    let refusal: Refusal | undefined;
    const { caller, member, conversationId } = context;
    try {
      const built = await build(
        async <T>(slug: 'family' | 'health' | 'nutrition', query: string, params: Params = {}) => {
          const answer = await services.ask(caller, slug, query, { params: { familyId: member.familyId, ...params }, conversationId });
          if (answer.state === 'ok') return answer.body as T;
          refusal = answer;
          throw new Error(`${query} gave no answer.`);
        },
        args,
        context,
      );
      return 'state' in built ? built : cardOf(built, context.locale);
    } catch (error) {
      if (refusal) return refusal;
      throw error;
    }
  };

interface Member {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: 'adult' | 'dependent';
  readonly role: 'admin' | 'member' | null;
  readonly status: 'pending' | 'active' | 'removed';
  readonly hasLinkedAccount?: boolean;
}

/** A card about one member of the family, who has to be in it now. */
const memberCard = (build: (member: Member, args: Args, context: ToolContext) => Card | Refusal): Describe =>
  card(async (read, args, context) => {
    const { items } = await read<{ items: readonly Member[] }>('family', 'ListFamilyMembers');
    const member = items.find((each) => each.memberId === args.memberId && each.status !== 'removed');
    return member ? build(member, args, context) : NOT_FOUND;
  });

const about = ({ memberId, displayName }: Member) => ({ params: { name: displayName }, target: { memberId, displayName } });

const cancelInvite = card(async (read, { inviteId }) => {
  const { items } = await read<{ items: ReadonlyArray<{ inviteId: string; invitedName: string }> }>('family', 'ListPendingInvites');
  const invite = items.find((each) => each.inviteId === inviteId);
  if (!invite) return NOT_FOUND;
  const name = invite.invitedName;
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

/** A workout belongs to a member: the card says whose it is when it is not of the person of the chat. */
const deleteWorkout = card(async (read, { workoutId }, context) => {
  const { name, memberId } = await read<{ name: string; memberId: string }>('health', 'GetWorkout', { workoutId: String(workoutId) });
  const effect = ['effect', { text: 'workouts.deleteWorkoutBody' }] as const;
  if (memberId === context.member.memberId) return { title: 'workouts.deleteTitle', params: { name }, details: [effect] };
  const { items } = await read<{ items: readonly Member[] }>('family', 'ListFamilyMembers');
  const owner = items.find((each) => each.memberId === memberId && each.status !== 'removed');
  if (!owner) return NOT_FOUND;
  const { displayName } = owner;
  return { title: 'workouts.deleteTitle', params: { name }, details: [['who', displayName], effect], target: { memberId, displayName }, note: displayName };
});

const deleteItem = (query: string, id: string, title: TextKey, effect: TextKey): Describe =>
  card(async (read, args) => {
    const { name } = await read<{ name: string }>('nutrition', query, { [id]: String(args[id]) });
    return { title, params: { name: name.slice(0, 120) }, details: [['effect', { text: effect }]] };
  });

/** By command. One that needs confirmation cannot be offered without its entry: the catalog refuses to load. */
export const CONFIRMATIONS: Readonly<Record<string, Describe>> = {
  ChangeMemberRole: changeRole,
  ConvertDependentToAdult: convertToAdult,
  DeleteFood: deleteItem('GetFood', 'foodId', 'nutrition.deleteNamed', 'foods.deleteBody'),
  DeleteRecipe: deleteItem('GetRecipe', 'recipeId', 'nutrition.deleteNamed', 'recipes.deleteBodyPlain'),
  DeleteWorkout: deleteWorkout,
  LeaveFamily: leaveFamily,
  RemoveMember: removeMember,
  RenameFamily: renameFamily,
  RevokeInvite: cancelInvite,
  UnlinkAccountFromMember: unlinkAccount,
  UpdateMemberProfile: renameMember,
};
