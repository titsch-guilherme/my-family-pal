import type { ToolContext, ToolOutcome } from '../../../ports/tools.ts';
import type { ServiceClient, ServiceOutcome } from './service-client.ts';

export type Refusal = Exclude<ServiceOutcome, { state: 'ok' }> & { readonly reason?: string };

export const NOT_FOUND: Refusal = { state: 'refused', status: 404 };
/** The service would refuse it only after the touch: the person hears it now, without a card (RF-IA-CONVERSA-007). */
export const NOT_ALLOWED: Refusal = { state: 'refused', status: 403 };
export const invalid = (reason: string): Refusal => ({ state: 'refused', status: 422, reason });

/** Why: what was found before asking the service, or the code it answered with. Apart, because the MCP server has the message of the service to show. */
const whyOf = (answer: Extract<ServiceOutcome, { state: 'refused' }> | Refusal): { readonly reason?: string; readonly code?: string } => ({
  ...('reason' in answer && answer.reason ? { reason: answer.reason } : {}),
  ...('code' in answer && answer.code ? { code: answer.code } : {}),
});

export const outcomeOf = (answer: ServiceOutcome | Refusal): ToolOutcome => {
  if (answer.state === 'ok') return { state: 'ok', result: answer.body };
  if (answer.state === 'failed') return { state: 'failed' };
  if (answer.status === 401 || answer.status === 403) return { state: 'denied' };
  if (answer.status === 404) return { state: 'not_found', ...whyOf(answer) };
  return { state: 'rejected', ...whyOf(answer) };
};

/** A query of the family of the person, with their permissions. */
export type Read = <T>(slug: 'family' | 'health' | 'nutrition', query: string, params?: Readonly<Record<string, string>>) => Promise<T>;

/** Of the account, whatever its family: the contract takes no `familyId`. */
const OF_THE_ACCOUNT = new Set(['GetMyPreferences']);

/** What a card names is in the language of the app: without it, an item of the base catalog comes with its English name (DEC-347). */
const NAMED_BY_LANGUAGE = new Set(['GetFood']);

/** A read that was refused. */
class ReadRefused extends Error {
  readonly answer: Refusal;

  constructor(query: string, answer: Refusal) {
    super(`${query} gave no answer.`);
    this.answer = answer;
  }
}

/** Reads something by an id of the model, which may be made up: that comes back as undefined, for the refusal to say which. */
export const ifFound = async <T>(asked: Promise<T>): Promise<T | undefined> => {
  try {
    return await asked;
  } catch (error) {
    if (error instanceof ReadRefused && error.answer.state === 'refused' && error.answer.status === 404) return undefined;
    throw error;
  }
};

/** What `build` makes of its reads, or the refusal of the first one that was refused. */
export const reading = async <T extends object>(services: ServiceClient, { caller, member, conversationId, locale }: Pick<ToolContext, 'caller' | 'member' | 'conversationId'> & Partial<Pick<ToolContext, 'locale'>>, build: (read: Read) => Promise<T | Refusal> | T | Refusal): Promise<T | Refusal> => {
  const read: Read = async <R>(...[slug, query, params = {}]: Parameters<Read>) => {
    const answer = await services.ask(caller, slug, query, { params: { ...(OF_THE_ACCOUNT.has(query) ? {} : { familyId: member.familyId }), ...(locale && NAMED_BY_LANGUAGE.has(query) ? { locale } : {}), ...params }, conversationId, ...(locale ? { locale } : {}) });
    if (answer.state === 'ok') return answer.body as R;
    throw new ReadRefused(query, answer);
  };
  try {
    return await build(read);
  } catch (error) {
    if (error instanceof ReadRefused) return error.answer;
    throw error;
  }
};

/** By its value: a food has a `state` too. */
export const isRefusal = (value: object): value is Refusal => 'state' in value && (value.state === 'refused' || value.state === 'failed');

export interface Member {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: 'adult' | 'dependent';
  readonly role: 'admin' | 'member' | null;
  readonly status: 'pending' | 'active' | 'removed';
  readonly hasLinkedAccount?: boolean;
}

export const findMember = async (read: Read, memberId: unknown): Promise<Member | Refusal> => {
  const { items } = await read<{ items: readonly Member[] }>('family', 'ListFamilyMembers');
  return items.find((each) => each.memberId === memberId && each.status !== 'removed') ?? NOT_FOUND;
};

/** Whose data it is, for the card to say so: nothing when it is of the person of the chat. */
export const targetOf = async (read: Read, { member }: ToolContext, memberId: string): Promise<{ readonly target?: { readonly memberId: string; readonly displayName: string } } | Refusal> => {
  if (memberId === member.memberId) return {};
  const found = await findMember(read, memberId);
  return isRefusal(found) ? found : { target: { memberId, displayName: found.displayName } };
};
