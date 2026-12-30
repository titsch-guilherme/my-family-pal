import type { CognitoAuthConfig } from '../adapters/outbound/auth/cognito-authenticator.ts';
import type { BedrockConfig } from '../adapters/outbound/llm/bedrock-language-model.ts';
import type { ClaudeAccess, ClaudeConfig } from '../adapters/outbound/llm/claude-language-model.ts';
import { DEFAULT_OUTPUT_TOKENS, type ModelPrices } from '../domain/limits.ts';
import type { RequestQuota } from '../ports/usage-repository.ts';

export type StoreKind = 'memory' | 'dynamodb';

/** Who runs the model (ADR-0095). The content filter is the same with both. */
export type ModelConfig = (
  | ({ readonly provider: 'bedrock' } & BedrockConfig)
  | ({ readonly provider: 'anthropic'; readonly access: ClaudeAccess; readonly guardrail: BedrockConfig['guardrail'] } & ClaudeConfig)
) & { readonly prices: ModelPrices };

export interface Config {
  /** `local` | `test` | `dev` | `prod` (the environment is a parameter). */
  readonly env: string;
  readonly store: StoreKind;
  /** Table `mfp-<env>-agente` (injected by the IaC). */
  readonly tableName: string | undefined;
  /** Of the conversations that people send to the team. */
  readonly sharedTableName: string | undefined;
  /** Bucket of the photos waiting to be read. `undefined`: no photos in this environment. */
  readonly photoBucket: string | undefined;
  /** Dependents with an account also send photos. Off unless the environment says so (RN-IA-CONVERSA-024). */
  readonly dependentPhotos: boolean;
  readonly port: number;
  /** Origin of the CQRS services (`https://<api of the environment>`): the only host the agent calls with the token. */
  readonly apiBaseUrl: string;
  /** Required outside local/test. */
  readonly cognito: CognitoAuthConfig | undefined;
  /** `undefined`: no model in this environment, and the assistant answers nobody. */
  readonly model: ModelConfig | undefined;
  readonly outputTokensPerCall: number;
  readonly quota: RequestQuota;
  readonly version: string;
  readonly logLevel: string | undefined;
  readonly pseudonymSecret: string | undefined;
}

type Vars = Readonly<Record<string, string | undefined>>;

const cognitoOf = (vars: Vars): CognitoAuthConfig | undefined => {
  const clientIds = (vars.COGNITO_CLIENT_IDS ?? '').split(',').map((id) => id.trim()).filter(Boolean);
  if (!vars.COGNITO_USER_POOL_ID || clientIds.length === 0) return undefined;
  return { userPoolId: vars.COGNITO_USER_POOL_ID, clientIds, requiredScope: vars.REQUIRED_SCOPE || undefined };
};

/** A number within a range, or the default when the variable is not set. */
const numberIn = (vars: Vars, name: string, fallback: number, [min, max]: readonly [number, number]): number => {
  const raw = vars[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < min || value > max) throw new Error(`${name} must be between ${min} and ${max}.`);
  return value;
};

/** Inference profile of the United States. `global.` and the other geographies would take conversations out of it (DEC-1001). */
const US_PROFILE = /^us\.[a-z0-9.:-]+$/;

/** The API of Anthropic takes the plain id; the adapter asks for the United States in every call. */
const CLAUDE_ID = /^claude-[a-z0-9-]+$/;

/** Ids that the console of Anthropic gives when the role of the function is registered there. */
const accessOf = (vars: Vars): ClaudeAccess => {
  const idOf = (name: string, shape: RegExp): string => {
    const id = vars[name] ?? '';
    if (!shape.test(id)) throw new Error(`${name} is missing or is not an id of the account of Anthropic.`);
    return id;
  };
  return {
    organizationId: idOf('MODEL_ORGANIZATION_ID', /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/),
    federationRuleId: idOf('MODEL_FEDERATION_RULE_ID', /^fdrl_[A-Za-z0-9]+$/),
    serviceAccountId: idOf('MODEL_SERVICE_ACCOUNT_ID', /^svac_[A-Za-z0-9]+$/),
    workspaceId: idOf('MODEL_WORKSPACE_ID', /^wrkspc_[A-Za-z0-9]+$/),
  };
};

