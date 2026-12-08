import type { FastifyInstance } from 'fastify';
import type { Actor, ActorType, FamilyRole } from '../context.ts';

/** Header de desenvolvimento (JSON). Só existe fora de prod; ver `devAuth` em `createServiceApp`. */
export const DEV_ACTOR_HEADER = 'x-dev-actor';
export const FAMILY_HEADER = 'x-family-id';

export const CLAIM_UID = 'mfp:uid';
export const CLAIM_MEMBERSHIPS = 'mfp:memberships';

const ROLES: ReadonlySet<string> = new Set<FamilyRole>(['admin', 'member', 'dependent']);
const ACTOR_TYPES: ReadonlySet<string> = new Set<ActorType>(['user', 'assistant', 'admin', 'system']);

interface LambdaBinding {
  readonly event?: {
    readonly requestContext?: {
      readonly authorizer?: { readonly jwt?: { readonly claims?: Readonly<Record<string, unknown>> } };
    };
  };
}

/**
 * `mfp:memberships` chega como `01FAM:admin 01OUT:member`; o API Gateway HTTP API pode entregar
 * listas como `[a b]` — ambos os formatos são aceitos.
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

const fromDevHeader = (raw: string, family: string | undefined): Actor | undefined => {
  try {
    const parsed = JSON.parse(raw) as { userId?: unknown; memberships?: unknown; type?: unknown };
    if (typeof parsed.userId !== 'string' || parsed.userId.length === 0) return undefined;
    const memberships: Record<string, FamilyRole> = {};
    if (parsed.memberships && typeof parsed.memberships === 'object') {
      for (const [id, role] of Object.entries(parsed.memberships)) {
        if (typeof role === 'string' && ROLES.has(role)) memberships[id] = role as FamilyRole;
      }
    }
    const type = typeof parsed.type === 'string' && ACTOR_TYPES.has(parsed.type) ? (parsed.type as ActorType) : 'user';
    return buildActor(parsed.userId, memberships, family, type);
  } catch {
    return undefined;
  }
};

export interface AuthContextOptions {
  /** Aceita o header `x-dev-actor`. NUNCA em prod (a factory recusa). */
  readonly devAuth: boolean;
}

/**
 * Preenche `request.actor` a partir das claims do autorizador JWT do API Gateway HTTP API
 * (`requestContext.authorizer.jwt.claims`, exposto por `@fastify/aws-lambda` em `request.awsLambda`)
 * ou, só em execução local/teste, do header `x-dev-actor`. A exigência de autenticação é feita
 * pelos helpers de rota (`registerCommand`/`registerQuery`); rotas como `/health` ficam públicas.
 */
export const installAuthContext = (app: FastifyInstance, options: AuthContextOptions): void => {
  app.addHook('onRequest', (request, _reply, done) => {
    const family = header(request.headers[FAMILY_HEADER]);
    const lambda = (request as unknown as { awsLambda?: LambdaBinding }).awsLambda;
    let actor = fromClaims(lambda?.event?.requestContext?.authorizer?.jwt?.claims, family);
    if (!actor && options.devAuth) {
      const raw = header(request.headers[DEV_ACTOR_HEADER]);
      if (raw) actor = fromDevHeader(raw, family);
    }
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
