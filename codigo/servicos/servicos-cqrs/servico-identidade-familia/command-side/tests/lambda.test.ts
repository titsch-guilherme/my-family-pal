import awsLambdaFastify from '@fastify/aws-lambda';
import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import { describe, expect, it } from 'vitest';
import { TERMS, commandUrl, makeHarness } from './helpers.ts';

const eventOf = (name: string, body: object, claims: Record<string, string>, key: string) => {
  const path = commandUrl(name);
  return {
    version: '2.0',
    routeKey: `POST ${path}`,
    rawPath: path,
    rawQueryString: '',
    headers: { 'content-type': 'application/json', 'idempotency-key': key },
    requestContext: {
      requestId: key,
      http: { method: 'POST', path, sourceIp: '203.0.113.9', protocol: 'HTTP/1.1', userAgent: 't' },
      authorizer: { jwt: { claims: { 'mfp:uid': 'U-LAMBDA', email: 'ana@example.test', name: 'Ana Costa', ...claims }, scopes: [] } },
    },
    body: JSON.stringify(body),
    isBase64Encoded: false,
  } as unknown as APIGatewayProxyEventV2;
};

describe('entrada Lambda (API Gateway HTTP API v2 + autorizador JWT)', () => {
  it('reads the user and the Google profile from the authorizer claims', async () => {
    const { app, repo } = await makeHarness();
    const handler = awsLambdaFastify(app);
    const event = eventOf('RegisterUserAccount', { termsVersion: TERMS }, { picture: 'https://example.test/a.png' }, 'key-lambda-0001');

    const res = (await handler(event, { awsRequestId: 'aws-1' } as Context)) as { statusCode: number; body: string };
    expect(res.statusCode).toBe(200);
    expect(repo.users.get('U-LAMBDA')).toMatchObject({
      email: 'ana@example.test',
      displayName: 'Ana Costa',
      pictureUrl: 'https://example.test/a.png',
    });
  });

  it('[RF-INI-ATALHO-002] tells a phone from the web-app by the app client of the token (DEC-1268)', async () => {
    const { app, repo } = await makeHarness();
    const handler = awsLambdaFastify(app);
    const send = async (name: string, body: object, clientId: string, key: string) => {
      const res = (await handler(eventOf(name, body, { client_id: clientId }, key), { awsRequestId: key } as Context)) as { statusCode: number };
      expect(res.statusCode).toBe(200);
      return repo.users.get('U-LAMBDA')?.preferences?.homeShortcuts?.value;
    };
    const shortcuts = (value: string[], minute: number) => ({ homeShortcuts: { value, updatedAt: `2026-12-08T11:0${minute}:00.000Z` } });
    await send('RegisterUserAccount', { termsVersion: TERMS }, 'web-app-client', 'key-lambda-0002');
    await send('UpdateMyPreferences', shortcuts(['tasks', 'family'], 1), 'web-app-client', 'key-lambda-0003');
    expect(await send('UpdateMyPreferences', shortcuts(['assistant'], 2), 'ios-client', 'key-lambda-0004')).toEqual(['tasks', 'assistant']);
    expect(await send('UpdateMyPreferences', shortcuts(['assistant'], 3), 'web-app-client', 'key-lambda-0005')).toEqual(['assistant']);
  });
});
