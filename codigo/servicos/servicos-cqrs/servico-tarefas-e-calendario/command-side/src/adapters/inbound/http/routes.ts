// HTTP input adapter: one route per contract in `codigo/contratos/planner/commands`. No business rule here.
import AdjustStars from '@mfp/contracts/planner/commands/AdjustStars.v1.json' with { type: 'json' };
import ClaimTaskOccurrence from '@mfp/contracts/planner/commands/ClaimTaskOccurrence.v1.json' with { type: 'json' };
import CompleteTaskOccurrence from '@mfp/contracts/planner/commands/CompleteTaskOccurrence.v1.json' with { type: 'json' };
import CreateChore from '@mfp/contracts/planner/commands/CreateChore.v1.json' with { type: 'json' };
import CreateEvent from '@mfp/contracts/planner/commands/CreateEvent.v1.json' with { type: 'json' };
import CreateRoutine from '@mfp/contracts/planner/commands/CreateRoutine.v1.json' with { type: 'json' };
import DecideRewardRequest from '@mfp/contracts/planner/commands/DecideRewardRequest.v1.json' with { type: 'json' };
import DeleteEvent from '@mfp/contracts/planner/commands/DeleteEvent.v1.json' with { type: 'json' };
import DeleteReward from '@mfp/contracts/planner/commands/DeleteReward.v1.json' with { type: 'json' };
import DeleteTask from '@mfp/contracts/planner/commands/DeleteTask.v1.json' with { type: 'json' };
import DeleteTaskTemplate from '@mfp/contracts/planner/commands/DeleteTaskTemplate.v1.json' with { type: 'json' };
import DisconnectCalendarAccount from '@mfp/contracts/planner/commands/DisconnectCalendarAccount.v1.json' with { type: 'json' };
import FinishCalendarConnection from '@mfp/contracts/planner/commands/FinishCalendarConnection.v1.json' with { type: 'json' };
import RedeemReward from '@mfp/contracts/planner/commands/RedeemReward.v1.json' with { type: 'json' };
import RefreshExternalCalendar from '@mfp/contracts/planner/commands/RefreshExternalCalendar.v1.json' with { type: 'json' };
import RemoveExternalCalendar from '@mfp/contracts/planner/commands/RemoveExternalCalendar.v1.json' with { type: 'json' };
import ReopenTaskOccurrence from '@mfp/contracts/planner/commands/ReopenTaskOccurrence.v1.json' with { type: 'json' };
import SaveReward from '@mfp/contracts/planner/commands/SaveReward.v1.json' with { type: 'json' };
import SaveTaskTemplate from '@mfp/contracts/planner/commands/SaveTaskTemplate.v1.json' with { type: 'json' };
import SkipTaskOccurrence from '@mfp/contracts/planner/commands/SkipTaskOccurrence.v1.json' with { type: 'json' };
import StartCalendarConnection from '@mfp/contracts/planner/commands/StartCalendarConnection.v1.json' with { type: 'json' };
import SubscribeCalendarLink from '@mfp/contracts/planner/commands/SubscribeCalendarLink.v1.json' with { type: 'json' };
import UnskipTaskOccurrence from '@mfp/contracts/planner/commands/UnskipTaskOccurrence.v1.json' with { type: 'json' };
import UpdateEvent from '@mfp/contracts/planner/commands/UpdateEvent.v1.json' with { type: 'json' };
import UpdateExternalCalendar from '@mfp/contracts/planner/commands/UpdateExternalCalendar.v1.json' with { type: 'json' };
import UpdateTask from '@mfp/contracts/planner/commands/UpdateTask.v1.json' with { type: 'json' };
import UpdateTaskTemplate from '@mfp/contracts/planner/commands/UpdateTaskTemplate.v1.json' with { type: 'json' };
import { registerCommand, type CommandOutput, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { CommandEnvelope, CommandHandlers } from '../../../application/commands.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

type Contract = Readonly<Record<string, unknown>>;

/**
 * `oneOf: [text, null]` as one type with two names. The route validator coerces types, and would read `null` also as the
 * empty text: both sides of a `oneOf` match, and clearing a description would be refused.
 */
const nullableText = (node: unknown): unknown => {
  if (Array.isArray(node)) return node.map(nullableText);
  if (typeof node !== 'object' || node === null) return node;
  const { oneOf, ...rest } = node as { readonly oneOf?: ReadonlyArray<{ readonly type?: unknown }> };
  const [text, none] = oneOf ?? [];
  if (oneOf?.length === 2 && text?.type === 'string' && none?.type === 'null') return { ...rest, ...text, type: ['string', 'null'] };
  return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, nullableText(value)]));
};

