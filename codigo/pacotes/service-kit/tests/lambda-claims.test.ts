import awsLambdaFastify from '@fastify/aws-lambda';
import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import { describe, expect, it } from 'vitest';
import { createServiceApp, registerQuery, parseMemberships } from '../src/index.ts';

const eventFor = (claims: Record<string, string>, headers: Record<string, string> = {}): APIGatewayProxyEventV2 =>
  ({
    version: '2.0',
    routeKey: 'GET /api/demo/v1/queries/WhoAmI',
    rawPath: '/api/demo/v1/queries/WhoAmI',
    rawQueryString: '',
    headers: { 'x-correlation-id': 'lambda-corr', ...headers },
    requestContext: {
      requestId: 'apigw-req-1',
      http: { method: 'GET', path: '/api/demo/v1/queries/WhoAmI', sourceIp: '203.0.113.9', protocol: 'HTTP/1.1', userAgent: 't' },
      authorizer: { jwt: { claims, scopes: ['mfp-api/read'] } },
    },
    isBase64Encoded: false,
  }) as unknown as APIGatewayProxyEventV2;

const context = { awsRequestId: 'lambda-req-1' } as Context;

describe('claims do autorizador JWT (API Gateway HTTP API) via @fastify/aws-lambda', () => {
  const build = () => {
    const app = createServiceApp({ service: 's', side: 'query', env: 'prod', pseudonymSecret: 'x', logLevel: 'silent' });
    registerQuery(app, {
      slug: 'demo',
      major: 1,
      name: 'WhoAmI',
      querySchema: { type: 'object' },
      handler: ({ actor }) => Promise.resolve(actor),
    });
    return { app, handler: awsLambdaFastify(app) };
  };

  it('exposes request.actor from mfp:uid and mfp:memberships', async () => {
    const { handler } = build();
    const res = (await handler(eventFor({ 'mfp:uid': 'u-1', 'mfp:memberships': 'fam-1:admin fam-2:member' }), context)) as {
      statusCode: number;
      body: string;
    };
    expect(res.statusCode).toBe(200);
    const actor = JSON.parse(res.body) as Record<string, unknown>;
    expect(actor).toMatchObject({
      userId: 'u-1',
      memberships: { 'fam-1': 'admin', 'fam-2': 'member' },
      type: 'user',
    });
    expect(actor.familyId).toBeUndefined();
  });

  it('reads what the authorizer of the MCP server verified, and with which AI client (ADR-0084 §8)', async () => {
    const { handler } = build();
    const event = eventFor({});
    const behind = (authorizer: object) => ({ ...event, requestContext: { ...event.requestContext, authorizer } }) as unknown as APIGatewayProxyEventV2;
    const lambda = { 'mfp:uid': 'u-1', 'mfp:memberships': 'fam-1:member', 'mfp:mcp-client': 'Claude' };
    const byMcp = (await handler(behind({ lambda }), context)) as { body: string };
    expect(JSON.parse(byMcp.body)).toMatchObject({ userId: 'u-1', familyId: 'fam-1', roles: ['member'], type: 'user', origin: { via: 'mcp', client: 'Claude' } });
    const byApp = (await handler(eventFor({ 'mfp:uid': 'u-1' }, { 'mfp:mcp-client': 'Claude' }), context)) as { body: string };
    expect(JSON.parse(byApp.body)).not.toHaveProperty('origin');
    expect(await handler(behind({ lambda: null }), context)).toMatchObject({ statusCode: 401 });
  });

  it('active family from the X-Family-Id header (checked against the memberships) or single membership', async () => {
    const { handler } = build();
    const active = (await handler(
      eventFor({ 'mfp:uid': 'u-1', 'mfp:memberships': '[fam-1:admin fam-2:member]' }, { 'x-family-id': 'fam-2' }),
      context,
    )) as { body: string };
    expect(JSON.parse(active.body)).toMatchObject({ familyId: 'fam-2', roles: ['member'] });

    const forged = (await handler(
      eventFor({ 'mfp:uid': 'u-1', 'mfp:memberships': 'fam-1:admin' }, { 'x-family-id': 'fam-9' }),
      context,
    )) as { body: string };
    expect(JSON.parse(forged.body).familyId).toBeUndefined();

    const single = (await handler(eventFor({ 'mfp:uid': 'u-1', 'mfp:memberships': 'fam-1:dependent' }), context)) as { body: string };
    expect(JSON.parse(single.body)).toMatchObject({ familyId: 'fam-1', roles: ['dependent'] });
  });

  it('no claims -> 401, and the x-dev-actor header never counts in prod', async () => {
    const { handler } = build();
    const res = (await handler(
      eventFor({}, { 'x-dev-actor': JSON.stringify({ userId: 'hacker', memberships: { f: 'admin' } }) }),
      context,
    )) as { statusCode: number };
    expect(res.statusCode).toBe(401);
  });

  it('parseMemberships ignores unknown roles', () => {
    expect(parseMemberships('a:admin b:owner c')).toEqual({ a: 'admin' });
  });
});
