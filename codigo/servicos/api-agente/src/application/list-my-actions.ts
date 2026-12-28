import { ValidationError } from '@mfp/service-kit/errors';
import { visibleAfter, type ActionRecord } from '../domain/action-record.ts';
import type { ActionLog } from '../ports/action-log.ts';
import type { Caller } from '../ports/caller.ts';
import type { Clock } from '../ports/conversation-repository.ts';
import type { DependentsReader, MemberContextReader } from '../ports/member-context.ts';

const DEFAULT_PAGE_SIZE = 20;
const CURSOR_FORMAT = /^[\w-]+$/;

export type ListMyActions = ReturnType<typeof listMyActionsHandler>;

export interface ListMyActionsDeps {
  readonly members: MemberContextReader;
  readonly dependents: DependentsReader;
  readonly actions: ActionLog;
  readonly clock: Clock;
}

const viewOf = (userId: string, memberId: string | undefined, record: ActionRecord) => {
  const { actionId, occurredAt, tool, summary, outcome, confirmation, targetMemberId, targetName, undoneAt, client } = record;
  return {
    actionId,
    occurredAt,
    tool,
    summary,
    outcome,
    confirmation,
    ...(undoneAt ? { undone: true } : {}),
    ...(client ? { client } : {}),
    ...(targetMemberId && targetName && targetMemberId !== memberId ? { target: { memberId: targetMemberId, displayName: targetName } } : {}),
    ...(record.userId === userId ? {} : { requestedBy: record.requestedBy }),
  };
};

/**
 * QRY-ListMyAssistantActions (RF-IA-LIMITES-013): what was done in the name of the person, and about the dependents they
 * are responsible for now. Who left the family still sees their own.
 */
export const listMyActionsHandler =
  ({ members, dependents, actions, clock }: ListMyActionsDeps) =>
  async (caller: Caller, { cursor, limit = DEFAULT_PAGE_SIZE }: { readonly cursor?: string; readonly limit?: number }) => {
    if (cursor !== undefined && !CURSOR_FORMAT.test(cursor)) throw new ValidationError('Invalid cursor.', [{ pointer: '?cursor', detail: 'invalid' }]);
    const { userId } = caller;
    const member = await members.read(caller);
    const responsibleFor = member && member.role !== 'dependent' ? await dependents.dependentsOf(caller, member) : [];
    const scopes = [{ userId }, ...responsibleFor.map((memberId) => ({ familyId: member?.familyId ?? '', memberId }))];
    // One more than the page tells whether there is another one.
    const options = { after: visibleAfter(clock.now()), limit: limit + 1, ...(cursor ? { before: cursor } : {}) };
    const found = (await Promise.all(scopes.map((scope) => actions.list(scope, options)))).flat();
    const newest = [...new Map(found.map((record) => [record.actionId, record])).values()].sort((a, b) => (a.actionId < b.actionId ? 1 : -1));
    const page = newest.slice(0, limit);
    const last = page.at(-1);
    return { items: page.map((record) => viewOf(userId, member?.memberId, record)), ...(last && newest.length > limit ? { nextCursor: last.actionId } : {}) };
  };
