// Rules that must hold for every stack of an environment (cr01 TRV-003, TRV-012), checked on the dev and prod apps
// as `cdk synth` builds them (bin/env.ts, placeholder ids, cdk-nag on): the synth passes cdk-nag, wildcards stay on
// the actions that need them, the API exposes exactly the public routes below and nothing else without the JWT
// authorizer, only the functions that own the writes can write a write table, and every queue and Pipe has a DLQ.
// Needs the service bundles and the web builds, as the environment synth does.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { WILDCARD_RESOURCE_ACTIONS } from '../lib/nag.ts';
import { assertOpenCopy } from '../lib/services/alimentacao-stack.ts';

type Statement = { Effect: string; Action: string | string[]; Resource: unknown; Condition?: unknown };
type Resource = { Type: string; Properties?: Record<string, unknown> };
type StackTemplate = { name: string; resources: Record<string, Resource> };

const INFRA = join(import.meta.dirname, '..');
const outdirs: string[] = [];
afterAll(() => outdirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const synthEnv = (env: 'dev' | 'prod'): StackTemplate[] => {
  const outdir = mkdtempSync(join(tmpdir(), `mfp-env-stacks-${env}-`));
  outdirs.push(outdir);
  // The synth exits non-zero when cdk-nag reports an unacknowledged finding: the error keeps only those lines.
  const run = () => execFileSync(process.execPath, ['bin/env.ts'], {
    cwd: INFRA,
    env: {
      ...process.env,
      MFP_PLACEHOLDER_IDS: '1',
      MFP_AWS_ACCOUNT_DEV: '444444444444',
      MFP_AWS_ACCOUNT_PROD: '555555555555',
      MFP_AWS_ACCOUNT_SHARED: '333333333333',
      CDK_OUTDIR: outdir,
      CDK_CONTEXT_JSON: JSON.stringify({ env }),
    },
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  try {
    run();
  } catch (error) {
    const stderr = String((error as { stderr?: unknown }).stderr ?? '').replace(/\x1b\[[0-9;]*m/g, '');
    const findings = stderr.split('\n').filter((line) => /^(ERROR|WARNING) |^ {3}mfp-|Acknowledge with/.test(line));
    throw new Error(`cdk synth of ${env} failed:\n${findings.length > 0 ? findings.join('\n') : stderr.slice(-2000)}`);
  }
  return readdirSync(outdir)
    .filter((f) => f.endsWith('.template.json'))
    .map((f) => ({
      name: f.replace('.template.json', ''),
      resources: (JSON.parse(readFileSync(join(outdir, f), 'utf8')) as { Resources?: Record<string, Resource> }).Resources ?? {},
    }));
};

/** Where a template has a `null`, as `stack/logical id/property/…`. */
const nullsIn = (value: unknown, path: string): string[] => {
  if (value === null) return [path];
  return typeof value === 'object' ? Object.entries(value).flatMap(([key, inner]) => nullsIn(inner, `${path}/${key}`)) : [];
};

const ofType = (stack: StackTemplate, type: string) => Object.entries(stack.resources).filter(([, r]) => r.Type === type);
const statements = (stack: StackTemplate) =>
  ofType(stack, 'AWS::IAM::Policy').flatMap(([id, r]) =>
    ((r.Properties?.['PolicyDocument'] as { Statement: Statement[] }).Statement ?? []).map((s) => ({ id, ...s })),
  );
const actions = (s: Statement) => (Array.isArray(s.Action) ? s.Action : [s.Action]);

/** Routes with no authorizer: sign-in and token handler, invite preview, flags, waitlist; dev adds the E2E test accounts. */
const PUBLIC_ROUTES = {
  prod: [
    // The two MCP servers check the token themselves: their 401 says where to sign in (ADR-0062, ADR-0084).
    'ANY /mcp',
    'ANY /mcp',
    'GET /.well-known/oauth-protected-resource/mcp',
    'GET /.well-known/oauth-protected-resource/mcp',
    'GET /api/family/v1/queries/GetFeatureFlags',
    'GET /api/family/v1/queries/GetInvitePreview',
    // The open copy of the branded products (RN-IDF-SOBRE-009).
    'GET /api/nutrition/v1/open-data/open-food-facts',
    'POST /api/auth/v1/logout',
    'POST /api/auth/v1/password',
    'POST /api/auth/v1/refresh',
    'POST /api/auth/v1/token',
    'POST /api/family/v1/commands/ConfirmPasswordReset',
    'POST /api/family/v1/commands/RequestPasswordCode',
    'POST /api/family/v1/commands/ResendSignUpCode',
    'POST /api/family/v1/commands/SignUpWithPassword',
    'POST /api/waitlist/v1/commands/{name}',
    'POST /api/waitlist/v1/unsubscribe',
  ],
  dev: [
    'POST /api/auth/v1/session',
    'POST /api/backoffice/v1/commands/CreateTestOperator',
    'POST /api/backoffice/v1/commands/DeleteTestOperator',
    'POST /api/family/v1/commands/CreateTestAccount',
    'POST /api/family/v1/commands/DeleteTestAccount',
    'POST /api/family/v1/commands/SetTestAccountMcpAccess',
  ],
};

/** Functions allowed to write the write table of their service (policy id prefix in the service stack). */
// BaseCatalogLoad: the base catalog loads applied at deploy, partitions CATALOG#base and CATALOG#recipes-base only (ADR-0074 items 3 and 8).
// FoodSuggestions: the products the families register, in the operators' queue (RF-BKO-CATBASE-006).
// BaseFoodRecipes: the families' recipes that use a corrected item (RN-BKO-CATBASE-004).
// ManagementCommand and CatalogBatch: the operators' commands on the base catalog and their batches, with no access to a family's partition (ADR-0061).
// BrandedCatalogLoad: the branded products, on their own table (RF-ALI-ALIMENTO-020).
// McpGate: puts an AI client in the list of the person, or ends an access that is over (ADR-0084 §3).
// AdminCommand: the commands of the backoffice, one function per service that has them (ADR-0061).
// CalendarSync: when a calendar was last read, and the end of the ones whose owner left (ADR-0088).
// Reminders: what was last asked for of each chore and event. Intake and Delivery: the workers of the notifications (ADR-0089).
// DataErasure: what a deleted family leaves in the tables (RNF-PRIV-006).
const WRITE_TABLE_WRITERS = ['Command', 'AdminCommand', 'TestAccountPurge', 'InviteExpiry', 'Notifications', 'BaseCatalogLoad', 'ManagementCommand', 'CalendarSync', 'Reminders', 'Intake', 'Delivery', 'CatalogBatch', 'BaseFoodRecipes', 'BrandedCatalogLoad', 'FoodSuggestions', 'McpGate', 'DataErasure'];
const WRITE_ACTIONS = ['dynamodb:PutItem', 'dynamodb:UpdateItem', 'dynamodb:DeleteItem', 'dynamodb:BatchWriteItem'];

describe.each(['dev', 'prod'] as const)('environment app %s', (env) => {
  const stacks = synthEnv(env);
  const services = stacks.filter((s) => /^mfp-\w+-svc-/.test(s.name) && !s.name.endsWith('-data'));

  it('synthesizes with cdk-nag and has the service stacks', () => {
    expect(services.map((s) => s.name.replace(`mfp-${env}-`, '')).sort()).toEqual([
      'svc-agente',
      'svc-alimentacao',
      'svc-identidade-familia',
      'svc-lista-de-espera',
      'svc-notificacoes',
      'svc-saude',
      'svc-tarefas-e-calendario',
    ]);
  });

  it('has no null in a template: the synth takes it, and CloudFormation refuses the whole stack', () => {
    expect(stacks.flatMap(({ name, resources }) => nullsIn(resources, name))).toEqual([]);
  });

  it('puts Resource "*" only on actions with no resource-level permission (lib/nag.ts)', () => {
    const wildcard = stacks.flatMap((stack) =>
      statements(stack)
        .filter((s) => s.Effect === 'Allow' && s.Resource === '*')
        .flatMap((s) => actions(s).map((action) => `${stack.name} ${s.id} ${action}`)),
    );
    expect(wildcard.length).toBeGreaterThan(0);
    expect(wildcard.filter((line) => !WILDCARD_RESOURCE_ACTIONS.includes(line.split(' ')[2] ?? ''))).toEqual([]);
  });

  it('exposes exactly the public routes; every other route has an authorizer, of the user pools but in the API of the MCP server', () => {
    const routes = stacks.flatMap((stack) =>
      ofType(stack, 'AWS::ApiGatewayV2::Route').map(([, r]) => ({
        stack: stack.name,
        key: r.Properties?.['RouteKey'] as string,
        auth: (r.Properties?.['AuthorizationType'] as string | undefined) ?? 'NONE',
      })),
    );
    const expected = env === 'dev' ? [...PUBLIC_ROUTES.prod, ...PUBLIC_ROUTES.dev] : PUBLIC_ROUTES.prod;
    expect(routes.filter((r) => r.auth === 'NONE').map((r) => r.key).sort()).toEqual([...expected].sort());
    expect(new Set(routes.filter((r) => r.auth !== 'NONE' && r.stack !== `mfp-${env}-mcp-membros`).map((r) => r.auth))).toEqual(new Set(['JWT']));
    // Not vacuous: the services' command and query routes are there.
    expect(routes.filter((r) => r.auth === 'JWT').length).toBeGreaterThan(5);
  });

  it('svc-agente: streams the answers and refuses who has no session or scope', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-agente`)!;
    const methods = ofType(stack, 'AWS::ApiGateway::Method').map(([, { Properties: p }]) => p as Record<string, unknown> & { Integration: Record<string, unknown> });
    const open = methods.filter((m) => m['AuthorizationType'] === 'NONE');
    expect(new Set(open.map((m) => `${String(m['HttpMethod'])} ${String(m.Integration['Type'])}`))).toEqual(new Set(['OPTIONS MOCK']));
    const secured = methods.filter((m) => !open.includes(m));
    expect(secured.map((m) => m['HttpMethod']).sort()).toEqual(['GET', 'POST']);
    for (const method of secured) {
      expect(method).toMatchObject({
        AuthorizationType: 'COGNITO_USER_POOLS',
        AuthorizationScopes: ['mfp-agent/chat'],
        Integration: { ResponseTransferMode: 'STREAM', TimeoutInMillis: 150_000 },
      });
      expect(JSON.stringify(method.Integration['Uri'])).toContain('response-streaming-invocations');
    }
    // The team may let a request take up to 120 s (RN-BKO-USOIA-007): cut before, its end and its cost are never stored.
    const chat = ofType(stack, 'AWS::Lambda::Function').find(([id]) => id.startsWith('Chat'))!;
    expect(chat[1].Properties?.['Timeout']).toBe(150);
  });

  it('svc-agente: reaches its own table and nothing of the other services', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-agente`)!;
    // The operators' side has a case of its own.
    const tables = statements(stack).filter((s) => actions(s).some((action) => action.startsWith('dynamodb:')) && !s.id.startsWith('Admin'));
    expect(tables.length).toBeGreaterThan(0);
    for (const table of tables) {
      expect(actions(table)).not.toContain('dynamodb:Scan');
      expect(new Set(JSON.stringify(table.Resource).match(/mfp-(?:dev|prod)-[a-z-]+/g))).toEqual(new Set([`mfp-${env}-svc-agente-data`]));
    }
  });

  it('svc-agente: no function reads what a person sent to the team (ADR-0053 §5)', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-agente`)!;
    const onCopies = statements(stack).filter((s) => JSON.stringify(s.Resource).includes('SharedTable') && actions(s).some((action) => action.startsWith('dynamodb:')));
    const reads = onCopies.filter((s) => !actions(s).every((action) => ['dynamodb:PutItem', 'dynamodb:DeleteItem', 'dynamodb:BatchWriteItem'].includes(action)));
    // The answers and the erasure of a deleted account look for the copies to delete.
    expect(reads).toHaveLength(2);
    for (const read of reads) {
      expect(actions(read)).toEqual(['dynamodb:Query']);
      expect(read.Condition).toEqual({
        'ForAllValues:StringEquals': { 'dynamodb:Attributes': ['PK', 'SK', 'conversationId'] },
        StringEquals: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES' },
      });
    }
    // A write of a single item can return the one it replaces or deletes.
    const writesOfOne = onCopies.filter((s) => actions(s).some((action) => ['dynamodb:PutItem', 'dynamodb:DeleteItem'].includes(action)));
    expect(writesOfOne).toHaveLength(1);
    expect(writesOfOne[0]!.Condition).toEqual({ StringEqualsIfExists: { 'dynamodb:ReturnValues': 'NONE' } });
  });

  it('svc-agente: a photo is private, short-lived and only of the chat (ADR-0055)', () => {
    const data = services.concat(stacks).find((s) => s.name === `mfp-${env}-svc-agente-data`)!;
    const [[, photos], ...others] = ofType(data, 'AWS::S3::Bucket') as [[string, Resource]];
    expect(others).toEqual([]);
    expect(photos.Properties).toMatchObject({
      LifecycleConfiguration: { Rules: [{ ExpirationInDays: 1, Status: 'Enabled' }] },
      PublicAccessBlockConfiguration: { BlockPublicAcls: true, BlockPublicPolicy: true, IgnorePublicAcls: true, RestrictPublicBuckets: true },
      BucketEncryption: { ServerSideEncryptionConfiguration: [{ ServerSideEncryptionByDefault: { SSEAlgorithm: 'aws:kms' } }] },
      CorsConfiguration: { CorsRules: [{ AllowedMethods: ['PUT'], AllowedHeaders: ['content-type'] }] },
    });
    expect(photos.Properties).not.toHaveProperty('VersioningConfiguration');
    expect(JSON.stringify(photos.Properties?.['CorsConfiguration'])).not.toContain('"*"');

    const stack = services.find((s) => s.name === `mfp-${env}-svc-agente`)!;
    const reach = statements(stack).filter((s) => actions(s).some((action) => action.startsWith('s3:')));
    expect(reach.map((s) => [s.id.startsWith('ChatServiceRole'), actions(s)])).toEqual([
      [true, ['s3:PutObject', 's3:GetObject', 's3:DeleteObject']],
      [true, ['s3:ListBucket']],
      // Its part of the export of a person, in the bucket of the exports.
      [false, ['s3:PutObject']],
    ]);
    expect(JSON.stringify(reach[0]?.Resource)).toContain('/photos/*');
    // Off in prod (RN-IA-CONVERSA-024).
    expect(JSON.stringify(ofType(stack, 'AWS::Lambda::Function')).includes('"DEPENDENT_PHOTOS":"true"')).toBe(env === 'dev');
    // The other wildcards of the function are the ones of the tracing and of its identity for Anthropic, which has no resource.
    const wild = statements(stack).filter((s) => s.id.startsWith('ChatServiceRole') && JSON.stringify(s.Resource).includes('*'));
    expect(new Set(wild.flatMap(actions))).toEqual(new Set(['s3:PutObject', 's3:GetObject', 's3:DeleteObject', 'xray:PutTraceSegments', 'xray:PutTelemetryRecords', ...(env === 'dev' ? ['sts:GetWebIdentityToken'] : [])]));
  });

  it.each(['alimentacao', 'saude', 'tarefas-e-calendario'])('svc-%s-data: the mark of a deleted family leaves the read table on its own (DIV-2347)', (service) => {
    const tables = ofType(stacks.find((s) => s.name === `mfp-${env}-svc-${service}-data`)!, 'AWS::DynamoDB::GlobalTable').map(([, r]) => r.Properties as Record<string, unknown>);
    expect(tables.find((t) => t['TableName'] === `mfp-${env}-${service}-read`)?.['TimeToLiveSpecification']).toEqual({ AttributeName: 'expiresAt', Enabled: true });
  });

  it('svc-alimentacao: only the command of the people publishes the early copy, and only the projector takes it (ADR-0094)', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-alimentacao`)!;
    const publishers = statements(stack).filter((s) => actions(s).includes('events:PutEvents')).map(({ id }) => id.replace(/ServiceRole.*|Role.*/, ''));
    expect(publishers.sort()).toEqual(['Command', 'OutboxPipe']);
    const onBus = ofType(stack, 'AWS::Lambda::Function').map(([, r]) => r.Properties as Record<string, any>).filter((p) => p['Environment']?.Variables?.EVENT_BUS_NAME);
    expect(onBus.map((p) => p['FunctionName'])).toEqual([`mfp-${env}-alimentacao-command`]);
    const early = ofType(stack, 'AWS::Events::Rule').filter(([, r]) => JSON.stringify(r.Properties).includes('direct.')) as [string, Resource][];
    expect(early.map(([id]) => id.replace(/[0-9A-F]{8}$/, ''))).toEqual(['NutritionEvents']);
    expect((early[0]?.[1].Properties?.['EventPattern'] as { 'detail-type': unknown[] })['detail-type']).toEqual(
      ['mfp.nutrition.', 'mfp.family.', 'mfp.health.', 'direct.mfp.nutrition.', 'direct.mfp.family.MemberJoined.'].map((prefix) => ({ prefix })),
    );
  });

  it('svc-alimentacao: the branded products are on a table apart from the families and read from the load bucket', () => {
    const data = stacks.find((s) => s.name === `mfp-${env}-svc-alimentacao-data`)!;
    const stack = services.find((s) => s.name === `mfp-${env}-svc-alimentacao`)!;
    const tables = ofType(data, 'AWS::DynamoDB::GlobalTable').map(([, r]) => r.Properties ?? {});
    const branded = tables.filter((t) => String(t['TableName']).endsWith('-branded'));
    // The operators' batches have a bucket of their own (RF-BKO-CATBASE), so only the load bucket counts here.
    const reach = statements(stack).filter((s) => JSON.stringify(s.Resource).includes('load-artifacts'));
    const functions = ofType(stack, 'AWS::Lambda::Function').filter(([id]) => id.startsWith('BrandedCatalogLoad'));
    expect(branded).toHaveLength(1);
    expect(branded[0]).not.toHaveProperty('StreamSpecification');
    expect(functions).toHaveLength(1);
    expect(reach.map((s) => [s.id.replace(/ServiceRole.*/, ''), actions(s)]).sort()).toEqual([
      ['AdminQuery', ['s3:GetObject']],
      ['BrandedCatalogLoad', ['s3:GetObject']],
      ['Query', ['s3:GetObject']],
    ]);
    for (const s of reach) expect(JSON.stringify(s.Resource)).toContain('/alimentos-de-marca/*');
    // Whoever reads the ingredients of a family's records finds the branded ones too, and a branded code is no suggestion.
    const readers = ofType(stack, 'AWS::Lambda::Function').filter(([, r]) => JSON.stringify(r.Properties?.['Environment'] ?? {}).includes('BRANDED_TABLE_NAME')).map(([id]) => id.replace(/[0-9A-F]{8}$/, ''));
    expect(readers.sort()).toEqual(['AdminCommand', 'AdminQuery', 'BaseFoodRecipes', 'BrandedCatalogLoad', 'Command', 'FoodSuggestions', 'ManagementCommand', 'ManagementQuery', 'Query']);
    const collects = statements(stack).filter((s) => /^(FoodSuggestions|Management)/.test(s.id) && JSON.stringify(s.Resource).includes('Branded'));
    expect(collects.length).toBeGreaterThan(0);
    expect(collects.flatMap(actions).filter((action) => WRITE_ACTIONS.includes(action))).toEqual([]);
  });

  it('RNF-ESCAL-005: the public API takes the requests per second of its environment', () => {
    const stages = ofType(stacks.find((s) => s.name === `mfp-${env}-api`)!, 'AWS::ApiGatewayV2::Stage');
    expect(stages.map(([, r]) => r.Properties?.['DefaultRouteSettings'])).toEqual([{ ThrottlingBurstLimit: 200, ThrottlingRateLimit: 100 }]);
  });

  it('RN-IDF-SOBRE-009: the public file of ~46 MB has a low limit of its own, where there are branded products', () => {
    const limits = stacks.flatMap((stack) => ofType(stack, 'AWS::ApiGatewayV2::Stage')).map(([, r]) => (r.Properties?.['RouteSettings'] ?? {}) as Record<string, unknown>);
    const limit = limits.map((settings) => settings['GET /api/nutrition/v1/open-data/open-food-facts']).filter(Boolean);
    expect(limit).toEqual([{ ThrottlingBurstLimit: 5, ThrottlingRateLimit: 0.1 }]);
  });

  it.runIf(env === 'dev')('svc-agente: calls one model, only in the United States, always with the content filter', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-agente`)!;
    const calls = statements(stack).filter((s) => actions(s).some((action) => action.startsWith('bedrock:')));
    const text = JSON.stringify(calls);
    expect(text).not.toContain('*');
    expect(new Set(text.match(/bedrock:us-[a-z]+-\d/g))).toEqual(new Set(['bedrock:us-east-1', 'bedrock:us-east-2', 'bedrock:us-west-2']));
    const direct = calls.filter((s) => JSON.stringify(s.Resource).includes('foundation-model'));
    // The model is on the API of Anthropic (ADR-0095), which only takes the United States from the service. A model on
    // Bedrock is tested in assistant-model.test.ts.
    expect(direct).toEqual([]);

    const chat = ofType(stack, 'AWS::Lambda::Function').map(([, r]) => r.Properties as Record<string, any>).find((p) => p['FunctionName'] === `mfp-${env}-agente-chat`)!;
    expect(chat['Environment'].Variables).toMatchObject({ MODEL_PROVIDER: 'anthropic', MODEL_ID: expect.stringMatching(/^claude-/), GUARDRAIL_ID: expect.anything(), GUARDRAIL_VERSION: expect.anything() });
    const [[, guardrail]] = ofType(stack, 'AWS::Bedrock::Guardrail') as [[string, Resource]];
    const policy = guardrail.Properties?.['ContentPolicyConfig'] as { FiltersConfig: { Type: string; InputModalities?: string[] }[]; ContentFiltersTierConfig: unknown };
    expect(policy.FiltersConfig.map(({ Type }) => Type)).toContain('PROMPT_ATTACK');
    expect(policy.FiltersConfig.filter(({ InputModalities }) => InputModalities?.includes('IMAGE')).map(({ Type }) => Type)).toEqual(['HATE', 'INSULTS', 'SEXUAL', 'VIOLENCE']);
    // The only tier that reads Portuguese.
    expect(policy.ContentFiltersTierConfig).toEqual({ TierName: 'STANDARD' });
  });

  it.runIf(env === 'prod')('svc-agente: prod has no model, so it only says that it is unavailable until the owner approves one (DEC-2457)', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-agente`)!;
    expect(statements(stack).flatMap(actions).filter((action) => /^bedrock:|^sts:GetWebIdentityToken/.test(action))).toEqual([]);
    expect(ofType(stack, 'AWS::Bedrock::Guardrail')).toEqual([]);
    const chat = ofType(stack, 'AWS::Lambda::Function').map(([, r]) => r.Properties as Record<string, any>).find((p) => p['FunctionName'] === `mfp-${env}-agente-chat`)!;
    expect(Object.keys(chat['Environment'].Variables).filter((name) => /^(MODEL|GUARDRAIL)_/.test(name))).toEqual([]);
  });

  it('svc-agente: a proposal saved only in part reaches the alarms (ADR-0054 §5)', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-agente`)!;
    const [, filter] = ofType(stack, 'AWS::Logs::MetricFilter')[0]!;
    expect(filter.Properties).toMatchObject({ FilterPattern: '{ $.event = "proposal.not_undone" }', MetricTransformations: [{ MetricName: 'ProposalNotUndone', MetricValue: '1' }] });
    expect(ofType(stack, 'AWS::CloudWatch::Alarm').map(([, r]) => r.Properties)).toContainEqual(expect.objectContaining({ MetricName: 'ProposalNotUndone', Threshold: 0, AlarmActions: [expect.anything()] }));
  });

  it('svc-agente: a deleted account or family, and no other event, reaches the erasure of the history', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-agente`)!;
    const rules = ofType(stack, 'AWS::Events::Rule').filter(([id]) => !/^(DataExport|McpActionRecorded)/.test(id));
    expect(rules.map(([, rule]) => rule.Properties?.['EventPattern'])).toEqual([{ source: ['mfp/servico-identidade-familia'], 'detail-type': [{ prefix: 'mfp.family.UserAccountDeleted.' }, { prefix: 'mfp.family.FamilyDeleted.' }] }]);
  });

  it.each(['svc-alimentacao', 'svc-saude', 'svc-tarefas-e-calendario', 'svc-notificacoes', 'svc-agente'])('[RF-BKO-ACAO-007] %s: writes its part of an export, and only reads its own tables', (service) => {
    const stack = services.find((s) => s.name === `mfp-${env}-${service}`)!;
    const [[, rule]] = ofType(stack, 'AWS::Events::Rule').filter(([id]) => id.startsWith('DataExport')) as [[string, Resource]];
    expect(rule.Properties?.['EventPattern']).toEqual({ source: ['mfp/servico-identidade-familia'], 'detail-type': [{ prefix: 'mfp.family.UserDataExportRequested.' }] });
    const reach = statements(stack).filter((s) => s.id.startsWith('DataExportServiceRole') && actions(s).some((action) => /^(s3|dynamodb):/.test(action)));
    expect(reach.map(actions)).toEqual([['s3:PutObject'], ['dynamodb:GetItem', 'dynamodb:Query']]);
    expect(JSON.stringify(reach[0]?.Resource)).toContain('/*/parts/*');
    expect(JSON.stringify(reach[1]?.Resource)).not.toContain('*');
  });

  it.each([
    ['svc-alimentacao', ['FAMILY#*'], ['MemberLeft', 'MemberRemoved']],
    ['svc-saude', ['FAMILY#*'], ['MemberLeft', 'MemberRemoved']],
    ['svc-tarefas-e-calendario', ['FAMILY#*', 'EXTCAL#*', 'SYNC', 'REMINDERS'], ['MemberLeft', 'MemberRemoved'], ['dynamodb:GetItem', 'dynamodb:ConditionCheckItem']],
    ['svc-notificacoes', ['FAMILY#*'], ['MemberLeft', 'MemberRemoved']],
  ])('[RNF-PRIV-006] %s: a deleted family is erased 15 minutes later, by a rule of its own, and only what belongs to families', (service, partitions, ofMembers, commits: string[] = []) => {
    const stack = services.find((s) => s.name === `mfp-${env}-${service}`)!;
    const [[, rule]] = ofType(stack, 'AWS::Events::Rule').filter(([id]) => id.startsWith('DataErasure')) as [[string, Resource]];
    expect(rule.Properties?.['EventPattern']).toEqual({ source: ['mfp/servico-identidade-familia'], 'detail-type': ['FamilyDeleted', ...ofMembers].map((name) => ({ prefix: `mfp.family.${name}.` })) });
    const [[, queue]] = ofType(stack, 'AWS::SQS::Queue').filter(([id]) => id.startsWith('DataErasureQueue')) as [[string, Resource]];
    expect(queue.Properties).toMatchObject({ DelaySeconds: 900, VisibilityTimeout: 720, RedrivePolicy: { maxReceiveCount: 5 } });
    const reach = statements(stack).filter((s) => s.id.startsWith('DataErasureServiceRole') && actions(s).some((action) => action.startsWith('dynamodb:')));
    expect(reach.map((s) => [actions(s), s.Condition])).toEqual([[['dynamodb:Query', 'dynamodb:BatchWriteItem', 'dynamodb:PutItem', 'dynamodb:DeleteItem', ...commits], { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': partitions } }]]);
    expect(JSON.stringify(reach[0]?.Resource)).not.toContain('*');
    expect(ofType(stack, 'AWS::CloudWatch::Alarm').filter(([id]) => id.startsWith('DataErasure'))).toHaveLength(env === 'prod' ? 1 : 0);
  });

  it('[RF-BKO-ACAO-007] the files of the exports are private and last little more than the 7 days', () => {
    const data = services.concat(stacks).find((s) => s.name === `mfp-${env}-svc-identidade-familia-data`)!;
    const [[, bucket]] = ofType(data, 'AWS::S3::Bucket') as [[string, Resource]];
    expect(bucket.Properties).toMatchObject({
      LifecycleConfiguration: { Rules: [{ ExpirationInDays: 8, Status: 'Enabled' }] },
      PublicAccessBlockConfiguration: { BlockPublicAcls: true, BlockPublicPolicy: true, IgnorePublicAcls: true, RestrictPublicBuckets: true },
      BucketEncryption: { ServerSideEncryptionConfiguration: [{ ServerSideEncryptionByDefault: { SSEAlgorithm: 'aws:kms' } }] },
    });
    expect(bucket.Properties).not.toHaveProperty('VersioningConfiguration');
  });

  it('svc-agente: the operators reach the counts and the settings, never a conversation, and the chat cannot change the settings', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-agente`)!;
    const keys = (statement: Statement): string => JSON.stringify(statement.Condition ?? 'every key');
    const onTable = statements(stack).filter((s) => JSON.stringify(s.Resource).includes(`mfp-${env}-svc-agente-data`));
    const operators = onTable.filter(({ id }) => id.startsWith('Admin'));
    for (const statement of operators) {
      if (JSON.stringify(statement.Resource).includes('/index/')) expect(JSON.stringify(statement.Resource)).toContain('/index/byMonth');
      else expect(keys(statement)).toMatch(/^\{"ForAllValues:StringLike":\{"dynamodb:LeadingKeys":\["SETTINGS\*"(,"USAGE#CUTS","USAGE#SIGNALS")?(,"IDEMPOTENCY#\*")?\]\}\}$/);
    }
    const writers = operators.filter((s) => actions(s).some((a) => a !== 'dynamodb:GetItem' && a !== 'dynamodb:Query'));
    expect(writers.map(({ id }) => id)).toEqual([expect.stringMatching(/^AdminCommand/)]);
    const denied = onTable.filter((s) => s.Effect === 'Deny');
    expect(denied.map((s) => [s.id.startsWith('Chat'), keys(s)])).toEqual([[true, '{"ForAnyValue:StringLike":{"dynamodb:LeadingKeys":["SETTINGS*"]}}']]);
  });

  it('mcp-membros: in both environments, with the gate of the token', () => {
    expect(stacks.some((s) => s.name === `mfp-${env}-mcp-membros`)).toBe(true);
    expect(JSON.stringify(stacks)).toMatch(/MCP_SERVER_URL/);
  });

  it('[RF-IA-MCP-002] C03 O token do cliente não abre o resto: the services take the token of the server on an API apart', () => {
    const stack = stacks.find((s) => s.name === `mfp-${env}-mcp-membros`)!;
    const [[authorizerId, authorizer], ...others] = ofType(stack, 'AWS::ApiGatewayV2::Authorizer') as [[string, Resource]];
    expect(others).toEqual([]);
    // Kept, the answer about one operation would be given to the others of the same route.
    expect(authorizer.Properties).toMatchObject({ AuthorizerType: 'REQUEST', AuthorizerResultTtlInSeconds: 0, EnableSimpleResponses: true, IdentitySource: ['$request.header.Authorization'] });
    expect(JSON.stringify(authorizer.Properties?.['AuthorizerUri'])).toContain('McpAuthorizer');
    const routes = ofType(stack, 'AWS::ApiGatewayV2::Route').map(([, { Properties: p }]) => ({ key: p?.['RouteKey'], own: JSON.stringify(p?.['ApiId']).includes('ServicesApi'), by: (p?.['AuthorizerId'] as { Ref: string } | undefined)?.Ref }));
    const services = ['family', 'nutrition', 'health'].flatMap((slug) => [`GET /api/${slug}/v1/queries/{name}`, `POST /api/${slug}/v1/commands/{name}`]);
    expect(routes.filter(({ own }) => own).sort((a, b) => String(a.key).localeCompare(String(b.key)))).toEqual(services.sort((a, b) => a.localeCompare(b)).map((key) => ({ key, own: true, by: authorizerId })));
    expect(routes.filter(({ own }) => !own).map(({ key }) => key).sort()).toEqual(['ANY /mcp', 'GET /.well-known/oauth-protected-resource/mcp']);
  });

  it('mcp-membros: reaches its own table, three functions and the bus, and cannot sign', () => {
    const stack = stacks.find((s) => s.name === `mfp-${env}-mcp-membros`)!;
    const reach = statements(stack).map((s) => [actions(s), JSON.stringify(s.Resource)] as const);
    const of = (prefix: string) => reach.filter(([names]) => names.some((name) => name.startsWith(prefix)));
    expect(of('dynamodb:')).toEqual([
      [['dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:UpdateItem', 'dynamodb:DeleteItem'], expect.stringMatching(/^{"Fn::GetAtt":\["Table/)],
      // The removal of the clients nobody uses only asks which ones are in use.
      [['dynamodb:GetItem'], expect.stringMatching(/^{"Fn::GetAtt":\["Table/)],
    ]);
    const [[invoke, functions], ...more] = of('lambda:') as [readonly [string[], string]];
    expect([invoke, more]).toEqual([['lambda:InvokeFunction'], []]);
    expect([...functions.matchAll(/FnGetAtt(Mcp[A-Z][a-z]+)/g)].map(([, name]) => name).sort()).toEqual(['McpControls', 'McpGate', 'McpToken']);
    expect(functions).not.toContain('*');
    expect(statements(stack).filter((s) => actions(s).includes('events:PutEvents')).map((s) => s.Condition)).toEqual([{ StringEquals: { 'events:source': 'mfp/mcp-membros' } }]);
    expect(of('kms:').flatMap(([names]) => names)).not.toContain('kms:Sign');
    // Of the pool, only the name and the callbacks each AI client registered (ADR-0093).
    // The removal is of a function apart, which has no route.
    expect(of('cognito-idp:').map(([names]) => names)).toEqual([
      ['cognito-idp:DescribeUserPoolClient'],
      ['cognito-idp:ListUserPoolClients', 'cognito-idp:DescribeUserPoolClient', 'cognito-idp:DeleteUserPoolClient'],
    ]);
    expect([...of('bedrock:'), ...of('s3:')]).toEqual([]);
  });

  it('[RF-IA-MCP-009] the E2E of the MCP reads its key and its client, only from the Environment of this account', () => {
    const roles = stacks.flatMap((s) => ofType(s, 'AWS::IAM::Role').map(([id, role]) => ({ id, stack: s, role }))).filter(({ role }) => String(role.Properties?.['RoleName']).endsWith('-ci-e2e'));
    expect(roles.map(({ role }) => role.Properties?.['RoleName'])).toEqual(env === 'dev' ? ['mfp-dev-ci-e2e'] : []);
    for (const { id, stack, role } of roles) {
      const subjects = (role.Properties as { AssumeRolePolicyDocument: { Statement: Array<{ Condition: { StringEquals: Record<string, unknown> } }> } }).AssumeRolePolicyDocument.Statement.map(({ Condition }) => Condition.StringEquals['token.actions.githubusercontent.com:sub']);
      expect(subjects.flat()).toEqual([expect.stringMatching(/^repo:[\w-]+\/[\w-]+:environment:dev$/), expect.stringMatching(/^repo:[\w-]+@\d+\/[\w-]+@\d+:environment:dev$/)]);
      const reach = ofType(stack, 'AWS::IAM::Policy').filter(([, policy]) => JSON.stringify(policy.Properties?.['Roles']).includes(id));
      const allowed = reach.flatMap(([, policy]) => (policy.Properties as { PolicyDocument: { Statement: Array<{ Action: string | string[] }> } }).PolicyDocument.Statement.flatMap(({ Action }) => Action));
      expect(allowed.sort()).toEqual(['secretsmanager:DescribeSecret', 'secretsmanager:GetSecretValue', 'ssm:DescribeParameters', 'ssm:GetParameter', 'ssm:GetParameterHistory', 'ssm:GetParameters']);
    }
  });

  it('DEC-2453: one function signs the token for the services, and another only reads the public key', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-identidade-familia`)!;
    const [[keyId, key], ...others] = ofType(stack, 'AWS::KMS::Key') as [[string, Resource]];
    expect(others).toEqual([]);
    expect(key.Properties).toMatchObject({ KeySpec: 'RSA_2048', KeyUsage: 'SIGN_VERIFY' });
    const uses = statements(stack).filter((s) => JSON.stringify(s.Resource).includes(keyId)).map((s) => [s.id.replace(/ServiceRole.*/, ''), actions(s)]);
    expect(uses.sort()).toEqual([['McpAuthorizer', ['kms:GetPublicKey']], ['McpToken', ['kms:Sign']]]);
    expect(statements(stack).filter((s) => s.id.startsWith('McpTokenServiceRole') && actions(s).some((a) => a.startsWith('dynamodb:'))).map(actions)).toEqual([['dynamodb:GetItem', 'dynamodb:Query']]);
    // By their keys: it writes items and removes none, and nothing here goes through the table.
    expect(statements(stack).filter((s) => s.id.startsWith('McpGateServiceRole') && JSON.stringify(s.Resource).includes('WriteTable')).map(actions)).toEqual([['dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:PutItem']]);
    // Of what this service has, the gate only adds the last use of a client to the read table.
    const gate = statements(stack).filter((s) => s.id.startsWith('McpGate') && JSON.stringify(s.Resource).includes('ReadTable'));
    expect(gate.map((s) => [actions(s), s.Condition])).toEqual([[['dynamodb:PutItem'], { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': ['USER#*'] } }]]);
  });

  it('[RF-IA-MCP-006] C01 Ação com o nome do cliente: the record comes by a queue, from this server only, to the log of the actions', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-agente`)!;
    const rules = ofType(stack, 'AWS::Events::Rule').filter(([id]) => id.startsWith('McpActionRecorded'));
    expect(rules.map(([, r]) => r.Properties?.['EventPattern'])).toEqual([{ source: ['mfp/mcp-membros'], 'detail-type': [{ prefix: 'mfp.mcp.MemberActionRecorded.' }] }]);
    const queue = ofType(stack, 'AWS::SQS::Queue').find(([id]) => id.startsWith('McpActionsQueue'))!;
    expect(queue[1].Properties).toHaveProperty('RedrivePolicy');
    const partitions = (id: string) => statements(stack).filter((s) => s.id.startsWith(id) && actions(s).some((a) => a.startsWith('dynamodb:'))).map((s) => [actions(s), s.Condition]);
    // The changes, and the lookups of the data of someone else: DynamoActionLog keeps each kind in its own partitions.
    expect(partitions('McpActionsServiceRole')).toEqual([[['dynamodb:PutItem'], { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': ['USER#*#ACTIONS', 'FAMILY#*#ACTIONS', 'USER#*#LOOKUPS', 'FAMILY#*#LOOKUPS'] } }]]);
    expect(partitions('McpControlsServiceRole')).toEqual([[['dynamodb:GetItem'], { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': ['SETTINGS*'] } }]]);
  });

  it('the web origin sends the MCP server and its metadata to the API before any page', () => {
    const [[, amplify]] = ofType(stacks.find((s) => s.name === `mfp-${env}-preview`)!, 'AWS::Amplify::App') as [[string, Resource]];
    const sources = (amplify.Properties?.['CustomRules'] as Array<{ Source: string; Status: string }>).map(({ Source, Status }) => `${Source} ${Status}`);
    expect(sources.slice(0, 4)).toEqual(['/api/<*> 200', '/mcp 200', '/.well-known/oauth-protected-resource/mcp 200', '/invite/<*> 200']);
  });

  it('svc-tarefas-e-calendario: only the calendar sync opens the links and tokens, with a key of their own (RNF-SEG-021)', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-tarefas-e-calendario`)!;
    const key = statements(stack).filter((s) => JSON.stringify(s.Resource).includes('CalendarKey'));
    expect(key.map((s) => [s.id.replace(/ServiceRole.*/, ''), actions(s).sort()]).sort()).toEqual([
      ['CalendarSync', ['kms:Decrypt']],
      ['Command', ['kms:Encrypt', 'kms:GenerateDataKey*', 'kms:ReEncrypt*']],
    ]);
  });

  it('svc-tarefas-e-calendario: the calendar sync gets only the events that change a connected calendar, few at a time', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-tarefas-e-calendario`)!;
    const rules = ofType(stack, 'AWS::Events::Rule').map(([, r]) => r.Properties as Record<string, any>).filter((r) => /calendar-s/.test(r['Name']));
    expect(Object.fromEntries(rules.map((r) => [r['Name'].replace(`mfp-${env}-tarefas-e-calendario-`, ''), r['ScheduleExpression'] ?? r['EventPattern']['detail-type'].map(({ prefix }: { prefix: string }) => prefix)]))).toEqual({
      'calendar-sync': ['mfp.planner.ExternalCalendarAdded.', 'mfp.planner.ExternalCalendarUpdated.', 'mfp.planner.ExternalCalendarRemoved.', 'mfp.planner.CalendarAccountDisconnected.'],
      'calendar-sync-family': ['mfp.family.MemberLeft.', 'mfp.family.MemberRemoved.', 'mfp.family.FamilyDeleted.'],
      'calendar-sweep': 'rate(1 minute)',
    });
    const mappings = ofType(stack, 'AWS::Lambda::EventSourceMapping').map(([, m]) => m.Properties as Record<string, unknown>).filter((m) => JSON.stringify(m['EventSourceArn']).includes('CalendarSyncQueue'));
    expect(mappings).toMatchObject([{ BatchSize: 1, ScalingConfig: { MaximumConcurrency: 5 }, FunctionResponseTypes: ['ReportBatchItemFailures'] }]);
  });

  it('svc-tarefas-e-calendario: the reminders take one message in each call, so that a big family has the whole time of the function', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-tarefas-e-calendario`)!;
    const mappings = ofType(stack, 'AWS::Lambda::EventSourceMapping').map(([, m]) => m.Properties as Record<string, unknown>).filter((m) => JSON.stringify(m['EventSourceArn']).includes('RemindersQueue'));
    expect(mappings).toMatchObject([{ BatchSize: 1, ScalingConfig: { MaximumConcurrency: 5 }, FunctionResponseTypes: ['ReportBatchItemFailures'] }]);
  });

  it('svc-notificacoes: the titles are encrypted by who asks and opened only by the delivery (RNF-PRIV-019)', () => {
    const users = services.flatMap((stack) =>
      statements(stack)
        .filter((s) => JSON.stringify(s.Resource).includes('ReminderKey'))
        .map((s) => [stack.name.replace(`mfp-${env}-`, ''), s.id.replace(/ServiceRole.*/, ''), actions(s).sort()]),
    );
    expect(users.sort()).toEqual([
      ['svc-notificacoes', 'Delivery', ['kms:Decrypt']],
      ['svc-tarefas-e-calendario', 'Reminders', ['kms:Encrypt', 'kms:GenerateDataKey*', 'kms:ReEncrypt*']],
    ]);
  });

  it('svc-notificacoes: the intake gets every event it handles, and no other', () => {
    const source = readFileSync(join(INFRA, '../servicos/servicos-cqrs/servico-notificacoes/command-side/src/application/intake.ts'), 'utf8');
    const handled = [...source.matchAll(/case '(\w+\.\w+)':/g)].map(([, name]) => `mfp.${name}.`).sort();
    const rules = ofType(services.find((s) => s.name === `mfp-${env}-svc-notificacoes`)!, 'AWS::Events::Rule').filter(([, r]) => /-intake(-family)?$/.test(String(r.Properties?.['Name'])));
    const asked = rules.flatMap(([, r]) => (r.Properties?.['EventPattern'] as { 'detail-type': { prefix: string }[] })['detail-type'].map(({ prefix }) => prefix));
    expect(rules).toHaveLength(2);
    expect(asked.filter((prefix) => !prefix.startsWith('direct.')).sort()).toEqual(handled);
  });

  it('svc-notificacoes is there before the planner asks it for a reminder', () => {
    const { artifacts } = JSON.parse(readFileSync(join(outdirs.find((dir) => dir.includes(`-${env}-`))!, 'manifest.json'), 'utf8')) as { artifacts: Record<string, { dependencies?: string[] }> };
    expect(artifacts[`mfp-${env}-svc-tarefas-e-calendario`]?.dependencies).toContain(`mfp-${env}-svc-notificacoes`);
  });

  it('svc-notificacoes: only the intake makes schedules, in the group of the service, and they reach only the deliveries', () => {
    const stack = services.find((s) => s.name === `mfp-${env}-svc-notificacoes`)!;
    const schedules = statements(stack).filter((s) => actions(s).some((a) => a.startsWith('scheduler:') || a === 'iam:PassRole'));
    expect(schedules.map((s) => [s.id.replace(/ServiceRole.*/, ''), actions(s)])).toEqual([
      ['Intake', ['scheduler:CreateSchedule', 'scheduler:DeleteSchedule']],
      ['Intake', ['iam:PassRole']],
    ]);
    expect(JSON.stringify(schedules[0]!.Resource)).toContain(`:schedule/mfp-${env}-notificacoes/*`);
    const role = statements(stack).filter((s) => s.id.startsWith('SchedulerRole'));
    expect(role).toHaveLength(1);
    expect(JSON.stringify(role[0]!.Resource)).toContain('DeliveryQueue');
  });

  it('the web origin lets the web-app call the API of the assistant', () => {
    const preview = stacks.find((s) => s.name === `mfp-${env}-preview`)!;
    const [[, amplify]] = ofType(preview, 'AWS::Amplify::App') as [[string, Resource]];
    expect(JSON.stringify(amplify.Properties?.['CustomHeaders'])).toMatch(
      new RegExp(`connect-src[^;]*dataplane[^;]*mfp${env}agentapiid[^;]*mfp-${env}-agente-photos-\\d{12}\\.s3\\.us-east-1`, 'i'),
    );
  });

  it.each(['svc-alimentacao', 'svc-identidade-familia', 'svc-lista-de-espera', 'svc-notificacoes', 'svc-saude', 'svc-tarefas-e-calendario'])(
    '%s: only the functions that own the writes can write the write table',
    (service) => {
      const stack = services.find((s) => s.name === `mfp-${env}-${service}`)!;
      const writers = statements(stack)
        .filter((s) => s.Effect === 'Allow' && actions(s).some((a) => WRITE_ACTIONS.includes(a)))
        .filter((s) => JSON.stringify(s.Resource).includes('WriteTable'))
        .map((s) => s.id);
      expect(writers.length).toBeGreaterThan(0);
      expect(writers.filter((id) => !WRITE_TABLE_WRITERS.some((w) => id.startsWith(`${w}ServiceRole`)))).toEqual([]);
    },
  );

  it('RN-BKO-CATBASE-001: the operators reach only the base catalog of the nutrition tables', () => {
    const tables = statements(services.find((s) => s.name === `mfp-${env}-svc-alimentacao`)!).filter((s) => /^(Management|CatalogBatch)/.test(s.id) && /WriteTable|ReadTable/.test(JSON.stringify(s.Resource)));
    const reach = tables.map((s) => [s.id.replace(/ServiceRole.*/, ''), actions(s), s.Condition]);
    const partitions = (...keys: string[]) => ({ 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': keys } });
    expect(reach).toEqual([
      ['ManagementCommand', ['dynamodb:GetItem', 'dynamodb:BatchGetItem', 'dynamodb:Query', 'dynamodb:PutItem', 'dynamodb:BatchWriteItem', 'dynamodb:DeleteItem', 'dynamodb:UpdateItem'], partitions('CATALOG#*', 'IDEMP#*')],
      ['ManagementQuery', ['dynamodb:GetItem', 'dynamodb:BatchGetItem', 'dynamodb:Query'], partitions('CATALOG#*')],
      ['CatalogBatch', ['dynamodb:GetItem', 'dynamodb:BatchGetItem', 'dynamodb:Query', 'dynamodb:PutItem', 'dynamodb:BatchWriteItem', 'dynamodb:DeleteItem'], partitions('CATALOG#*')],
    ]);
  });

  it('RF-BKO-CATBASE-002: the files of the batches are private, kept for 30 days and sent only from the dashboard', () => {
    const buckets = ofType(services.find((s) => s.name === `mfp-${env}-svc-alimentacao`)!, 'AWS::S3::Bucket');
    expect(buckets).toHaveLength(1);
    for (const [, { Properties }] of buckets) {
      expect(Properties).toMatchObject({
        PublicAccessBlockConfiguration: { BlockPublicAcls: true, BlockPublicPolicy: true, IgnorePublicAcls: true, RestrictPublicBuckets: true },
        LifecycleConfiguration: { Rules: [{ ExpirationInDays: 30, Status: 'Enabled' }] },
        CorsConfiguration: { CorsRules: [{ AllowedMethods: ['PUT'] }] },
      });
      expect(JSON.stringify(Properties?.['CorsConfiguration'])).toContain(`"https://admin.${env === 'dev' ? 'dev.' : ''}my-family-pal.com"`);
      expect(JSON.stringify(Properties?.['CorsConfiguration'])).not.toContain('"*"');
    }
  });

  it('ADR-0061: every operation of the base catalog has its own route on the management API', () => {
    const served = (side: string) =>
      [...readFileSync(new URL(`../../servicos/servicos-cqrs/servico-alimentacao/${side}/src/adapters/inbound/http/management-routes.ts`, import.meta.url), 'utf8').matchAll(/admin\.(?:command|query)\((\w+)/g)].map(([, name]) => name);
    const routes = stacks.flatMap((stack) => ofType(stack, 'AWS::ApiGatewayV2::Route')).map(([, r]) => String(r.Properties?.['RouteKey']));
    const expected = [...served('command-side').map((name) => `POST /api/nutrition/v1/commands/${name}`), ...served('query-side').map((name) => `GET /api/nutrition/v1/queries/${name}`)];
    expect(expected.length).toBeGreaterThan(0);
    expect(routes.filter((key) => key.includes('/Admin') && key.includes('/nutrition/')).sort()).toEqual(expected.sort());
  });

  it.each(['svc-alimentacao', 'svc-identidade-familia', 'svc-lista-de-espera', 'svc-notificacoes', 'svc-saude', 'svc-tarefas-e-calendario'])(
    '%s: every queue is a DLQ or has one, every queue requires TLS and the outbox Pipe has a DLQ',
    (service) => {
      const stack = services.find((s) => s.name === `mfp-${env}-${service}`)!;
      const queues = ofType(stack, 'AWS::SQS::Queue');
      const dlqIds = queues.flatMap(([, q]) => {
        const target = (q.Properties?.['RedrivePolicy'] as { deadLetterTargetArn?: { 'Fn::GetAtt'?: [string] } } | undefined)
          ?.deadLetterTargetArn?.['Fn::GetAtt']?.[0];
        return target ? [target] : [];
      });
      for (const [id, q] of queues) {
        const isDlq = dlqIds.includes(id) || id.startsWith('OutboxDlq');
        expect(isDlq || q.Properties?.['RedrivePolicy'] !== undefined, `${id} has no DLQ`).toBe(true);
      }
      const secured = new Set(
        ofType(stack, 'AWS::SQS::QueuePolicy')
          .filter(([, p]) => JSON.stringify(p.Properties).includes('aws:SecureTransport'))
          .flatMap(([, p]) => (p.Properties?.['Queues'] as { Ref: string }[]).map((q) => q.Ref)),
      );
      expect(queues.map(([id]) => id).filter((id) => !secured.has(id))).toEqual([]);
      const pipes = ofType(stack, 'AWS::Pipes::Pipe');
      expect(pipes).toHaveLength(1);
      expect(JSON.stringify(pipes[0]![1].Properties)).toContain('DeadLetterConfig');
    },
  );
});

describe('[RF-IDF-SOBRE-005] C07 Cópia aberta de cada carga', () => {
  const manifest = (extra: object): string => {
    const dir = mkdtempSync(join(tmpdir(), 'mfp-manifest-'));
    outdirs.push(dir);
    const file = join(dir, 'manifesto.json');
    writeFileSync(file, JSON.stringify({ versao: '2026-12-26.1', arquivos: [{ chave: 'alimentos-de-marca/2026-12-26.1/produtos.jsonl.gz' }], ...extra }));
    return file;
  };

  it('prod refuses a load with no open copy, or with the one of another version', () => {
    expect(() => assertOpenCopy(manifest({}))).toThrow(/2026-12-26\.1.*no open copy/);
    expect(() => assertOpenCopy(manifest({ copiaAberta: { chave: 'alimentos-de-marca/2026-12-25.1/produtos.jsonl.gz' } }))).toThrow(/no open copy/);
    expect(() => assertOpenCopy(manifest({ copiaAberta: { chave: 'alimentos-de-marca/2026-12-26.1/produtos.jsonl.gz' } }))).not.toThrow();
  });
});
