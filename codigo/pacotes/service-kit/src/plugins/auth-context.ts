import type { FastifyInstance } from 'fastify';
import type { Actor, ActorType, FamilyRole, LocalIdentity } from '../context.ts';

export const FAMILY_HEADER = 'x-family-id';

export const CLAIM_UID = 'mfp:uid';
export const CLAIM_MEMBERSHIPS = 'mfp:memberships';
/** Name of the AI client. Only the authorizer of the MCP server of the members gives it (ADR-0084 §8). */
export const CLAIM_MCP_CLIENT = 'mfp:mcp-client';

export const ROLES: ReadonlySet<string> = new Set<FamilyRole>(['admin', 'member', 'dependent']);

interface LambdaBinding {
  readonly event?: {
    readonly requestContext?: {
      readonly authorizer?: {
        /** Of the user pool. */
        readonly jwt?: { readonly claims?: Readonly<Record<string, unknown>> };
        /** Of the API of the MCP server, whose authorizer is a function: what it verified, by the same names. */
        readonly lambda?: Readonly<Record<string, unknown>> | null;
      };
    };
  };
}

/**
 * `mfp:memberships` arrives as `01FAM:admin 01OUT:member`; the API Gateway HTTP API may deliver
 * lists as `[a b]`; both formats are accepted.
 */
export const parseMemberships = (raw: unknown): Record<string, FamilyRole> => {
  const text = Array.isArray(raw) ? raw.join(' ') : typeof raw === 'string' ? raw : '';
  const result: Record<string, FamilyRole> = {};
  for (const token of text.replace(/[[\]]/g, ' ').split(/[\s,]+/)) {
    const sep = token.lastIndexOf(':');
    if (sep <= 0) continue;
    const familyId = token.slice(0, sep);
    const role = token.slice(sep + 1);
    if (ROLES.has(role)) result[familyId] = role as FamilyRole;
  }
  return result;
};

export const buildActor = (
  userId: string,
  memberships: Readonly<Record<string, FamilyRole>>,
  requestedFamilyId: string | undefined,
  type: ActorType = 'user',
): Actor => {
  const ids = Object.keys(memberships);
  const familyId =
    requestedFamilyId && Object.hasOwn(memberships, requestedFamilyId)
      ? requestedFamilyId
      : ids.length === 1 && !requestedFamilyId
        ? ids[0]
        : undefined;
  const role = familyId ? memberships[familyId] : undefined;
  return { userId, familyId, roles: role ? [role] : [], memberships, type };
};

const header = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && value.length > 0 ? value : undefined;

const fromClaims = (claims: Readonly<Record<string, unknown>> | undefined, family: string | undefined): Actor | undefined => {
  const uid = claims?.[CLAIM_UID];
  if (typeof uid !== 'string' || uid.length === 0) return undefined;
  const actor = buildActor(uid, parseMemberships(claims?.[CLAIM_MEMBERSHIPS]), family);
  const client = claims?.[CLAIM_MCP_CLIENT];
  return typeof client === 'string' && client.length > 0 ? { ...actor, origin: { via: 'mcp', client } } : actor;
};

export interface AuthContextOptions {
  /** Identity outside the authorizer: only the local composition root passes one (the factory refuses it in AWS). */
  readonly localIdentity: LocalIdentity | undefined;
}

/**
 * Fills `request.actor` from the claims of the API Gateway HTTP API JWT authorizer
 * (`requestContext.authorizer.jwt.claims`, or `.lambda` in the API of the MCP server; exposed by `@fastify/aws-lambda` in `request.awsLambda`)
 * or, only in local/test runs, from the `localIdentity` of `@mfp/service-kit/local`. Authentication is enforced
 * by the route helpers (`registerCommand`/`registerQuery`); routes such as `/health` stay public.
 */
export const installAuthContext = (app: FastifyInstance, options: AuthContextOptions): void => {
  app.addHook('onRequest', (request, _reply, done) => {
    const family = header(request.headers[FAMILY_HEADER]);
    const lambda = (request as unknown as { awsLambda?: LambdaBinding }).awsLambda;
    const authorizer = lambda?.event?.requestContext?.authorizer;
    let actor = fromClaims(authorizer?.jwt?.claims ?? authorizer?.lambda ?? undefined, family);
    if (!actor && options.localIdentity) actor = options.localIdentity.actor(request, family);
    request.actor = actor;
    if (actor) {
      request.log = request.log.child({
        actor_hash: app.mfp.pseudonymize(actor.userId),
        ...(actor.familyId ? { family_hash: app.mfp.pseudonymize(actor.familyId) } : {}),
        ...(actor.origin ? { actor_via: actor.origin.via, actor_client: actor.origin.client } : {}),
      });
    }
    done();
  });
};
