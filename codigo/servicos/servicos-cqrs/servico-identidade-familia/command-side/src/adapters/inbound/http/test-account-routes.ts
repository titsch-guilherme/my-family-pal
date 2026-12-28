// Routes of the E2E test accounts (ADR-0066). Public for the gateway (no JWT) and guarded here by the test key in
// `x-mfp-test-key`, compared in constant time (RN-IDF-TESTE-003). Registered only where the composition root built
// the capability: in prod these paths do not exist.
import { createHash, timingSafeEqual } from 'node:crypto';
import { TEST_ACCOUNT_KEY_HEADER } from '@mfp/contracts';
import CreateTestAccount from '@mfp/contracts/family/commands/CreateTestAccount.v1.json' with { type: 'json' };
import DeleteTestAccount from '@mfp/contracts/family/commands/DeleteTestAccount.v1.json' with { type: 'json' };
import SetTestAccountMcpAccess from '@mfp/contracts/family/commands/SetTestAccountMcpAccess.v1.json' with { type: 'json' };
import { UnauthorizedError, commandRoutePath, type ServiceApp } from '@mfp/service-kit';
import type { TestAccountHandlers } from '../../../application/test-accounts.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';
import { routeSchema } from './contract-schema.ts';

const digest = (value: string) => createHash('sha256').update(value).digest();

export const sameKey = (given: unknown, expected: string): boolean =>
  typeof given === 'string' && given.length > 0 && timingSafeEqual(digest(given), digest(expected));

export const registerTestAccountRoutes = (app: ServiceApp, handlers: TestAccountHandlers, key: string): void => {
  const route = <B>(name: string, contract: Readonly<Record<string, unknown>>, handle: (body: B) => Promise<unknown>) =>
    app.route({
      method: 'POST',
      url: commandRoutePath({ slug: SERVICE_SLUG, major: API_MAJOR, name }),
      schema: { body: routeSchema(contract) },
      onRequest: (request, _reply, done) => {
        request.operation = name;
        // Before validation: a caller without the key learns nothing, not even the body's shape.
        done(sameKey(request.headers[TEST_ACCOUNT_KEY_HEADER], key) ? undefined : new UnauthorizedError());
      },
      handler: async (request, reply) => reply.status(200).header('cache-control', 'no-store').send({ result: await handle(request.body as B) }),
    });

  route<{ password: string; displayName: string }>('CreateTestAccount', CreateTestAccount, handlers.create);
  route<{ email: string }>('DeleteTestAccount', DeleteTestAccount, handlers.delete);
  route<{ email: string; granted: boolean }>('SetTestAccountMcpAccess', SetTestAccountMcpAccess, handlers.setMcpAccess);
};
