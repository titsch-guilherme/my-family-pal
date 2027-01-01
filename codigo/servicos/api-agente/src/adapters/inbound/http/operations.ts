import CreateAttachmentUpload from '@mfp/contracts/agent/commands/CreateAttachmentUpload.v1.json' with { type: 'json' };
import DeleteAllConversations from '@mfp/contracts/agent/commands/DeleteAllConversations.v1.json' with { type: 'json' };
import DeleteConversation from '@mfp/contracts/agent/commands/DeleteConversation.v1.json' with { type: 'json' };
import RateAssistantMessage from '@mfp/contracts/agent/commands/RateAssistantMessage.v1.json' with { type: 'json' };
import ReportSessionAction from '@mfp/contracts/agent/commands/ReportSessionAction.v1.json' with { type: 'json' };
import ResolvePendingAction from '@mfp/contracts/agent/commands/ResolvePendingAction.v1.json' with { type: 'json' };
import SendMessage from '@mfp/contracts/agent/commands/SendMessage.v1.json' with { type: 'json' };
import StopResponse from '@mfp/contracts/agent/commands/StopResponse.v1.json' with { type: 'json' };
import UndoAssistantAction from '@mfp/contracts/agent/commands/UndoAssistantAction.v1.json' with { type: 'json' };
import GetAssistantStart from '@mfp/contracts/agent/queries/GetAssistantStart.v1.json' with { type: 'json' };
import GetConversation from '@mfp/contracts/agent/queries/GetConversation.v1.json' with { type: 'json' };
import ListConversations from '@mfp/contracts/agent/queries/ListConversations.v1.json' with { type: 'json' };
import ListMyAssistantActions from '@mfp/contracts/agent/queries/ListMyAssistantActions.v1.json' with { type: 'json' };
import type { JsonSchema } from '@mfp/service-kit';
import type { Handlers } from '../../../application/handlers.ts';
import type { Answer } from '../../../application/send-message.ts';
import type { Alert } from '../../../ports/alert.ts';
import type { Caller } from '../../../ports/caller.ts';
import type { RatingLog } from '../../../ports/rating-log.ts';

interface OperationBase {
  readonly name: string;
  readonly inputSchema: JsonSchema;
}

/** One published contract of `codigo/contratos/agent`: the same entry serves `/v1/...` and `/invocations`. */
export type Operation =
  | (OperationBase & {
      readonly kind: 'command' | 'query';
      /** `input` already validated against `inputSchema`. */
      readonly run: Run;
    })
  /** Command answered as `text/event-stream` (ADR-0056): refused before the first event like any other, or answered to the end. */
  | (OperationBase & { readonly kind: 'stream'; readonly open: (caller: Caller, input: never) => Promise<Answer> });

type Run = (caller: Caller, input: never, logs: { readonly alert: Alert; readonly rating: RatingLog }) => Promise<unknown>;

interface CommandContract {
  readonly title: string;
  readonly type: string;
  readonly additionalProperties: boolean;
  readonly properties: object;
  readonly required?: readonly string[];
  readonly anyOf?: readonly object[];
  readonly if?: object;
  readonly else?: object;
}

/** Without the meta-schema and `x-*` keys, which are documentation and not validation. */
const bodySchema = ({ type, additionalProperties, properties, required, anyOf, if: condition, else: otherwise }: CommandContract): JsonSchema => ({
  type,
  additionalProperties,
  properties,
  ...(required ? { required } : {}),
  ...(anyOf ? { anyOf } : {}),
  ...(condition && otherwise ? { if: condition, else: otherwise } : {}),
});

const query = (contract: { title: string; properties: { params: object } }, run: Run): Operation => ({
  name: contract.title,
  kind: 'query',
  inputSchema: contract.properties.params as JsonSchema,
  run,
});

const command = (contract: CommandContract, run: Run): Operation => ({
  name: contract.title,
  kind: 'command',
  inputSchema: bodySchema(contract),
  run,
});

export const operationsOf = ({ createAttachmentUpload, getAssistantStart, conversations, listMyActions, rateMessage, resolvePendingAction, sendMessage, undoAction }: Handlers): readonly Operation[] => [
  query(GetAssistantStart, getAssistantStart),
  query(ListConversations, conversations.list),
  query(GetConversation, conversations.get),
  query(ListMyAssistantActions, listMyActions),
  { name: SendMessage.title, kind: 'stream', inputSchema: bodySchema(SendMessage), open: sendMessage },
  command(CreateAttachmentUpload, createAttachmentUpload),
  command(ResolvePendingAction, (caller, input, { alert }) => resolvePendingAction(caller, input, alert)),
  command(UndoAssistantAction, undoAction),
  command(RateAssistantMessage, (caller, input, { rating }) => rateMessage(caller, input, rating)),
  command(StopResponse, conversations.stop),
  command(ReportSessionAction, conversations.reportAction),
  command(DeleteConversation, conversations.delete),
  command(DeleteAllConversations, conversations.deleteAll),
];
