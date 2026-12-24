// HTTP input adapter: one route per contract in `codigo/contratos/planner/commands`. No business rule here.
import ClaimTaskOccurrence from '@mfp/contracts/planner/commands/ClaimTaskOccurrence.v1.json' with { type: 'json' };
import CompleteTaskOccurrence from '@mfp/contracts/planner/commands/CompleteTaskOccurrence.v1.json' with { type: 'json' };
import CreateChore from '@mfp/contracts/planner/commands/CreateChore.v1.json' with { type: 'json' };
import CreateRoutine from '@mfp/contracts/planner/commands/CreateRoutine.v1.json' with { type: 'json' };
import DeleteTask from '@mfp/contracts/planner/commands/DeleteTask.v1.json' with { type: 'json' };
import ReopenTaskOccurrence from '@mfp/contracts/planner/commands/ReopenTaskOccurrence.v1.json' with { type: 'json' };
import SkipTaskOccurrence from '@mfp/contracts/planner/commands/SkipTaskOccurrence.v1.json' with { type: 'json' };
import UnskipTaskOccurrence from '@mfp/contracts/planner/commands/UnskipTaskOccurrence.v1.json' with { type: 'json' };
import UpdateTask from '@mfp/contracts/planner/commands/UpdateTask.v1.json' with { type: 'json' };
import { registerCommand, type CommandOutput, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { CommandEnvelope, CommandHandlers } from '../../../application/commands.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

type Contract = Readonly<Record<string, unknown>>;

/**
 * Body schema of a route from the published contract (ADR-0018), without the identification keywords and the
 * documentation extensions. `dependentRequired` (draft 2020-12) is checked by the domain: the route validator is draft-07.
 */
const routeSchema = (contract: Contract): JsonSchema => {
  const { $schema: _schema, $id: _id, 'x-contract': _contract, 'x-result': _result, dependentRequired: _dependent, ...schema } = contract;
  return schema;
};

type Handler = (envelope: CommandEnvelope, body: never) => Promise<CommandOutput>;

export const registerCommandRoutes = (app: ServiceApp, handlers: CommandHandlers): void => {
  const routes: ReadonlyArray<readonly [string, Contract, Handler]> = [
    ['CreateRoutine', CreateRoutine, handlers.createRoutine],
    ['CreateChore', CreateChore, handlers.createChore],
    ['UpdateTask', UpdateTask, handlers.updateTask],
    ['DeleteTask', DeleteTask, handlers.deleteTask],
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
