import type { LocalIdentity } from '@mfp/service-kit';
import type { FastifyRequest } from 'fastify';
import type { AccountProfile } from '../../../application/commands.ts';

interface LambdaBinding {
  readonly event?: {
    readonly requestContext?: {
      readonly authorizer?: { readonly jwt?: { readonly claims?: Readonly<Record<string, unknown>> } };
    };
  };
}

const text = (value: unknown): string | undefined => (typeof value === 'string' && value.length > 0 ? value : undefined);
const seconds = (value: unknown): number | undefined => {
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : undefined;
};

const jwtClaims = (request: FastifyRequest) =>
  (request as unknown as { awsLambda?: LambdaBinding }).awsLambda?.event?.requestContext?.authorizer?.jwt?.claims;

/** The api-agente sends it with the token of whoever talks to the assistant: what it does not know is not of that app. */
const CONVERSATION_HEADER = 'x-conversation-id';

/** Destinations of the web-app that the app of each app client of the user pool does not show. */
export type MissingDestinations = Readonly<Record<string, ReadonlyArray<string>>>;

/** What the app that sent the request does not show, by the app client of its token: none for the web-app. */
export const missingIn = (request: FastifyRequest, missing: MissingDestinations, localIdentity: LocalIdentity | undefined): ReadonlyArray<string> => {
  const clientId = (jwtClaims(request) ?? localIdentity?.profileClaims(request))?.client_id;
  const isKnown = typeof clientId === 'string' && Object.hasOwn(missing, clientId);
  return isKnown && !request.headers[CONVERSATION_HEADER] ? (missing[clientId] ?? []) : [];
};

/**
 * Name, e-mail, picture and `auth_time` of the token (RN-IDF-AUTH-003): from the JWT authorizer claims in AWS, or
 * from the local identity (`x-dev-actor` of the local edge), which only the local composition provides (ADR-0067).
 */
export const profileFrom = (request: FastifyRequest, localIdentity: LocalIdentity | undefined): AccountProfile => {
  const claims = jwtClaims(request);
  let source: Record<string, unknown> = {};
  if (claims) {
    source = { email: claims.email, name: claims.name, picture: claims.picture, authTime: claims.auth_time };
  } else if (localIdentity) {
    source = { ...localIdentity.profileClaims(request) };
  }
  const email = text(source.email) ?? '';
  const pictureUrl = text(source.picture);
  const authTime = seconds(source.authTime);
  return {
    email,
    name: text(source.name) ?? '',
    ...(pictureUrl ? { pictureUrl } : {}),
    ...(authTime !== undefined ? { authTime } : {}),
  };
};
