import awsLambdaFastify from '@fastify/aws-lambda';
import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/main/config.ts';
import { createContainer } from '../src/main/container.ts';
import { composeReminders } from '../src/main/reminders.ts';
import { commandUrl, FAMILY, setup, testConfig } from './helpers.ts';

describe('Lambda entry point (API Gateway HTTP API v2 with the JWT authorizer)', () => {
  it('reads the claims of the authorizer and runs the command', async () => {
    const t = await setup();
    const path = commandUrl('CreateChore');
    const event = {
      version: '2.0',
      routeKey: `POST ${path}`,
      rawPath: path,
      rawQueryString: '',
      headers: { 'content-type': 'application/json', 'idempotency-key': 'lambda-key-0001' },
      requestContext: {
        requestId: 'req-1',
        http: { method: 'POST', path, sourceIp: '203.0.113.9', protocol: 'HTTP/1.1', userAgent: 't' },
        authorizer: { jwt: { claims: { 'mfp:uid': 'U-jessica', 'mfp:memberships': `${FAMILY}:member` }, scopes: [] } },
      },
      body: JSON.stringify({ familyId: FAMILY, title: 'Regar', assignment: { kind: 'open' } }),
      isBase64Encoded: false,
    } as unknown as APIGatewayProxyEventV2;
    const res = (await awsLambdaFastify(t.app)(event, { awsRequestId: 'aws-1' } as Context)) as { statusCode: number; body: string };
    expect(res.statusCode, res.body).toBe(200);
    expect(t.events('TaskCreated')).toHaveLength(1);
  });

  it('the AWS composition refuses the memory store, and the configuration refuses it outside local (ADR-0067)', async () => {
    await expect(createContainer(testConfig)).rejects.toThrow('ADR-0067');
    expect(() => loadConfig({ SERVICE_ENV: 'dev', STORE: 'memory' })).toThrow();
    expect(() => loadConfig({ SERVICE_ENV: 'dev' })).toThrow('TABLE_NAME');
    const table = { SERVICE_ENV: 'dev', TABLE_NAME: 'mfp-dev-x-write' };
    await expect(createContainer(loadConfig(table))).rejects.toThrow('CALENDAR_KMS_KEY_ID');
    await expect(composeReminders(loadConfig(table))).rejects.toThrow('REMINDER_QUEUE_URL');
    expect(loadConfig(table).readTableName).toBe('mfp-dev-x-read');
  });
});
