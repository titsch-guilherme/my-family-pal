import GetReminderPreferences from '@mfp/contracts/notifications/queries/GetReminderPreferences.v1.json' with { type: 'json' };
import { registerQuery, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { QueryHandlers } from '../../../application/queries.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

/** `versions` is accepted and needs no wait: the table is read consistently, so nothing written before is missing. */
interface Params {
  readonly familyId: string;
  readonly versions?: string;
}

/** HTTP inbound adapter: translates query string -> use case. No business rule here. */
export const registerQueryRoutes = (app: ServiceApp, handlers: QueryHandlers): void => {
  registerQuery<Params, unknown>(app, {
    slug: SERVICE_SLUG,
    major: API_MAJOR,
    name: 'GetReminderPreferences',
    querySchema: GetReminderPreferences.properties.params as JsonSchema,
    handler: ({ actor, query: { familyId } }) => handlers.getReminderPreferences({ actor, familyId }),
  });
};