const modelOf = (vars: Vars, local: boolean): Config['model'] => {
  const modelId = vars.MODEL_ID;
  if (!modelId) return undefined;
  const provider = vars.MODEL_PROVIDER || 'bedrock';
  if (provider !== 'bedrock' && provider !== 'anthropic') throw new Error(`Invalid MODEL_PROVIDER: ${provider}`);
  if (provider === 'bedrock' && !US_PROFILE.test(modelId)) throw new Error('MODEL_ID must be an inference profile that stays in the United States (us.…).');
  if (provider === 'anthropic' && !CLAUDE_ID.test(modelId)) throw new Error('MODEL_ID must be the id of a Claude model without a prefix (claude-…).');
  if (vars.AWS_REGION && !vars.AWS_REGION.startsWith('us-')) throw new Error('The model is only called from a region of the United States.');

  const prices = (vars.MODEL_PRICES ?? '').split(',').map((price) => (price.trim() === '' ? Number.NaN : Number(price)));
  if (prices.length !== 4 || !prices.every((price) => price >= 0)) throw new Error('MODEL_PRICES must have the four prices per million tokens: input,output,cache read,cache write.');
  const [input, output, cacheRead, cacheWrite] = prices as [number, number, number, number];

  const { GUARDRAIL_ID: id, GUARDRAIL_VERSION: version } = vars;
  if (!local && !(id && version)) throw new Error('GUARDRAIL_ID and GUARDRAIL_VERSION are required with a model outside local/test.');
  const model = {
    modelId,
    prices: { input, output, cacheRead, cacheWrite },
    guardrail: id && version ? { id, version } : undefined,
    fields: vars.MODEL_FIELDS ? (JSON.parse(vars.MODEL_FIELDS) as Record<string, unknown>) : undefined,
  };
  if (provider === 'bedrock') return { provider, ...model };
  return { provider, access: accessOf(vars), ...model };
};

/** Reads the environment configuration (set in IaC) and refuses dangerous combinations. */
export const loadConfig = (vars: Vars): Config => {
  const env = vars.SERVICE_ENV ?? 'local';
  const local = env === 'local' || env === 'test';
  const store = (vars.STORE ?? (local ? 'memory' : 'dynamodb')) as StoreKind;
  if (store !== 'memory' && store !== 'dynamodb') throw new Error(`Invalid STORE: ${String(store)}`);
  if (store === 'memory' && !local) throw new Error(`STORE=memory is only allowed in local/test (env=${env}).`);
  if (store === 'dynamodb' && !(vars.TABLE_NAME && vars.SHARED_TABLE_NAME)) throw new Error('TABLE_NAME and SHARED_TABLE_NAME are required with STORE=dynamodb.');

  const apiBaseUrl = vars.API_BASE_URL ?? (local ? 'http://127.0.0.1:4000' : undefined);
  if (!apiBaseUrl) throw new Error('API_BASE_URL is required.');
  if (!local && new URL(apiBaseUrl).protocol !== 'https:') throw new Error('API_BASE_URL must be https outside local/test.');

  const cognito = cognitoOf(vars);
  if (!local && !cognito) throw new Error('COGNITO_USER_POOL_ID and COGNITO_CLIENT_IDS are required outside local/test.');
  return {
    env,
    store,
    tableName: vars.TABLE_NAME,
    sharedTableName: vars.SHARED_TABLE_NAME,
    photoBucket: vars.PHOTO_BUCKET || undefined,
    dependentPhotos: vars.DEPENDENT_PHOTOS === 'true',
    port: Number(vars.PORT ?? 8080),
    apiBaseUrl,
    cognito,
    model: modelOf(vars, local),
    outputTokensPerCall: numberIn(vars, 'TURN_OUTPUT_TOKENS', DEFAULT_OUTPUT_TOKENS, [200, 8_000]),
    quota: { perMinute: numberIn(vars, 'REQUESTS_PER_MINUTE', 10, [1, 60]), perDay: numberIn(vars, 'REQUESTS_PER_DAY', 200, [1, 2_000]) },
    version: vars.SERVICE_VERSION ?? 'dev',
    logLevel: vars.LOG_LEVEL,
    pseudonymSecret: vars.PSEUDONYM_SECRET,
  };
};
