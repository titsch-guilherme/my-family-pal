// Feature flags of the backend (ADR-0013): AWS AppConfig is the source of truth; the catalog with keys, defaults and
// owners is `@mfp/contracts/flags/flags.json`. Product code asks a `FlagClient`, never the vendor SDK. A flag that
// cannot be read answers its safe default (fail safe), and flags never replace authorization.

export interface FlagClient {
  /** Current value of a flag; `fallback` (default `false`) when it is unknown or cannot be read. */
  isEnabled(key: string, fallback?: boolean): Promise<boolean>;
}

export interface CatalogFlag {
  readonly key: string;
  readonly source: string;
  readonly default: boolean;
  readonly exposeToClients?: boolean;
  readonly environments?: Readonly<Record<string, boolean>>;
  readonly locked?: Readonly<Record<string, boolean>>;
}

/** AppConfig feature flag ids do not accept dots: `auth.password-sign-in.enabled` -> `auth_password_sign_in_enabled`. */
export const appConfigFlagId = (key: string): string => key.replace(/[.-]/g, '_');

/** Fixed values, for `local`, `test` and unit tests. */
export const staticFlags = (values: Readonly<Record<string, boolean>> = {}): FlagClient => ({
  isEnabled: async (key, fallback = false) => values[key] ?? fallback,
});

/** The two AppConfig Data calls the client needs (the AWS SDK in production, a fake in tests). */
export interface AppConfigDataLike {
  startSession(input: { application: string; environment: string; profile: string }): Promise<string | undefined>;
  getLatest(token: string): Promise<{ nextToken?: string | undefined; content?: Uint8Array | undefined }>;
}

export interface AppConfigFlagsOptions {
  readonly application: string;
  readonly environment: string;
  readonly profile: string;
  /** Minimum time between reads (ADR-0013: poll >= 60 s). */
  readonly ttlMs?: number;
  readonly client?: AppConfigDataLike;
  readonly now?: () => number;
  /** Called when a read fails; the last known values (or the fallbacks) keep answering. */
  readonly onError?: (error: unknown) => void;
}

const sdkClient = async (): Promise<AppConfigDataLike> => {
  const { AppConfigDataClient, StartConfigurationSessionCommand, GetLatestConfigurationCommand } = await import('@aws-sdk/client-appconfigdata');
  const client = new AppConfigDataClient({});
  return {
    startSession: async ({ application, environment, profile }) =>
      (
        await client.send(
          new StartConfigurationSessionCommand({
            ApplicationIdentifier: application,
            EnvironmentIdentifier: environment,
            ConfigurationProfileIdentifier: profile,
          }),
        )
      ).InitialConfigurationToken,
    getLatest: async (token) => {
      const out = await client.send(new GetLatestConfigurationCommand({ ConfigurationToken: token }));
      return { nextToken: out.NextPollConfigurationToken, content: out.Configuration };
    },
  };
};

/** Values of an AppConfig feature flag document as retrieved: `{ "<flag id>": { "enabled": true, ... } }`. */
export const parseAppConfigFlags = (content: Uint8Array): Record<string, boolean> => {
  const parsed = JSON.parse(new TextDecoder().decode(content)) as Record<string, { enabled?: unknown }>;
  return Object.fromEntries(Object.entries(parsed).map(([id, value]) => [id, value?.enabled === true]));
};

/**
 * Flags read from an AppConfig feature flag profile, cached in the Lambda instance for `ttlMs`. AppConfig answers an
 * empty body when nothing changed since the last poll, so the previous values stay.
 */
export const createAppConfigFlags = (options: AppConfigFlagsOptions): FlagClient => {
  const ttlMs = Math.max(options.ttlMs ?? 60_000, 15_000);
  const now = options.now ?? (() => Date.now());
  let client = options.client;
  let token: string | undefined;
  let values: Record<string, boolean> | undefined;
  let readAt = -Infinity;
  let pending: Promise<void> | undefined;

  const refresh = async (): Promise<void> => {
    try {
      client ??= await sdkClient();
      token ??= await client.startSession(options);
      if (!token) throw new Error('AppConfig did not return a configuration token.');
      const latest = await client.getLatest(token);
      token = latest.nextToken;
      if (latest.content && latest.content.length > 0) values = parseAppConfigFlags(latest.content);
    } catch (error) {
      // A broken or expired session starts again at the next read.
      token = undefined;
      options.onError?.(error);
    } finally {
      readAt = now();
    }
  };

  return {
    async isEnabled(key, fallback = false) {
      if (now() - readAt >= ttlMs) {
        pending ??= refresh().finally(() => {
          pending = undefined;
        });
        await pending;
      }
      return values?.[appConfigFlagId(key)] ?? fallback;
    },
  };
};

export interface FlagEnvironment {
  readonly FLAGS_APPCONFIG_APPLICATION?: string | undefined;
  readonly FLAGS_APPCONFIG_ENVIRONMENT?: string | undefined;
  readonly FLAGS_APPCONFIG_PROFILE?: string | undefined;
}

/** AppConfig when the IaC injected the three identifiers; otherwise every flag answers its fallback. */
export const flagsFromEnvironment = (vars: FlagEnvironment, onError?: (error: unknown) => void): FlagClient => {
  const { FLAGS_APPCONFIG_APPLICATION: application, FLAGS_APPCONFIG_ENVIRONMENT: environment, FLAGS_APPCONFIG_PROFILE: profile } = vars;
  if (!application || !environment || !profile) return staticFlags();
  return createAppConfigFlags({ application, environment, profile, ...(onError ? { onError } : {}) });
};

/** Flags of the catalog that web clients may read (`QRY-GetFeatureFlags`), evaluated on the server. */
export const clientFlags = async (catalog: readonly CatalogFlag[], flags: FlagClient): Promise<Record<string, boolean>> => {
  const exposed = catalog.filter((flag) => flag.source === 'appconfig' && flag.exposeToClients === true);
  return Object.fromEntries(await Promise.all(exposed.map(async (flag) => [flag.key, await flags.isEnabled(flag.key, flag.default)] as const)));
};
