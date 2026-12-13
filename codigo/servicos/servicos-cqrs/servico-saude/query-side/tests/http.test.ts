import awsLambdaFastify from '@fastify/aws-lambda';
import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import { describe, expect, it } from 'vitest';
import { localeOf } from '../src/adapters/inbound/http/routes.ts';
import { FAMILY, PEOPLE, makeHarness, queryUrl } from './helpers.ts';

describe('queries de saúde (HTTP)', () => {
  it('sem autenticação -> 401; parâmetro fora do contrato -> 400; sistema não consulta como membro', async () => {
    const h = await makeHarness();
    expect((await h.app.inject({ method: 'GET', url: `${queryUrl('ListGoals')}?familyId=${FAMILY}&memberId=guilherme` })).statusCode).toBe(401);
    expect((await h.get(PEOPLE.guilherme, 'ListGoals', { memberId: 'guilherme', status: 'qualquer' })).status).toBe(400);
    expect((await h.get({ userId: 'scheduler', type: 'system' }, 'ListGoals', { memberId: 'guilherme' })).status).toBe(403);
  });

  it('idioma dos nomes pelo Accept-Language', () => {
    expect(localeOf('en-GB,en;q=0.8')).toBe('en-US');
    expect(localeOf('pt-BR')).toBe('pt-BR');
    expect(localeOf(undefined)).toBe('pt-BR');
  });

  it('entrada Lambda lê as claims do autorizador', async () => {
    const h = await makeHarness();
    const handler = awsLambdaFastify(h.app);
    const path = queryUrl('ListGoals');
    const event = {
      version: '2.0',
      routeKey: `GET ${path}`,
      rawPath: path,
      rawQueryString: `familyId=${FAMILY}&memberId=marina`,
      queryStringParameters: { familyId: FAMILY, memberId: 'marina' },
      headers: {},
      requestContext: {
        requestId: 'req-1',
        http: { method: 'GET', path, sourceIp: '203.0.113.9', protocol: 'HTTP/1.1', userAgent: 't' },
        authorizer: { jwt: { claims: { 'mfp:uid': 'U-MARINA', 'mfp:memberships': `${FAMILY}:member` }, scopes: [] } },
      },
      isBase64Encoded: false,
    } as unknown as APIGatewayProxyEventV2;
    const res = (await handler(event, { awsRequestId: 'aws-1' } as Context)) as { statusCode: number; body: string };
    expect(res.statusCode, res.body).toBe(200);
    expect(JSON.parse(res.body)).toEqual({ items: [] });
  });
});
