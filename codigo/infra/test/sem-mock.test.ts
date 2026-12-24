// No simulated code in what an environment deploys (ADR-0067 §b). Synthesizes the dev and prod apps as `cdk synth`
// does (bin/env.ts, placeholder ids) and checks the assembly: no function in a local mode, and the artifact check
// (scripts/verificar-sem-mock.ts) passes over the templates and the assets (Lambda bundles, web dists). Needs the
// service bundles and the landing build, as the environment synth does.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, Aspects, Stack } from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { Annotations, Match } from 'aws-cdk-lib/assertions';
import { afterAll, describe, expect, it } from 'vitest';
import { NoLocalModeGuard } from '../aspects/no-local-mode-guard.ts';
import { localModeFunctions, markersIn, scan, togglesOn } from '../scripts/verificar-sem-mock.ts';

const INFRA = join(import.meta.dirname, '..');
const outdirs: string[] = [];
afterAll(() => outdirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const synthEnv = (env: 'dev' | 'prod'): string => {
  const outdir = mkdtempSync(join(tmpdir(), `mfp-sem-mock-${env}-`));
  outdirs.push(outdir);
  execFileSync(process.execPath, ['bin/env.ts'], {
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
  return outdir;
};

const templates = (outdir: string) =>
  readdirSync(outdir)
    .filter((f) => f.endsWith('.template.json'))
    .map((f) => ({ file: f, json: JSON.parse(readFileSync(join(outdir, f), 'utf8')) as { Resources?: Record<string, { Type: string; Properties?: { Environment?: { Variables?: Record<string, unknown> } } }> } }));

describe.each(['dev', 'prod'] as const)('assembly of %s', (env) => {
  const outdir = synthEnv(env);

  it('runs every service function against the real adapters, none in a local mode', () => {
    const all = templates(outdir);
    expect(all.flatMap(({ json }) => localModeFunctions(json))).toEqual([]);
    const stores = all.flatMap(({ json }) =>
      Object.values(json.Resources ?? {})
        .filter((r) => r.Type === 'AWS::Lambda::Function')
        .map((r) => r.Properties?.Environment?.Variables?.['STORE'])
        .filter((v) => v !== undefined),
    );
    // Not vacuous: the services are in the assembly and all of them use DynamoDB.
    expect(stores.length).toBeGreaterThan(3);
    expect(new Set(stores)).toEqual(new Set(['dynamodb']));
  });

  it('keeps no secret value in a function configuration, only the secret ids (TRV-009)', () => {
    const functions = templates(outdir).flatMap(({ file, json }) =>
      Object.entries(json.Resources ?? {})
        .filter(([, r]) => r.Type === 'AWS::Lambda::Function')
        .map(([id, r]) => ({ id: `${file}:${id}`, variables: r.Properties?.Environment?.Variables ?? {} })),
    );
    // A `SecretValue` resolved by CloudFormation shows as a `{{resolve:secretsmanager:...}}` dynamic reference.
    expect(functions.filter((f) => JSON.stringify(f.variables).includes('{{resolve:secretsmanager')).map((f) => f.id)).toEqual([]);
    expect(functions.filter((f) => 'PSEUDONYM_SECRET' in f.variables).map((f) => f.id)).toEqual([]);
    // Not vacuous: the service functions get the secret's name.
    expect(functions.filter((f) => 'PSEUDONYM_SECRET_ID' in f.variables).length).toBeGreaterThan(8);
  });

  it('passes the artifact check (templates, Lambda bundles and web assets)', () => {
    expect(scan([outdir], { env })).toEqual([]);
  }, 120_000);
});

describe('NoLocalModeGuard', () => {
  const synth = (variables: Record<string, string>) => {
    const app = new App();
    const stack = new Stack(app, 'S');
    new lambda.Function(stack, 'Fn', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline('export const handler = async () => {};'),
      environment: variables,
    });
    Aspects.of(app).add(new NoLocalModeGuard());
    app.synth();
    return Annotations.fromStack(stack);
  };

  it.each([
    ['STORE', 'memory'],
    ['TOKEN_CIPHER', 'local'],
    ['MAILER', 'memory'],
    ['SEED_SAMPLE_FAMILY', 'true'],
    ['SERVICE_ENV', 'local'],
  ])('fails the synth with %s=%s', (key, value) => {
    synth({ [key]: value }).hasError('*', Match.stringLikeRegexp(`${key}=${value}`));
  });

  it('accepts the AWS modes', () => {
    const errors = synth({ STORE: 'dynamodb', TOKEN_CIPHER: 'kms', MAILER: 'ses', SERVICE_ENV: 'prod' }).findError('*', Match.anyValue());
    expect(errors).toEqual([]);
  });
});

describe('verificar-sem-mock', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mfp-sem-mock-fixture-'));
  outdirs.push(dir);
  const write = (path: string, content: string) => {
    mkdirSync(join(dir, path, '..'), { recursive: true });
    writeFileSync(join(dir, path), content);
  };

  it('finds the markers of simulated code, Swift mangled names and dex descriptors included', () => {
    expect(markersIn('const r = createFakeFoods(); new InMemoryWorkoutRepository()').map((m) => m.match)).toEqual([
      'createFakeFoods',
      'InMemoryWorkoutRepository',
    ]);
    expect(markersIn('$s17MFPFeatureWorkouts21InMemorySessionDraftsC5valueSSvg', 'binary').map((m) => m.match)).toEqual(['InMemorySessionDrafts']);
    expect(markersIn('$s7MFPCore18InMemoryCacheStoreCAA0dE0A2aDP3set', 'binary')).toEqual([]);
    // TensorFlow Lite op inside ML Kit's barcode library (libbarhopper_v3.so); a fake of ours is still caught.
    expect(markersIn('FakeQuant\nFakeQuantWithMinMaxVars', 'binary').map((m) => m.match)).toEqual(['FakeQuantWithMinMaxVars']);
    expect(markersIn('Lcom/myfamilypal/feature/goals/fake/FakeGoalsRepository;', 'dex').map((m) => m.match)).toContain('FakeGoalsRepository');
    expect(markersIn('Lkotlin/jvm/internal/FakeKt;\nLcom/google/firebase/logger/Logger$FakeLogger;', 'dex')).toEqual([]);
    expect(markersIn('com.gul.KeychainStorage.InMemoryCache\n_TtC10MFPStorage18InMemoryCacheStore\n8InMemoryCacheStoreCfD', 'binary')).toEqual([]);
    expect(markersIn('_TtC17MFPFeatureWorkouts20InMemorySessionStore', 'binary').map((m) => m.match)).toEqual(['InMemorySessionStore']);
    expect(markersIn('useFlag("dev.fakeAdapters") headers["x-dev-actor"] sample-family').map((m) => m.id)).toEqual([
      'sample-family',
      'dev.fakeAdapters',
      'x-dev-actor',
    ]);
  });

  it('ignores look-alikes and the allowed real code', () => {
    expect(markersIn('beginFakeDrag personal persona InMemorySessionStore FakeWeakRef InMemoryServerEventBus')).toEqual([]);
    expect(markersIn('InMemoryCacheStore')).toHaveLength(1);
    expect(markersIn("sessionStorage.getItem('mfp.dev-fake.persona')").map((m) => m.id)).toEqual(['dev persona']);
  });

  it('reads source maps by their module list only', () => {
    write('web/a.js.map', JSON.stringify({ sources: ['../node_modules/x/FakeTimers.js', '../src/di/local-adapters.release.ts'], sourcesContent: ['class FakeTimers {}'] }));
    expect(scan([join(dir, 'web')])).toEqual([]);
    write('web/b.js.map', JSON.stringify({ sources: ['../src/di/local-adapters.local.ts'] }));
    expect(scan([join(dir, 'web')]).map((f) => f.rule)).toEqual(['local-only module in source map']);
  });

  it('refuses a Lambda in a local mode in a template', () => {
    const template = { Resources: { Fn: { Type: 'AWS::Lambda::Function', Properties: { Environment: { Variables: { STORE: 'memory', TOKEN_CIPHER: 'kms' } } } } } };
    expect(localModeFunctions(template)).toEqual([{ logicalId: 'Fn', key: 'STORE', value: 'memory' }]);
  });

  it('requires the test login toggles off in prod only (ADR-0066), also inside embedded JSON', () => {
    const appconfig = { Resources: { C: { Type: 'AWS::AppConfig::HostedConfigurationVersion', Properties: { Content: JSON.stringify({ 'auth.password-sign-in.enabled': { enabled: true } }) } } } };
    expect(togglesOn(appconfig)).toEqual(['auth.password-sign-in.enabled']);
    expect(togglesOn({ parameters: { auth_password_sign_in_ui_enabled: { defaultValue: { value: 'false' } } } })).toEqual([]);
    write('cfg/stack.template.json', JSON.stringify(appconfig));
    expect(scan([join(dir, 'cfg')], { env: 'dev' })).toEqual([]);
    expect(scan([join(dir, 'cfg')], { env: 'prod' }).map((f) => f.detail)).toEqual(['auth.password-sign-in.enabled']);
  });

  it('opens archives (zip, apk, aab, ipa)', () => {
    write('zip/src/index.mjs', 'export const seed = "sample-family";');
    execFileSync('zip', ['-q', '-r', join(dir, 'bundle.zip'), 'src'], { cwd: join(dir, 'zip') });
    expect(scan([join(dir, 'bundle.zip')]).map((f) => f.detail)).toEqual(['sample-family']);
  });
});
