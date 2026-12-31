import { describe, expect, it } from 'vitest';
import { dev } from '../envs/dev.ts';
import { amplifyCustomHeaders, webHeaders } from '../lib/web-headers.ts';
import { realDrift, uncheckedTypes, type ResourceDrift } from '../scripts/drift.ts';

const LOG = 'arn:aws:logs:us-east-1:111111111111:log-group:/mfp/dev/api/access';
const config = { ...dev, account: '111111111111' };
const headers = Object.entries(webHeaders(config, {})).map(([key, value]) => ({ key, value }));

const modified = (ResourceType: string, PropertyPath: string, ExpectedValue: string, ActualValue: string): ResourceDrift => ({
  LogicalResourceId: 'Some',
  ResourceType,
  StackResourceDriftStatus: 'MODIFIED',
  PropertyDifferences: [{ PropertyPath, ExpectedValue, ActualValue }],
});

describe('weekly drift check (DEC-2463)', () => {
  it('passes over a value that AWS gives back in another form', () => {
    expect(
      realDrift([
        modified('AWS::ApiGatewayV2::Stage', '/AccessLogSettings/DestinationArn', `${LOG}:*`, LOG),
        modified('AWS::Amplify::App', '/CustomHeaders', amplifyCustomHeaders(config), JSON.stringify([{ pattern: '**', headers }])),
        modified('AWS::Amplify::Domain', '/SubDomainSettings/0/Prefix', '', 'null'),
        modified('AWS::Events::Archive', '/KmsKeyIdentifier', '', 'null'),
      ]),
    ).toEqual([]);
  });

  it('fails for the same property with another value', () => {
    const [, ...without] = headers;
    const changed = [
      modified('AWS::ApiGatewayV2::Stage', '/AccessLogSettings/DestinationArn', `${LOG}:*`, `${LOG}-other`),
      modified('AWS::Amplify::App', '/CustomHeaders', amplifyCustomHeaders(config), JSON.stringify([{ pattern: '**', headers: without }])),
      modified('AWS::Amplify::App', '/CustomHeaders', amplifyCustomHeaders(config), JSON.stringify([{ pattern: '**', headers: headers.map((each, at) => (at === 0 ? { ...each, value: 'x' } : each)) }])),
      modified('AWS::Amplify::App', '/CustomHeaders', amplifyCustomHeaders(config), 'null'),
      modified('AWS::Amplify::Domain', '/SubDomainSettings/0/Prefix', 'www', 'null'),
      modified('AWS::Events::Archive', '/KmsKeyIdentifier', '', 'arn:aws:kms:us-east-1:111111111111:key/other'),
    ];
    for (const drift of changed) expect(realDrift([drift]), drift.PropertyDifferences![0]!.ActualValue).toHaveLength(1);
  });

  it('fails for a property it does not know, even next to one it knows, and never tells the value', () => {
    const [known] = modified('AWS::Events::Archive', '/KmsKeyIdentifier', '', 'null').PropertyDifferences!;
    const topic = modified('AWS::SNS::Topic', '/Subscription', '[{"Endpoint":"someone@example.com","Protocol":"email"}]', 'null');
    const archive: ResourceDrift = { ...topic, ResourceType: 'AWS::Events::Archive', PropertyDifferences: [known!, { PropertyPath: '/RetentionDays', ExpectedValue: '30', ActualValue: '1' }] };
    const found = realDrift([topic, archive]);
    expect(found.map(({ what }) => what)).toEqual([['/Subscription'], ['/RetentionDays']]);
    expect(JSON.stringify(found)).not.toContain('someone@example.com');
  });

  it('fails for a resource that is gone, or modified with nothing to show', () => {
    const gone = { LogicalResourceId: 'Table', ResourceType: 'AWS::DynamoDB::GlobalTable' };
    expect(realDrift([{ ...gone, StackResourceDriftStatus: 'DELETED' }, { ...gone, StackResourceDriftStatus: 'MODIFIED' }, { ...gone, StackResourceDriftStatus: 'IN_SYNC' }])).toEqual([
      { id: 'Table', type: 'AWS::DynamoDB::GlobalTable', what: ['deleted'] },
      { id: 'Table', type: 'AWS::DynamoDB::GlobalTable', what: [] },
    ]);
  });

  it('counts by type what CloudFormation did not compare', () => {
    const resource = (LogicalResourceId: string, ResourceType: string) => ({ LogicalResourceId, ResourceType });
    const compared: ResourceDrift = { LogicalResourceId: 'Topic', ResourceType: 'AWS::SNS::Topic', StackResourceDriftStatus: 'IN_SYNC' };
    expect(uncheckedTypes([resource('Topic', 'AWS::SNS::Topic'), resource('A', 'AWS::IAM::Policy'), resource('B', 'Custom::X'), resource('C', 'AWS::IAM::Policy')], [compared])).toEqual([
      ['AWS::IAM::Policy', 2],
      ['Custom::X', 1],
    ]);
  });

  it('counts as not compared a resource that CloudFormation tried to compare and could not', () => {
    const unknown: ResourceDrift = { LogicalResourceId: 'Function', ResourceType: 'AWS::Lambda::Function', StackResourceDriftStatus: 'UNKNOWN' };
    expect(realDrift([unknown])).toEqual([]);
    expect(uncheckedTypes([unknown], [unknown])).toEqual([['AWS::Lambda::Function', 1]]);
  });
});
