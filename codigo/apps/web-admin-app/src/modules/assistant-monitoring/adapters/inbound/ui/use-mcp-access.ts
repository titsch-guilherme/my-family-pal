import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAssistantMonitoring } from '../../../di/assistant-monitoring-dependencies.tsx';
import { afterChange, type McpAccessAction, type McpMemberRecord, type McpMemberRef } from '../../../domain/mcp-access.ts';
import { KEY } from './use-assistant-usage.ts';
import { useConfirmedAction } from './use-confirmed-action.ts';

const MCP = [KEY, 'mcp'] as const;
const memberKey = (ref: McpMemberRef) => [...MCP, 'member', ref] as const;

export function useMcpMembers() {
  const { mcpAccess } = useAssistantMonitoring();
  return useInfiniteQuery({
    queryKey: [...MCP, 'granted'],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam, signal }) => mcpAccess.granted({ cursor: pageParam ?? undefined, signal }),
    getNextPageParam: (page) => page.nextCursor,
  });
}

export function useMcpMember(ref: McpMemberRef) {
  const { mcpAccess } = useAssistantMonitoring();
  return useQuery({ queryKey: memberKey(ref), queryFn: ({ signal }) => mcpAccess.member(ref, { signal }) });
}

/** `onDone` also when it runs after the sign-in it needed, which `onLeaving` precedes. `by`: the operator who is signed in. */
export function useMcpAccessAction({ userId, memberId }: McpMemberRecord, by: string, { onDone, onLeaving }: { readonly onDone: (action: McpAccessAction) => void; readonly onLeaving: () => void }) {
  const { confirmMcpAccess } = useAssistantMonitoring();
  const queries = useQueryClient();
  const done = async (action: McpAccessAction) => {
    await queries.cancelQueries({ queryKey: MCP });
    const at = new Date();
    for (const ref of [{ userId }, { memberId }]) queries.setQueryData<McpMemberRecord | null>(memberKey(ref), (member) => member && afterChange(member, action, by, at));
    void queries.invalidateQueries({ queryKey: [...MCP, 'granted'] });
    onDone(action);
  };
  const confirm = useConfirmedAction(confirmMcpAccess, {
    // A refusal may come from a change made elsewhere.
    onSettled: (_, error) => (error ? queries.invalidateQueries({ queryKey: MCP }) : undefined),
    onLeaving,
    onResumed: (action) => void done(action),
  });
  return { confirm, done };
}
