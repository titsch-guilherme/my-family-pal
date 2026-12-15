// Routes of e-mail and password sign-in (ADR-0071). SignUpWithPassword, ResendSignUpCode, RequestPasswordCode and
// ConfirmPasswordReset are public (no JWT at
// the gateway, like the codes Cognito sends); ChangePassword sits behind the JWT authorizer and hands the caller's own
// access token to Cognito. No Idempotency-Key: none of them can be replayed into a second effect. Bodies carry
// passwords: they are never logged (the kit logs no body).
import ChangePassword from '@mfp/contracts/family/commands/ChangePassword.v1.json' with { type: 'json' };
import ConfirmPasswordReset from '@mfp/contracts/family/commands/ConfirmPasswordReset.v1.json' with { type: 'json' };
import RequestPasswordCode from '@mfp/contracts/family/commands/RequestPasswordCode.v1.json' with { type: 'json' };
import ResendSignUpCode from '@mfp/contracts/family/commands/ResendSignUpCode.v1.json' with { type: 'json' };
import SignUpWithPassword from '@mfp/contracts/family/commands/SignUpWithPassword.v1.json' with { type: 'json' };
import { UnauthorizedError, commandRoutePath, type LocalIdentity, type ServiceApp } from '@mfp/service-kit';
import type { FastifyRequest } from 'fastify';
import type { PasswordSignInHandlers } from '../../../application/password-sign-in.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';
import { routeSchema } from './contract-schema.ts';
import { profileFrom } from './profile.ts';

const bearer = (request: FastifyRequest): string | undefined => {
  const header = request.headers.authorization;
  const match = typeof header === 'string' ? /^Bearer\s+(\S+)$/i.exec(header) : null;
  return match?.[1];
};

export const registerPasswordRoutes = (app: ServiceApp, handlers: PasswordSignInHandlers, localIdentity: LocalIdentity | undefined): void => {
  const route = <B>(name: string, contract: Readonly<Record<string, unknown>>, handle: (body: B, request: FastifyRequest) => Promise<unknown>) =>
    app.route({
      method: 'POST',
      url: commandRoutePath({ slug: SERVICE_SLUG, major: API_MAJOR, name }),
      schema: { body: routeSchema(contract) },
      onRequest: (request, _reply, done) => {
        request.operation = name;
        done();
      },
      handler: async (request, reply) => reply.status(200).header('cache-control', 'no-store').send({ result: await handle(request.body as B, request) }),
    });

  route<{ email: string; password: string; displayName: string; locale: string }>('SignUpWithPassword', SignUpWithPassword, (body) => handlers.signUp(body));
  route<{ email: string }>('ResendSignUpCode', ResendSignUpCode, (body) => handlers.resendSignUpCode(body));
  route<{ email: string }>('RequestPasswordCode', RequestPasswordCode, (body) => handlers.requestPasswordCode(body));
  route<{ email: string; code: string; password: string }>('ConfirmPasswordReset', ConfirmPasswordReset, (body) => handlers.confirmReset(body));
  route<{ currentPassword: string; newPassword: string }>('ChangePassword', ChangePassword, (body, request) => {
    const accessToken = bearer(request);
    const { email } = profileFrom(request, localIdentity);
    if (!request.actor || !accessToken || !email) throw new UnauthorizedError();
    return handlers.changePassword({ email, accessToken }, body);
  });
};
