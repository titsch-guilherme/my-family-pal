import { registerCommand, type CommandOutput, type ServiceApp } from '@mfp/service-kit';
import type { CreateItemHandler, CreateItemResult } from '../../../application/create-item.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';
import { createItemBodySchema, type CreateItemBody } from './schemas.ts';

export interface HttpHandlers {
  readonly createItem: CreateItemHandler;
}

/** Adaptador de entrada HTTP: traduz request -> caso de uso. Sem regra de negócio aqui. */
export const registerCommandRoutes = (app: ServiceApp, handlers: HttpHandlers): void => {
  registerCommand<CreateItemBody, CreateItemResult>(app, {
    slug: SERVICE_SLUG,
    major: API_MAJOR,
    name: 'CreateItem',
    bodySchema: createItemBodySchema,
    handler: ({ actor, body, ctx, idempotency }): Promise<CommandOutput<CreateItemResult>> =>
      handlers.createItem({
        actor,
        familyId: body.familyId,
        name: body.name,
        quantity: body.quantity,
        correlationId: ctx.correlationId,
        traceparent: ctx.traceparent,
        idempotency,
      }),
  });
};
