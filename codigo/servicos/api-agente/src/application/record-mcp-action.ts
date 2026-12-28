import type { CloudEvent } from '@mfp/contracts';
import type { ActionRecord } from '../domain/action-record.ts';
import type { ActionLog } from '../ports/action-log.ts';

/** `mfp.mcp.MemberActionRecorded.v1`: see the contract. */
type McpAction = Omit<ActionRecord, 'channel' | 'conversationId' | 'undo' | 'undoneAt' | 'level' | 'confirmedAt'>;

const TYPE = 'mfp.mcp.MemberActionRecorded.v1';
const REQUIRED = ['actionId', 'kind', 'occurredAt', 'userId', 'requestedBy', 'familyId', 'tool', 'confirmation'] as const;

export type RecordMcpAction = (event: CloudEvent) => Promise<void>;

/**
 * Puts what an AI client did next to what the assistant did (RF-IA-MCP-006). A change comes twice, before it goes out and
 * with what came of it, and the queue may give the two in any order: the first one never covers the second.
 */
export const createMcpActionRecorder = (actions: ActionLog): RecordMcpAction => async ({ type, data }) => {
  if (type !== TYPE) return;
  const { client, summary, targetMemberId, targetName, outcome, ...rest } = data as McpAction;
  if (typeof client?.name !== 'string' || REQUIRED.some((field) => typeof rest[field] !== 'string')) throw new Error('The event does not follow its contract.');
  const { actionId, kind, occurredAt, userId, requestedBy, familyId, tool, confirmation } = rest;
  const record: ActionRecord = {
    actionId, channel: 'mcp', kind, occurredAt, userId, requestedBy, familyId, tool, confirmation,
    client: { name: client.name },
    ...(summary ? { summary } : {}),
    ...(targetMemberId ? { targetMemberId } : {}),
    ...(targetName ? { targetName } : {}),
    ...(outcome ? { outcome } : {}),
  };
  await (outcome ? actions.write(record) : actions.writeOnce(record));
};
