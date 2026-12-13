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

/**
 * Name, e-mail, picture and `auth_time` of the token (RN-IDF-AUTH-003): from the JWT authorizer claims in AWS, or
 * from the local identity (`x-dev-actor` of the local edge), which only the local composition provides (ADR-0067).
 */
export const profileFrom = (request: FastifyRequest, localIdentity: LocalIdentity | undefined): AccountProfile => {
  const claims = (request as unknown as { awsLambda?: LambdaBinding }).awsLambda?.event?.requestContext?.authorizer?.jwt
    ?.claims;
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
