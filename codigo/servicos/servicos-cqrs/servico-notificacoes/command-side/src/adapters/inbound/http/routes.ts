// HTTP input adapter: one route per contract in `codigo/contratos/notifications/commands`. No business rule here.
import RegisterDevice from '@mfp/contracts/notifications/commands/RegisterDevice.v1.json' with { type: 'json' };
import UnregisterDevice from '@mfp/contracts/notifications/commands/UnregisterDevice.v1.json' with { type: 'json' };
import UpdateReminderPreferences from '@mfp/contracts/notifications/commands/UpdateReminderPreferences.v1.json' with { type: 'json' };
import { registerCommand, type CommandOutput, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { CommandEnvelope, CommandHandlers } from '../../../application/commands.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

type Contract = Readonly<Record<string, unknown>>;

/** Body schema of a route from the published contract (ADR-0018), without the identification and the extensions. */
const routeSchema = (contract: Contract): JsonSchema => {
  const { $schema: _schema, $id: _id, 'x-contract': _contract, 'x-assistant': _assistant, ...schema } = contract;
  return schema;
};

type Handler = (envelope: CommandEnvelope, body: never) => Promise<CommandOutput>;

export const registerCommandRoutes = (app: ServiceApp, handlers: CommandHandlers): void => {
  const routes: ReadonlyArray<readonly [string, Contract, Handler]> = [
    ['RegisterDevice', RegisterDevice, handlers.registerDevice],
    ['UnregisterDevice', UnregisterDevice, handlers.unregisterDevice],
    ['UpdateReminderPreferences', UpdateReminderPreferences, handlers.updateReminderPreferences],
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
