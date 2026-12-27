// Copy of the operators' trail to the security account (RF-BKO-AUDIT-003, RN-BKO-AUDIT-004): the function and its access.
import { App } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { validate, type EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { DataStack } from '../lib/data-stack.ts';
// @ts-expect-error plain JavaScript of the Lambda, without types
import { archiveWith } from '../lib/functions/audit-archiver/archive.mjs';
import { ObservabilityStack } from '../lib/observability-stack.ts';
import { BackofficeDataStack } from '../lib/services/backoffice-data-stack.ts';

const image = (id: string) => ({
  PK: { S: 'DAY#2026-12-24' },
  SK: { S: `2026-12-24T12:00:00.000Z#${id}` },
  about: { S: 'family#f1' },
  expiresAt: { N: '1861704000' },
  id: { S: id },
  at: { S: '2026-12-24T12:00:00.000Z' },
  operatorId: { S: 'bia' },
  roles: { L: [{ S: 'support' }] },
  reason: { M: { category: { S: 'support' }, text: { S: 'Caso 4821' } } },
});
const event = (...ids: string[]) => ({ Records: ids.map((id) => ({ eventID: id, dynamodb: { SequenceNumber: `n-${id}`, NewImage: image(id) } })) });
const named = (name: string) => Object.assign(new Error('Caso 4821'), { name });

afterEach(() => vi.restoreAllMocks());

describe('audit-archiver', () => {
  it('writes each record once, whole and without the fields of the table', async () => {
    const put = vi.fn().mockResolvedValue({});
    expect(await archiveWith(put)(event('a'))).toEqual({ batchItemFailures: [] });
    const [object] = put.mock.calls[0] as [{ Key: string; Body: string }];
    expect(object).toMatchObject({ Key: '2026/12/24/2026-12-24T12:00:00.000Z-a.json', IfNoneMatch: '*', ChecksumAlgorithm: 'SHA256' });
    expect(JSON.parse(object.Body)).toEqual({ id: 'a', at: '2026-12-24T12:00:00.000Z', operatorId: 'bia', roles: ['support'], reason: { category: 'support', text: 'Caso 4821' } });
  });

  it('takes a record that is already there as done', async () => {
    const put = vi.fn().mockRejectedValueOnce(named('PreconditionFailed')).mockResolvedValue({});
    expect(await archiveWith(put)(event('a', 'b'))).toEqual({ batchItemFailures: [] });
    expect(put).toHaveBeenCalledTimes(2);
  });

  it('stops at the one that fails, and logs nothing of the record', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const put = vi.fn().mockResolvedValueOnce({}).mockRejectedValue(named('AccessDenied'));
    expect(await archiveWith(put)(event('a', 'b', 'c'))).toEqual({ batchItemFailures: [{ itemIdentifier: 'n-b' }] });
    expect(put).toHaveBeenCalledTimes(2);
    expect(log.mock.calls.join()).not.toMatch(/4821|bia/);
  });
});

describe('copy of the trail in an environment', () => {
  const synth = (auditArchiveAccount?: string) => {
    const { auditArchiveAccount: _none, ...backoffice } = dev.backoffice as NonNullable<EnvConfig['backoffice']>;
    const config: EnvConfig = { ...dev, account: '111111111111', backoffice: { ...backoffice, ...(auditArchiveAccount ? { auditArchiveAccount } : {}) } };
    const env = { account: config.account, region: config.region };
    const app = new App();
    const { key } = new DataStack(app, 'data', config, { env });
    const { alarms } = new ObservabilityStack(app, 'observability', config, { env });
    return Template.fromStack(new BackofficeDataStack(app, 'tables', config, key, { env, alarms }));
  };

  it('[RF-BKO-AUDIT-003] C01 the archiver only adds to the bucket, and cannot change the table', () => {
    const t = synth('222222222222');
    t.hasResourceProperties('AWS::Lambda::EventSourceMapping', {
      FunctionResponseTypes: ['ReportBatchItemFailures'],
      FilterCriteria: { Filters: [{ Pattern: JSON.stringify({ eventName: ['INSERT'] }) }] },
      DestinationConfig: { OnFailure: Match.anyValue() },
    });
    const actions = Object.values(t.findResources('AWS::IAM::Policy')).flatMap(({ Properties }) => Properties.PolicyDocument.Statement.flatMap(({ Action }: { Action: string | string[] }) => Action));
    expect(actions.filter((action) => /^(s3|dynamodb):/.test(action)).toSorted()).toEqual([
      'dynamodb:DescribeStream', 'dynamodb:GetRecords', 'dynamodb:GetShardIterator', 'dynamodb:ListStreams', 's3:PutObject',
    ]);
  });

  it('has no stream nor function without the account', () => {
    synth().resourceCountIs('AWS::Lambda::Function', 0);
  });

  it('is required in prod, with a real account', () => {
    const backoffice = dev.backoffice as NonNullable<EnvConfig['backoffice']>;
    expect(() => validate({ ...dev, account: '111111111111', backoffice: { ...backoffice, auditArchiveAccount: '' } })).toThrow(/RN-BKO-AUDIT-004/);
  });
});
