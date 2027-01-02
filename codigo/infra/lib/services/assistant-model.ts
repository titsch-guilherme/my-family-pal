// The model of the assistant, on Amazon Bedrock or on the API of Anthropic (ADR-0095), and its content filter
// (RNF-AGENTE-SEG-015), which is the same with both.
import { createHash } from 'node:crypto';
import { Stack } from 'aws-cdk-lib';
import * as bedrock from 'aws-cdk-lib/aws-bedrock';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as lambda from 'aws-cdk-lib/aws-lambda';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';

export type AssistantModel = NonNullable<NonNullable<EnvConfig['assistant']>['model']>;

/** Regions behind the `us.` profiles called from us-east-1, of the models and of the filter (DEC-1001, DEC-1004). */
const REGIONS = ['us-east-1', 'us-east-2', 'us-west-2'] as const;
/** Spreads the filter like the model; required by the Standard tier, the only one that reads Portuguese. */
const FILTER_PROFILE = 'us.guardrail.v1:0';
/** What the filter answers in place of the text. The person only sees the notice of the assistant, in their language. */
const NO_TEXT = ' ';

const both = (type: string) => ({ type, inputStrength: 'MEDIUM', outputStrength: 'MEDIUM' });
/** Also reads the photos of the person: these four in every region of the profile. */
const withPhotos = (type: string) => ({ ...both(type), inputModalities: ['TEXT', 'IMAGE'] });
const FILTERS = [
  ...['HATE', 'INSULTS', 'SEXUAL', 'VIOLENCE'].map(withPhotos),
  both('MISCONDUCT'),
  // Only what the person writes can be an attack: the provider takes no other value for the answer.
  { type: 'PROMPT_ATTACK', inputStrength: 'MEDIUM', outputStrength: 'NONE' },
];

/** On Bedrock, the function calls this model and no other. */
const onBedrock = (fn: lambda.Function, id: string): void => {
  const { account, region } = Stack.of(fn);
  const profile = `arn:aws:bedrock:${region}:${account}:inference-profile/${id}`;
  const invoke = ['bedrock:InvokeModel', 'bedrock:InvokeModelWithResponseStream'];
  fn.addToRolePolicy(new iam.PolicyStatement({ actions: invoke, resources: [profile] }));
  fn.addToRolePolicy(
    new iam.PolicyStatement({
      actions: invoke,
      resources: REGIONS.map((each) => `arn:aws:bedrock:${each}::foundation-model/${id.replace(/^us\./, '')}`),
      conditions: { StringEquals: { 'bedrock:InferenceProfileArn': profile } },
    }),
  );
};

/** On the API of Anthropic, the function only proves who it is, and only to Anthropic. The rule there names this role. */
const onAnthropic = (fn: lambda.Function, access: Extract<AssistantModel, { provider: 'anthropic' }>['access']): void => {
  fn.addToRolePolicy(
    new iam.PolicyStatement({
      actions: ['sts:GetWebIdentityToken'],
      resources: ['*'],
      conditions: { 'ForAllValues:StringEquals': { 'sts:IdentityTokenAudience': ['https://api.anthropic.com'] }, Null: { 'sts:IdentityTokenAudience': 'false' } },
    }),
  );
  fn.addEnvironment('MODEL_ORGANIZATION_ID', access.organizationId);
  fn.addEnvironment('MODEL_FEDERATION_RULE_ID', access.federationRuleId);
  fn.addEnvironment('MODEL_SERVICE_ACCOUNT_ID', access.serviceAccountId);
  fn.addEnvironment('MODEL_WORKSPACE_ID', access.workspaceId);
};

/** Creates the filter, lets the function call this model with it and nothing else, and sets the variables it reads. */
export const assistantModel = (scope: Construct, prefix: string, model: AssistantModel, fn: lambda.Function): { readonly guardrail: bedrock.CfnGuardrail } => {
  const { account, region } = Stack.of(scope);
  const policy = { blockedInputMessaging: NO_TEXT, blockedOutputsMessaging: NO_TEXT, contentPolicyConfig: { filtersConfig: FILTERS, contentFiltersTierConfig: { tierName: 'STANDARD' } } };
  const guardrail = new bedrock.CfnGuardrail(scope, 'Guardrail', {
    name: `${prefix}-filter`,
    description: 'Harmful content and prompt attacks (RNF-AGENTE-SEG-015).',
    crossRegionConfig: { guardrailProfileArn: `arn:aws:bedrock:${region}:${account}:guardrail-profile/${FILTER_PROFILE}` },
    ...policy,
  });
  // A version is a copy of the filter: another description makes CloudFormation publish a new one when the filter changes.
  const version = new bedrock.CfnGuardrailVersion(scope, 'GuardrailVersion', {
    guardrailIdentifier: guardrail.attrGuardrailId,
    description: `filter ${createHash('sha256').update(JSON.stringify(policy)).digest('hex').slice(0, 12)}`,
  });

  if (model.provider === 'bedrock') onBedrock(fn, model.id);
  else onAnthropic(fn, model.access);
  fn.addToRolePolicy(
    new iam.PolicyStatement({
      actions: ['bedrock:ApplyGuardrail'],
      resources: [guardrail.attrGuardrailArn, ...REGIONS.map((each) => `arn:aws:bedrock:${each}:${account}:guardrail-profile/${FILTER_PROFILE}`)],
    }),
  );

  const { input, output, cacheRead, cacheWrite } = model.prices;
  fn.addEnvironment('MODEL_PROVIDER', model.provider);
  fn.addEnvironment('MODEL_ID', model.id);
  fn.addEnvironment('MODEL_PRICES', [input, output, cacheRead, cacheWrite].join(','));
  if (model.fields) fn.addEnvironment('MODEL_FIELDS', JSON.stringify(model.fields));
  if (model.outputTokens) fn.addEnvironment('TURN_OUTPUT_TOKENS', String(model.outputTokens));
  fn.addEnvironment('GUARDRAIL_ID', guardrail.attrGuardrailId);
  fn.addEnvironment('GUARDRAIL_VERSION', version.attrVersion);
  return { guardrail };
};