/**
 * Body schema of a route from the published contract (ADR-0018), without the identification keywords and the
 * documentation extensions. `dependentRequired` (draft 2020-12) is checked by the domain: the route validator is draft-07.
 */
const routeSchema = (contract: Contract): JsonSchema => {
  const { $schema: _schema, $id: _id, 'x-contract': _contract, 'x-result': _result, dependentRequired: _dependent, ...schema } = contract;
  return nullableText(schema) as JsonSchema;
};

type Handler = (envelope: CommandEnvelope, body: never) => Promise<CommandOutput>;

export const registerCommandRoutes = (app: ServiceApp, handlers: CommandHandlers): void => {
  const routes: ReadonlyArray<readonly [string, Contract, Handler]> = [
    ['CreateRoutine', CreateRoutine, handlers.createRoutine],
    ['CreateChore', CreateChore, handlers.createChore],
    ['UpdateTask', UpdateTask, handlers.updateTask],
    ['DeleteTask', DeleteTask, handlers.deleteTask],
    ['CreateEvent', CreateEvent, handlers.createEvent],
    ['UpdateEvent', UpdateEvent, handlers.updateEvent],
    ['DeleteEvent', DeleteEvent, handlers.deleteEvent],
    ['StartCalendarConnection', StartCalendarConnection, handlers.startCalendarConnection],
    ['FinishCalendarConnection', FinishCalendarConnection, handlers.finishCalendarConnection],
    ['SubscribeCalendarLink', SubscribeCalendarLink, handlers.subscribeCalendarLink],
    ['UpdateExternalCalendar', UpdateExternalCalendar, handlers.updateExternalCalendar],
    ['RefreshExternalCalendar', RefreshExternalCalendar, handlers.refreshExternalCalendar],
    ['RemoveExternalCalendar', RemoveExternalCalendar, handlers.removeExternalCalendar],
    ['DisconnectCalendarAccount', DisconnectCalendarAccount, handlers.disconnectCalendarAccount],
    ['SaveTaskTemplate', SaveTaskTemplate, handlers.saveTaskTemplate],
    ['UpdateTaskTemplate', UpdateTaskTemplate, handlers.updateTaskTemplate],
    ['DeleteTaskTemplate', DeleteTaskTemplate, handlers.deleteTaskTemplate],
    ['AdjustStars', AdjustStars, handlers.adjustStars],
    ['SaveReward', SaveReward, handlers.saveReward],
    ['DeleteReward', DeleteReward, handlers.deleteReward],
    ['RedeemReward', RedeemReward, handlers.redeemReward],
    ['DecideRewardRequest', DecideRewardRequest, handlers.decideRewardRequest],
    ['CompleteTaskOccurrence', CompleteTaskOccurrence, handlers.completeTaskOccurrence],
    ['ReopenTaskOccurrence', ReopenTaskOccurrence, handlers.reopenTaskOccurrence],
    ['SkipTaskOccurrence', SkipTaskOccurrence, handlers.skipTaskOccurrence],
    ['UnskipTaskOccurrence', UnskipTaskOccurrence, handlers.unskipTaskOccurrence],
    ['ClaimTaskOccurrence', ClaimTaskOccurrence, handlers.claimTaskOccurrence],
  ];
  for (const [name, contract, handle] of routes) {
    registerCommand<never, unknown>(app, {
      slug: SERVICE_SLUG,
      major: API_MAJOR,
      name,
      bodySchema: routeSchema(contract),
      handler: ({ actor, ctx, idempotency, body }) => handle({ actor, correlationId: ctx.correlationId, traceparent: ctx.traceparent, idempotency }, body),
    });
  }
};
