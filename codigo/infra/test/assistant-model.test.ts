// The model of the assistant on the API of Anthropic (ADR-0095) and on Bedrock. No environment has one on Bedrock today.
import { App, Stack } from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import { describe, expect, it } from 'vitest';
import { assistantDashboard } from '../lib/services/assistant-dashboard.ts';
import { assistantModel, type AssistantModel } from '../lib/services/assistant-model.ts';

const model: AssistantModel = {
  provider: 'anthropic',
  id: 'claude-haiku-5-5',
  access: { organizationId: 'org', federationRuleId: 'fdrl_1', serviceAccountId: 'svac_1', workspaceId: 'wrkspc_1' },
  prices: { input: 0.11, output: 0.55, cacheRead: 0.011, cacheWrite: 0.1375 },
};

describe('the assistant on the API of Anthropic', () => {
  const stack = new Stack(new App(), 'agente', { env: { account: '111111111111', region: 'us-east-1' } });
  const logGroup = new logs.LogGroup(stack, 'Logs');
  const chat = new lambda.Function(stack, 'Chat', { logGroup, runtime: lambda.Runtime.NODEJS_LATEST, handler: 'index.handler', code: lambda.Code.fromInline('x') });
  assistantModel(stack, 'mfp-dev-agente', model, chat);
  assistantDashboard(stack, 'mfp-dev-assistente', logGroup, model);
  const template = Template.fromStack(stack);
  const statements = Object.values(template.findResources('AWS::IAM::Policy')).flatMap(({ Properties }) => Properties.PolicyDocument.Statement);

  it('lets the function use the content filter and prove who it is to Anthropic, and calls no model of Bedrock', () => {
    expect(statements.flatMap(({ Action }) => Action).sort()).toEqual(['bedrock:ApplyGuardrail', 'sts:GetWebIdentityToken']);
    expect(statements.find(({ Action }) => Action === 'sts:GetWebIdentityToken').Condition).toEqual({
      'ForAllValues:StringEquals': { 'sts:IdentityTokenAudience': ['https://api.anthropic.com'] },
      Null: { 'sts:IdentityTokenAudience': 'false' },
    });
  });

  it('gives the function the ids of the account, the filter, and no key', () => {
    template.hasResourceProperties('AWS::Lambda::Function', {
      Environment: {
        Variables: {
          MODEL_PROVIDER: 'anthropic',
          MODEL_ID: 'claude-haiku-5-5',
          MODEL_PRICES: '0.11,0.55,0.011,0.1375',
          MODEL_ORGANIZATION_ID: 'org',
          MODEL_FEDERATION_RULE_ID: 'fdrl_1',
          MODEL_SERVICE_ACCOUNT_ID: 'svac_1',
          MODEL_WORKSPACE_ID: 'wrkspc_1',
          GUARDRAIL_ID: Match.anyValue(),
          GUARDRAIL_VERSION: Match.anyValue(),
        },
      },
    });
  });

  it('has no chart of a model that Bedrock does not measure', () => {
    const [dashboard] = Object.values(template.findResources('AWS::CloudWatch::Dashboard'));
    const body = JSON.stringify(dashboard);
    expect(body).toContain('Filtro de conteúdo');
    expect(body).not.toContain('Modelo: ');
  });
});

describe('the assistant on Bedrock', () => {
  const stack = new Stack(new App(), 'agente', { env: { account: '111111111111', region: 'us-east-1' } });
  const chat = new lambda.Function(stack, 'Chat', { runtime: lambda.Runtime.NODEJS_LATEST, handler: 'index.handler', code: lambda.Code.fromInline('x') });
  assistantModel(stack, 'mfp-prod-agente', { provider: 'bedrock', id: 'us.anthropic.claude-haiku-5-5', prices: model.prices }, chat);
  const template = Template.fromStack(stack);
  const calls = Object.values(template.findResources('AWS::IAM::Policy'))
    .flatMap(({ Properties }) => Properties.PolicyDocument.Statement)
    .filter(({ Action }) => JSON.stringify(Action).includes('bedrock:'));

  it('calls one model, only in the United States and only through its profile', () => {
    const text = JSON.stringify(calls);
    expect(text).not.toContain('*');
    expect(new Set(text.match(/bedrock:us-[a-z]+-\d/g))).toEqual(new Set(['bedrock:us-east-1', 'bedrock:us-east-2', 'bedrock:us-west-2']));
    const direct = calls.filter(({ Resource }) => JSON.stringify(Resource).includes('foundation-model'));
    expect(direct).toMatchObject([{ Condition: { StringEquals: { 'bedrock:InferenceProfileArn': expect.stringContaining('inference-profile/us.anthropic.') } } }]);
  });

  it('always has the content filter', () => {
    template.hasResourceProperties('AWS::Lambda::Function', {
      Environment: { Variables: { MODEL_PROVIDER: 'bedrock', MODEL_ID: 'us.anthropic.claude-haiku-5-5', GUARDRAIL_ID: Match.anyValue(), GUARDRAIL_VERSION: Match.anyValue() } },
    });
  });
});
