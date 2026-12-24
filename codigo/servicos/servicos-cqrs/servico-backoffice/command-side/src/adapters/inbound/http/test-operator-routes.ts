// Routes of the E2E test operators (DEC-1205). Public for the gateway (no JWT) and guarded here by the test key of the
// app's journeys, compared in constant time. Registered only where the composition has the capability, never in prod.
import { createHash, timingSafeEqual } from 'node:crypto';
import { TEST_ACCOUNT_KEY_HEADER } from '@mfp/contracts';
import CreateTestOperatorContract from '@mfp/contracts/backoffice/commands/CreateTestOperator.v1.json' with { type: 'json' };
import DeleteTestOperatorContract from '@mfp/contracts/backoffice/commands/DeleteTestOperator.v1.json' with { type: 'json' };
import { UnauthorizedError, commandRoutePath, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { CreateTestOperator, TestOperatorHandlers } from '../../../application/test-operators.ts';
import { API_MAJOR, SERVICE_SLUG } from '../../../service-info.ts';

const digest = (value: string) => createHash('sha256').update(value).digest();
const sameKey = (given: unknown, expected: string): boolean => typeof given === 'string' && timingSafeEqual(digest(given), digest(expected));

export const registerTestOperatorRoutes = (app: ServiceApp, handlers: TestOperatorHandlers, key: string): void => {
  const route = <TBody>(contract: { readonly title: string; readonly properties: object; readonly required: string[] }, handle: (body: TBody) => Promise<unknown>) =>
    app.route({
      method: 'POST',
      url: commandRoutePath({ slug: SERVICE_SLUG, major: API_MAJOR, name: contract.title }),
      schema: { body: { type: 'object', additionalProperties: false, properties: contract.properties, required: contract.required } as JsonSchema },
      onRequest: (request, _reply, done) => {
        request.operation = contract.title;
        // Before validation: a caller without the key learns nothing, not even the shape of the body.
        done(sameKey(request.headers[TEST_ACCOUNT_KEY_HEADER], key) ? undefined : new UnauthorizedError());
      },
      handler: async (request, reply) => reply.status(200).header('cache-control', 'no-store').send({ result: await handle(request.body as TBody) }),
    });

  route<CreateTestOperator>(CreateTestOperatorContract, handlers.create);
  route<{ email: string }>(DeleteTestOperatorContract, handlers.delete);
};
