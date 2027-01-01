// Web-app modules per environment (ADR-0051 decision 6, DEC-167): a module whose service is not deployed in the
// environment is neither listed in the web-app config.json nor published, so the shell does not show it.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { dev } from '../envs/dev.ts';
import { prod } from '../envs/prod.ts';
import { launchedWebAppModules, validate, WEB_APP_MODULES, type EnvConfig } from '../envs/_schema.ts';

const INFRA = join(import.meta.dirname, '..');
const outdirs: string[] = [];
afterAll(() => outdirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

// Module 02 (foods, recipes, menu) is shown in dev (DEC-336) and in prod (DEC-344), the three together.
// The Assistant is shown in dev (DEC-1651) and in prod (DEC-2457).
// Tasks and Calendar (module 08) are hidden in both until all their screens and services are there.
const HIDDEN_IN_PROD = ['tasks', 'calendar'];
const HIDDEN_IN_DEV = ['tasks', 'calendar'];
const shownInDev = () => WEB_APP_MODULES.filter((id) => !HIDDEN_IN_DEV.includes(id));

const synthPreview = (env: 'dev' | 'prod'): string => {
  const outdir = mkdtempSync(join(tmpdir(), `mfp-web-modules-${env}-`));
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

const previewTemplate = (outdir: string, env: string) => readFileSync(join(outdir, `mfp-${env}-preview.template.json`), 'utf8');

/** `remotes` of the web-app config.json (Source.jsonData asset: the one whose `remotes` is not empty). */
const webAppConfigRemotes = (outdir: string): string[] => {
  const configs = readdirSync(outdir)
    .filter((d) => d.startsWith('asset.'))
    .flatMap((d) => {
      try {
        return readdirSync(join(outdir, d)).filter((f) => f.endsWith('.json')).map((f) => readFileSync(join(outdir, d, f), 'utf8'));
      } catch {
        return [];
      }
    })
    .flatMap((text) => {
      try {
        const json = JSON.parse(text) as { remotes?: Record<string, string> };
        return json.remotes && Object.keys(json.remotes).length ? [Object.keys(json.remotes)] : [];
      } catch {
        return [];
      }
    });
  expect(configs).toHaveLength(1);
  return configs[0]!;
};

/** Logical ids of the remotes the preview publishes (`Remote<id>` BucketDeployments). */
const publishedRemotes = (template: string): string[] => {
  const resources = (JSON.parse(template) as { Resources: Record<string, { Type: string }> }).Resources;
  return WEB_APP_MODULES.filter((id) =>
    Object.entries(resources).some(([logical, r]) => r.Type === 'Custom::CDKBucketDeployment' && logical.startsWith(`Remote${id}`)),
  );
};

describe('web-app modules per environment', () => {
  it('matches MODULE_IDS of @mfp/web-navigation', () => {
    const source = readFileSync(join(INFRA, '..', 'pacotes', 'web-navigation', 'src', 'modules.ts'), 'utf8');
    const ids = /MODULE_IDS = \[([^\]]+)\]/.exec(source)?.[1]?.match(/'([a-z]+)'/g)?.map((s) => s.slice(1, -1));
    expect(ids).toEqual([...WEB_APP_MODULES]);
  });

  it('shows the Assistant in prod, where the members connect another AI, and hides module 08 in both', () => {
    expect(launchedWebAppModules(prod).filter((id) => HIDDEN_IN_PROD.includes(id))).toEqual([]);
    expect(launchedWebAppModules(prod)).toEqual(['account', 'family', 'home', 'foods', 'recipes', 'menu', 'workouts', 'goals', 'assistant', 'onboarding']);
    expect(launchedWebAppModules(dev)).toEqual(shownInDev());
  });

  it('refuses unknown ids and hiding the modules the shell needs', () => {
    const base = { ...prod, account: '555555555555', apexZone: { name: 'x', writerRoleArn: 'arn:aws:iam::333333333333:role/x' } };
    expect(() => validate({ ...base, webApp: { hiddenModules: ['food'] } } as unknown as EnvConfig)).toThrow(/Unknown/);
    expect(() => validate({ ...base, webApp: { hiddenModules: ['family'] } })).toThrow(/cannot be hidden/);
    expect(() => validate(base)).not.toThrow();
  });

  it('[RF-IA-CONVERSA-014] C12: refuses the photos of dependents in prod (PQ-050)', () => {
    const base: EnvConfig = { ...prod, account: '555555555555', apexZone: { name: 'x', writerRoleArn: 'arn:aws:iam::333333333333:role/x' } };
    const throttle = { rate: 1, burst: 1 };
    expect(() => validate({ ...base, assistant: { throttle } })).not.toThrow();
    expect(() => validate({ ...base, assistant: { throttle, dependentPhotos: true } })).toThrow(/PQ-050/);
    expect(prod.assistant?.dependentPhotos).toBeUndefined();
  });

  it('publishes in prod neither the files nor the config.json entry of a hidden module', () => {
    const outdir = synthPreview('prod');
    expect(publishedRemotes(previewTemplate(outdir, 'prod'))).toEqual(['account', 'family', 'home', 'foods', 'recipes', 'menu', 'workouts', 'goals', 'assistant', 'onboarding']);
    expect(webAppConfigRemotes(outdir)).toEqual(['account', 'family', 'home', 'foods', 'recipes', 'menu', 'workouts', 'goals', 'assistant', 'onboarding']);
  });

  it('removes from the site the files of a module hidden after it was published (TRV-006)', () => {
    const resources = (JSON.parse(previewTemplate(synthPreview('prod'), 'prod')) as { Resources: Record<string, { Type: string; Properties: Record<string, unknown> }> }).Resources;
    const prune = Object.entries(resources).find(([logical, r]) => r.Type === 'Custom::CDKBucketDeployment' && logical.startsWith('RemotesPrune'))?.[1];
    expect(prune?.Properties).toMatchObject({
      DestinationBucketKeyPrefix: 'site/app/remotes/',
      Prune: true,
      Exclude: ['account/*', 'family/*', 'home/*', 'foods/*', 'recipes/*', 'menu/*', 'workouts/*', 'goals/*', 'assistant/*', 'onboarding/*'],
    });
  });

  it('refuses prod with credentials of another account (TRV-005)', () => {
    const base = { ...prod, account: '555555555555', apexZone: { name: 'x', writerRoleArn: 'arn:aws:iam::333333333333:role/x' } };
    const saved = { account: process.env.CDK_DEFAULT_ACCOUNT, placeholders: process.env.MFP_PLACEHOLDER_IDS };
    try {
      // Placeholder ids never match real credentials, so the check runs only with the real ones.
      delete process.env.MFP_PLACEHOLDER_IDS;
      process.env.CDK_DEFAULT_ACCOUNT = '444444444444';
      expect(() => validate(base)).toThrow(/another AWS account/);
      process.env.CDK_DEFAULT_ACCOUNT = '555555555555';
      expect(() => validate(base)).not.toThrow();
    } finally {
      for (const [key, value] of [['CDK_DEFAULT_ACCOUNT', saved.account], ['MFP_PLACEHOLDER_IDS', saved.placeholders]] as const) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });

  it('publishes in dev the Assistant (DEC-1651) and every module whose service is there', () => {
    const outdir = synthPreview('dev');
    expect(publishedRemotes(previewTemplate(outdir, 'dev'))).toEqual(shownInDev());
    expect(webAppConfigRemotes(outdir)).toEqual(shownInDev());
  });
});
