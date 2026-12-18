import awsLambdaFastify from '@fastify/aws-lambda';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';
import { FAMILY, PEOPLE, familyFood, makeHarness } from './helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

type Page = { items: Array<{ foodId: string; name: string }>; nextCursor: string | null };

// The search failed in dev with a comma in the text (reported on 2026-12-18): the Lambda adapter turned "arroz," into
// ["arroz", ""] before the route, and the contract refused the array with 400 validation-failed. These cases go through
// the Lambda entry the way API Gateway HTTP API (payload v2) delivers the query string.
const queryPath = (name: string) => `/api/${SERVICE_SLUG}/v${API_MAJOR}/queries/${name}`;
type App = Parameters<typeof awsLambdaFastify>[0];
type Handler = (event: APIGatewayProxyEventV2, context: Context) => Promise<unknown>;
const handlers = new WeakMap<App, Handler>();
const viaLambda = async (app: App, params: Record<string, string>, name = 'SearchFoods') => {
  const path = queryPath(name);
  const handler = handlers.get(app) ?? (awsLambdaFastify(app, LAMBDA_OPTIONS) as unknown as Handler);
  handlers.set(app, handler);
  const query = { familyId: FAMILY, ...params };
  const event = {
    version: '2.0',
    routeKey: `GET ${path}`,
    rawPath: path,
    rawQueryString: new URLSearchParams(query).toString(),
    queryStringParameters: query,
    headers: {},
    requestContext: {
      requestId: 'req-1',
      http: { method: 'GET', path, sourceIp: '203.0.113.9', protocol: 'HTTP/1.1', userAgent: 't' },
      authorizer: { jwt: { claims: { 'mfp:uid': PEOPLE.marina.userId, 'mfp:memberships': `${FAMILY}:member` }, scopes: [] } },
    },
    isBase64Encoded: false,
  } as unknown as APIGatewayProxyEventV2;
  const res = (await handler(event, { awsRequestId: 'aws-1' } as Context)) as { statusCode: number; body: string };
  return { status: res.statusCode, body: JSON.parse(res.body) as Page & { code?: string } };
};

describe('RF-ALI-ALIMENTO-001 Buscar alimento por nome: texto com vírgula pela entrada Lambda', () => {
  it('[RF-ALI-ALIMENTO-001] C01 "arroz," e "ovo ," buscam como "arroz" e "ovo"', async () => {
    const h = await makeHarness();
    const plain = await viaLambda(h.app, { text: 'arroz' });
    expect(plain.status).toBe(200);
    expect(plain.body.items.length).toBeGreaterThan(0);
    for (const text of ['arroz,', ',arroz', 'arroz,,']) {
      const reply = await viaLambda(h.app, { text });
      expect(reply.status, `${text}: ${JSON.stringify(reply.body)}`).toBe(200);
      expect(reply.body.items.map((i) => i.foodId)).toEqual(plain.body.items.map((i) => i.foodId));
    }
    expect((await viaLambda(h.app, { text: 'ovo ,' })).status).toBe(200);
  });

  it('[RF-ALI-ALIMENTO-001] C01 "arroz, branco" busca como "arroz branco"', async () => {
    const h = await makeHarness();
    const spaced = await viaLambda(h.app, { text: 'arroz branco' });
    const comma = await viaLambda(h.app, { text: 'arroz, branco' });
    expect(comma.status, JSON.stringify(comma.body)).toBe(200);
    expect(comma.body.items.map((i) => i.foodId)).toEqual(spaced.body.items.map((i) => i.foodId));
  });

  it('[RF-ALI-ALIMENTO-001] a página seguinte de uma busca com vírgula também responde', async () => {
    const many = Array.from({ length: 30 }, (_, i) => familyFood({ foodId: `f-${i}`, name: `Arroz ${String(i + 1).padStart(2, '0')}` }));
    const h = await makeHarness(many);
    const page1 = await viaLambda(h.app, { text: 'arroz,' });
    expect(page1.status).toBe(200);
    expect(page1.body.nextCursor).toBeTruthy();
    const page2 = await viaLambda(h.app, { text: 'arroz,', cursor: page1.body.nextCursor as string });
    expect(page2.status, JSON.stringify(page2.body)).toBe(200);
    expect(page2.body.items.length).toBeGreaterThan(0);
  });

  it('[RF-ALI-RECEITA-001] C02 a busca de receitas também aceita vírgula ("frango, curry")', async () => {
    const h = await makeHarness();
    await seedRecipes(h.views, recipe({ name: 'Frango ao curry com arroz' }), recipe({ name: 'Feijoada' }));
    const reply = await viaLambda(h.app, { text: 'frango,' }, 'SearchRecipes');
    expect(reply.status, JSON.stringify(reply.body)).toBe(200);
    expect(reply.body.items.map((i) => i.name)).toEqual(['Frango ao curry com arroz']);
  });

  it('a entrada Lambda do serviço usa as opções do kit (sem dividir a query string por vírgula)', () => {
    const entry = readFileSync(new URL('../src/main/lambda.ts', import.meta.url), 'utf8');
    expect(entry).toMatch(/awsLambdaFastify\(app, LAMBDA_OPTIONS\)/);
  });
});
