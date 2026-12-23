import type { ConfirmationSummary } from '../../../domain/pending-action.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import type { ServiceOutcome, ServiceClient } from './service-client.ts';

type Args = Readonly<Record<string, unknown>>;
type Refusal = Exclude<ServiceOutcome, { state: 'ok' }>;

/** What the card says about an action, read from the services: the model only chose the ids. */
export type Describe = (services: ServiceClient, context: ToolContext, args: Args) => Promise<{ readonly summary: Omit<ConfirmationSummary, 'level'> } | Refusal>;

const NOT_FOUND = { state: 'refused', status: 404 } as const;
const INVALID = { state: 'refused', status: 422 } as const;

const who = (value: string) => [{ labelKey: 'assistant.confirm.label.who', value }];

const familyItems = async <T>(services: ServiceClient, { caller, member, conversationId }: ToolContext, query: string, list: string): Promise<readonly T[] | Refusal> => {
  const answer = await services.ask(caller, 'family', query, { params: { familyId: member.familyId }, conversationId });
  return answer.state === 'ok' ? ((answer.body as Record<string, readonly T[]>)[list] ?? []) : answer;
};

const cancelInvite: Describe = async (services, context, { inviteId }) => {
  const invites = await familyItems<{ inviteId: string; invitedName: string }>(services, context, 'ListPendingInvites', 'items');
  if ('state' in invites) return invites;
  const invite = invites.find((each) => each.inviteId === inviteId);
  if (!invite) return NOT_FOUND;
  const name = invite.invitedName;
  return { summary: { titleKey: 'assistant.confirm.title.cancelInvite', titleParams: { name }, details: who(name), confirmLabelKey: 'assistant.confirm.confirm' } };
};

const removeMember: Describe = async (services, context, { memberId }) => {
  // Leaving the family is another action, with other consequences.
  if (memberId === context.member.memberId) return INVALID;
  const members = await familyItems<{ memberId: string; displayName: string; status: string }>(services, context, 'ListFamilyMembers', 'items');
  if ('state' in members) return members;
  const member = members.find((each) => each.memberId === memberId && each.status !== 'removed');
  if (!member) return NOT_FOUND;
  const name = member.displayName;
  return {
    summary: {
      titleKey: 'assistant.confirm.title.removeMember',
      titleParams: { name },
      details: who(name),
      consequenceKey: 'assistant.confirm.irreversible',
      confirmLabelKey: 'assistant.confirm.removeMember',
      target: { memberId: member.memberId, displayName: name },
    },
  };
};

/** By command. One without its entry cannot be offered: the catalog refuses to load. */
export const CONFIRMATIONS: Readonly<Record<string, Describe>> = { RevokeInvite: cancelInvite, RemoveMember: removeMember };
