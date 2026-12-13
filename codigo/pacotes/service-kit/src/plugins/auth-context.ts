import type { FastifyInstance } from 'fastify';
import type { Actor, ActorType, FamilyRole, LocalIdentity } from '../context.ts';

export const FAMILY_HEADER = 'x-family-id';

export const CLAIM_UID = 'mfp:uid';
export const CLAIM_MEMBERSHIPS = 'mfp:memberships';

export const ROLES: ReadonlySet<string> = new Set<FamilyRole>(['admin', 'member', 'dependent']);

interface LambdaBinding {
  readonly event?: {
    readonly requestContext?: {
      readonly authorizer?: { readonly jwt?: { readonly claims?: Readonly<Record<string, unknown>> } };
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
  return buildActor(uid, parseMemberships(claims?.[CLAIM_MEMBERSHIPS]), family);
};

export interface AuthContextOptions {
  /** Identity outside the authorizer: only the local composition root passes one (the factory refuses it in AWS). */
  readonly localIdentity: LocalIdentity | undefined;
}

/**
 * Fills `request.actor` from the claims of the API Gateway HTTP API JWT authorizer
 * (`requestContext.authorizer.jwt.claims`, exposed by `@fastify/aws-lambda` in `request.awsLambda`)
 * or, only in local/test runs, from the `localIdentity` of `@mfp/service-kit/local`. Authentication is enforced
 * by the route helpers (`registerCommand`/`registerQuery`); routes such as `/health` stay public.
 */
export const installAuthContext = (app: FastifyInstance, options: AuthContextOptions): void => {
  app.addHook('onRequest', (request, _reply, done) => {
    const family = header(request.headers[FAMILY_HEADER]);
    const lambda = (request as unknown as { awsLambda?: LambdaBinding }).awsLambda;
    let actor = fromClaims(lambda?.event?.requestContext?.authorizer?.jwt?.claims, family);
    if (!actor && options.localIdentity) actor = options.localIdentity.actor(request, family);
    request.actor = actor;
    if (actor) {
      request.log = request.log.child({
        actor_hash: app.mfp.pseudonymize(actor.userId),
        ...(actor.familyId ? { family_hash: app.mfp.pseudonymize(actor.familyId) } : {}),
      });
    }
    done();
  });
};
