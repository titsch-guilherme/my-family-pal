// `mfp-<env>-flags`: operational feature flags of the environment in AWS AppConfig (ADR-0013). The catalog
// `codigo/contratos/flags/flags.json` is the source: every flag with `source: appconfig` becomes one flag of a hosted
// `AWS.AppConfig.FeatureFlags` profile, with the value the catalog gives this environment. A flag the catalog locks
// off in an environment cannot be deployed on there: the synth fails (ADR-0066, RN-IDF-TESTE-004).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Stack, type StackProps } from 'aws-cdk-lib';
import * as appconfig from 'aws-cdk-lib/aws-appconfig';
import * as iam from 'aws-cdk-lib/aws-iam';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';

export interface CatalogFlag {
  readonly key: string;
  readonly source: string;
  readonly default: boolean;
  readonly description?: string;
  readonly environments?: Readonly<Record<string, boolean>>;
  readonly locked?: Readonly<Record<string, boolean>>;
}

const CATALOG = join(import.meta.dirname, '..', '..', 'contratos', 'flags', 'flags.json');

export const readFlagCatalog = (): readonly CatalogFlag[] => (JSON.parse(readFileSync(CATALOG, 'utf8')) as { flags: CatalogFlag[] }).flags;

/** Same mapping as `appConfigFlagId` of `@mfp/service-kit/flags` (AppConfig flag keys take no dots or hyphens). */
export const appConfigFlagId = (key: string): string => key.replace(/[.-]/g, '_');

/** Value of every flag in an environment; throws when the catalog deploys a value its own lock forbids. */
export const flagValues = (catalog: readonly CatalogFlag[], env: string): Readonly<Record<string, boolean>> =>
  Object.fromEntries(
    catalog.map((flag) => {
      const value = flag.environments?.[env] ?? flag.default;
      const locked = flag.locked?.[env];
      if (locked !== undefined && value !== locked) {
        throw new Error(`Flag ${flag.key} is locked ${locked ? 'on' : 'off'} in ${env} and cannot be deployed ${value ? 'on' : 'off'} there.`);
      }
      return [flag.key, value];
    }),
  );

/** What a function needs to read the flags: the three identifiers and the permission. */
export interface FlagsAccess {
  readonly variables: Readonly<Record<string, string>>;
  grantRead(grantee: iam.IGrantable): void;
}

export class FlagsStack extends Stack implements FlagsAccess {
  readonly variables: Readonly<Record<string, string>>;
  private readonly configurationArn: string;

  constructor(scope: Construct, id: string, config: EnvConfig, props: StackProps) {
    super(scope, id, props);
    const catalog = readFlagCatalog();
    // Every source is checked (Remote Config values are published outside the IaC, the lock is the same rule).
    const values = flagValues(catalog, config.name);
    const hosted = catalog.filter((flag) => flag.source === 'appconfig');

    const application = new appconfig.CfnApplication(this, 'Application', {
      name: `mfp-${config.name}-flags`,
      description: `My Family Pal ${config.name}: operational feature flags (ADR-0013)`,
    });
    const environment = new appconfig.CfnEnvironment(this, 'Environment', { applicationId: application.ref, name: config.name });
    const profile = new appconfig.CfnConfigurationProfile(this, 'Profile', {
      applicationId: application.ref,
      name: 'flags',
      locationUri: 'hosted',
      type: 'AWS.AppConfig.FeatureFlags',
    });
    const version = new appconfig.CfnHostedConfigurationVersion(this, 'Version', {
      applicationId: application.ref,
      configurationProfileId: profile.ref,
      contentType: 'application/json',
      content: JSON.stringify({
        version: '1',
        flags: Object.fromEntries(hosted.map((flag) => [appConfigFlagId(flag.key), { name: flag.key }])),
        values: Object.fromEntries(hosted.map((flag) => [appConfigFlagId(flag.key), { enabled: values[flag.key] === true }])),
      }),
    });
    // A kill switch changes at once: no bake time (feature-toggles.md §4).
    const strategy = new appconfig.CfnDeploymentStrategy(this, 'AllAtOnce', {
      name: `mfp-${config.name}-flags-all-at-once`,
      deploymentDurationInMinutes: 0,
      growthFactor: 100,
      finalBakeTimeInMinutes: 0,
      replicateTo: 'NONE',
    });
    new appconfig.CfnDeployment(this, 'Deployment', {
      applicationId: application.ref,
      environmentId: environment.ref,
      configurationProfileId: profile.ref,
      configurationVersion: version.ref,
      deploymentStrategyId: strategy.ref,
    });

    this.variables = {
      FLAGS_APPCONFIG_APPLICATION: application.ref,
      FLAGS_APPCONFIG_ENVIRONMENT: environment.ref,
      FLAGS_APPCONFIG_PROFILE: profile.ref,
    };
    this.configurationArn = this.formatArn({
      service: 'appconfig',
      resource: 'application',
      resourceName: `${application.ref}/environment/${environment.ref}/configuration/${profile.ref}`,
    });
  }

  grantRead(grantee: iam.IGrantable): void {
    grantee.grantPrincipal.addToPrincipalPolicy(
      new iam.PolicyStatement({ actions: ['appconfig:StartConfigurationSession', 'appconfig:GetLatestConfiguration'], resources: [this.configurationArn] }),
    );
  }
}
