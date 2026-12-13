// Configuration of one environment (07-devops/infra-como-codigo §3). Everything that differs between environments
// lives here; the stacks only read it. AWS account ids come from the environment (public repository).

export interface EnvConfig {
  readonly name: 'dev' | 'prod';
  readonly account: string;
  /** ADR-0002 / PQ-067: the only region, also for the edge. */
  readonly region: 'us-east-1';
  readonly domain: {
    /** Public origin of the environment (web-app, invite links). */
    readonly origin: string;
    /** Cognito managed-login prefix while the custom domain `auth.<env domain>` is not delegated yet. */
    readonly cognitoPrefix: string;
  };
  readonly auth: {
    /** PQ-073: only invited Google accounts (pre sign-up + pre-token check against the SSM allowlist). */
    readonly restrictToAllowlist: boolean;
    readonly allowlistParameter: string;
    /** Google OAuth Web client of this environment (public id); its secret is in Secrets Manager. */
    readonly googleClientId: string;
    readonly googleClientSecretName: string;
    /** Redirect URIs per app client (web-app, android, ios). */
    readonly callbacks: { readonly web: readonly string[]; readonly android: readonly string[]; readonly ios: readonly string[] };
    readonly logouts: { readonly web: readonly string[]; readonly android: readonly string[]; readonly ios: readonly string[] };
  };
  readonly api: { readonly corsOrigins: readonly string[] };
  readonly data: { readonly retainOnDelete: boolean; readonly pointInTimeRecovery: boolean; readonly deletionProtection: boolean };
  readonly observability: { readonly logRetentionDays: 14 | 30 };
}

export const validate = (config: EnvConfig): EnvConfig => {
  if (config.region !== 'us-east-1') throw new Error('Only us-east-1 is allowed (ADR-0002).');
  if (!/^\d{12}$/.test(config.account)) throw new Error(`AWS account of ${config.name} missing: set MFP_AWS_ACCOUNT_${config.name.toUpperCase()}.`);
  if (config.name === 'prod' && (!config.data.retainOnDelete || !config.data.deletionProtection)) {
    throw new Error('prod must retain and protect its data.');
  }
  if (config.name === 'prod' && config.auth.restrictToAllowlist) throw new Error('prod is open to any Google account.');
  if (!config.auth.googleClientId) {
    throw new Error(`Google OAuth client of ${config.name} missing: set MFP_GOOGLE_CLIENT_ID_${config.name.toUpperCase()} or envs/${config.name}.ts.`);
  }
  return config;
};
