import GetFamily from '@mfp/contracts/family/queries/GetFamily.v1.json' with { type: 'json' };
import GetInviteShareLink from '@mfp/contracts/family/queries/GetInviteShareLink.v1.json' with { type: 'json' };
import GetInvitePreview from '@mfp/contracts/family/queries/GetInvitePreview.v1.json' with { type: 'json' };
import GetMemberProfile from '@mfp/contracts/family/queries/GetMemberProfile.v1.json' with { type: 'json' };
import GetMyContext from '@mfp/contracts/family/queries/GetMyContext.v1.json' with { type: 'json' };
import ListFamilyMembers from '@mfp/contracts/family/queries/ListFamilyMembers.v1.json' with { type: 'json' };
import ListPendingInvites from '@mfp/contracts/family/queries/ListPendingInvites.v1.json' with { type: 'json' };
import { queryRoutePath, registerQuery, type Actor, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { QueryHandlers } from '../../../application/queries.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

/** Query-string schema of a published query contract (`properties.params`, ADR-0018). */
const paramsSchema = (contract: { properties: { params: object } }): JsonSchema => contract.properties.params as JsonSchema;

/** HTTP input adapter: one route per contract in `codigo/contratos/family/queries`. No business rule here. */
export const registerQueryRoutes = (app: ServiceApp, handlers: QueryHandlers): void => {
  const query = <P>(name: string, contract: { properties: { params: object } }, handle: (actor: Actor, params: P) => Promise<unknown>) =>
    registerQuery<P, unknown>(app, {
      slug: SERVICE_SLUG,
      major: API_MAJOR,
      name,
      querySchema: paramsSchema(contract),
      handler: ({ actor, query: params }) => handle(actor, params),
    });

  query<Record<string, never>>('GetMyContext', GetMyContext, (actor) => handlers.getMyContext(actor));
  query<{ familyId: string }>('GetFamily', GetFamily, handlers.getFamily);
  query<{ familyId: string; limit?: number; nextToken?: string }>('ListFamilyMembers', ListFamilyMembers, handlers.listFamilyMembers);
  query<{ familyId: string; memberId: string }>('GetMemberProfile', GetMemberProfile, handlers.getMemberProfile);
  query<{ familyId: string }>('ListPendingInvites', ListPendingInvites, handlers.listPendingInvites);
  query<{ familyId: string; inviteId: string }>('GetInviteShareLink', GetInviteShareLink, handlers.getInviteShareLink);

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
};
