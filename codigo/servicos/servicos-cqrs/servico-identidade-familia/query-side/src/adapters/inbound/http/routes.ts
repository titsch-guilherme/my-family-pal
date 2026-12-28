import FLAG_CATALOG from '@mfp/contracts/flags/flags.json' with { type: 'json' };
import GetFamily from '@mfp/contracts/family/queries/GetFamily.v1.json' with { type: 'json' };
import GetInviteShareLink from '@mfp/contracts/family/queries/GetInviteShareLink.v1.json' with { type: 'json' };
import GetInvitePreview from '@mfp/contracts/family/queries/GetInvitePreview.v1.json' with { type: 'json' };
import GetMemberProfile from '@mfp/contracts/family/queries/GetMemberProfile.v1.json' with { type: 'json' };
import GetMyContext from '@mfp/contracts/family/queries/GetMyContext.v1.json' with { type: 'json' };
import GetMyMcpAccess from '@mfp/contracts/family/queries/GetMyMcpAccess.v1.json' with { type: 'json' };
import GetMyPreferences from '@mfp/contracts/family/queries/GetMyPreferences.v1.json' with { type: 'json' };
import ListFamilyMembers from '@mfp/contracts/family/queries/ListFamilyMembers.v1.json' with { type: 'json' };
import ListPendingInvites from '@mfp/contracts/family/queries/ListPendingInvites.v1.json' with { type: 'json' };
import { queryRoutePath, registerQuery, type Actor, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import { clientFlags, type CatalogFlag, type FlagClient } from '@mfp/service-kit/flags';
import type { QueryHandlers } from '../../../application/queries.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

/** Query-string schema of a published query contract (`properties.params`, ADR-0018). */
const paramsSchema = (contract: { properties: { params: object } }): JsonSchema => contract.properties.params as JsonSchema;

/** HTTP input adapter: one route per contract in `codigo/contratos/family/queries`. No business rule here. */
export const registerQueryRoutes = (app: ServiceApp, handlers: QueryHandlers, flags: FlagClient): void => {
  const query = <P>(name: string, contract: { properties: { params: object } }, handle: (actor: Actor, params: P) => Promise<unknown>) =>
    registerQuery<P, unknown>(app, {
      slug: SERVICE_SLUG,
      major: API_MAJOR,
      name,
      querySchema: paramsSchema(contract),
      handler: ({ actor, query: params }) => handle(actor, params),
    });

  // `minVersion` (ADR-0078): the version a command returned in `versions`; 409 `projection-behind` until it is projected.
  query<{ minVersion?: number }>('GetMyContext', GetMyContext, handlers.getMyContext);
  query<{ minVersion?: number }>('GetMyPreferences', GetMyPreferences, handlers.getMyPreferences);
  query<{ minVersion?: number }>('GetMyMcpAccess', GetMyMcpAccess, handlers.getMyMcpAccess);
  query<{ familyId: string; minVersion?: number }>('GetFamily', GetFamily, handlers.getFamily);
  query<{ familyId: string; limit?: number; nextToken?: string; minVersion?: number }>('ListFamilyMembers', ListFamilyMembers, handlers.listFamilyMembers);
  query<{ familyId: string; memberId: string; minVersion?: number }>('GetMemberProfile', GetMemberProfile, handlers.getMemberProfile);
  query<{ familyId: string; minVersion?: number }>('ListPendingInvites', ListPendingInvites, handlers.listPendingInvites);
  query<{ familyId: string; inviteId: string; minVersion?: number }>('GetInviteShareLink', GetInviteShareLink, handlers.getInviteShareLink);

  // The only query without login (RN-IDF-CONVITE-015): public route. The per-IP rate limit of the security model
  // (WAF) only exists once the CloudFront edge is up: an HTTP API takes no WAF, so until then only the stage throttle
  // of `mfp-<env>-api` applies. The 256-bit token keeps guessing out of reach either way.
  app.route({
    method: 'GET',
    url: queryRoutePath({ slug: SERVICE_SLUG, major: API_MAJOR, name: 'GetInvitePreview' }),
    schema: { querystring: paramsSchema(GetInvitePreview) },
    onRequest: (request, _reply, done) => {
      request.operation = 'GetInvitePreview';
      done();
    },
    handler: async (request, reply) => {
      const result = await handlers.getInvitePreview(request.query as { inviteToken: string });
      return reply.status(200).header('cache-control', 'no-store').send(result);
    },
  });

  // QRY-GetFeatureFlags (ADR-0013, ADR-0066): public, no personal data. Only the catalog flags marked for clients,
  // evaluated here; a flag the server cannot read answers with its default. Clients may cache it for a minute.
  app.route({
    method: 'GET',
    url: queryRoutePath({ slug: SERVICE_SLUG, major: API_MAJOR, name: 'GetFeatureFlags' }),
    onRequest: (request, _reply, done) => {
      request.operation = 'GetFeatureFlags';
      done();
    },
    handler: async (_request, reply) => {
      const result = { flags: await clientFlags(FLAG_CATALOG.flags as readonly CatalogFlag[], flags) };
      return reply.status(200).header('cache-control', 'public, max-age=60').send(result);
    },
  });
};
