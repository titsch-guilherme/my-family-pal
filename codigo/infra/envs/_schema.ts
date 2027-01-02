// Configuration of one environment (07-devops/infra-como-codigo §3). Everything that differs between environments
// lives here; the stacks only read it. AWS account ids come from the environment (public repository).
import { placeholders } from './_vars.ts';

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
    /**
     * E2E test accounts (ADR-0066): password sign-in for the reserved test domain, the test account API with its key
     * and the daily purge. Never in prod: `validate` refuses it, so no prod template has any of these resources.
     */
    readonly testAccounts: boolean;
    /**
     * Sender of the codes of e-mail and password sign-in (ADR-0071): `cognito` is the Cognito default e-mail (low
     * quota, fine for invited dev users); `ses` sends from `mail.from` through the SES identity `mail.domain`, which
     * must be out of the SES sandbox before the flag is turned on.
     */
    readonly codeEmail: 'cognito' | 'ses';
    /**
     * Login page of the families' pool domain (ADR-0084): only `managed` lets an MCP client register itself
     * (DCR) and writes the requested resource as the token audience. The apps go straight to Google.
     */
    readonly loginPages: 'classic' | 'managed';
    /** Login of the member MCP server (ADR-0084). Absent = no AI client can register itself. Needs the `managed` pages. */
    readonly memberMcp?: {
      /** Callbacks of the client of the E2E, which only takes test accounts (RF-IA-MCP-009). Never in prod. */
      readonly testClientCallbacks?: readonly string[];
      /** Registrations of clients that one address may make in ten minutes. Paid (AWS WAF, about US$ 7 a month). */
      readonly registrationsPerAddress?: number;
    };
  };
  /** Operators' pool of the backoffice (ADR-0060). Absent = the environment has no backoffice yet. */
  readonly backoffice?: {
    /** Address of the dashboard. */
    readonly origin: string;
    /** Cognito managed-login prefix; also the relying party of the passkeys. */
    readonly cognitoPrefix: string;
    readonly callbacks: readonly string[];
    readonly logouts: readonly string[];
    /** App clients of the MCP server (ADR-0062 §2): only these may authorize, each with its callbacks. `name` is what the operator reads. */
    readonly mcpClients: Readonly<Record<string, { readonly name: string; readonly callbacks: readonly string[] }>>;
    /**
     * Account with the immutable copy of the trail (RN-BKO-AUDIT-004), from `MFP_AWS_ACCOUNT_SECURITY`. Absent = no copy. Turn it
     * on only after `mfp-security-audit` created the bucket of the environment.
     */
    readonly auditArchiveAccount?: string;
    /** First platform administrator (personal data: from `MFP_BACKOFFICE_ADMIN_EMAIL_<ENV>`, never committed). Empty = none. */
    readonly firstAdminEmail: string;
  };
  /**
   * OAuth client that only reads Google calendars, apart from the one of the sign-in (ADR-0088). Left out, links work and
   * nobody connects an account. Redirect URIs to register: `<origin>/app/calendar/callback`, and the same with
   * `/android` and `/ios` at the end.
   */
  readonly googleCalendar?: {
    /** Public id; the secret is in Secrets Manager under this name, encrypted with the environment key. */
    readonly clientId: string;
    readonly clientSecretName: string;
  };
  /**
   * Firebase project of the apps, and the federation that lets the delivery of the reminders call FCM with its own AWS
   * role (ADR-0089). Nothing here is a secret. Left out, the reminders are prepared and nothing is sent.
   */
  readonly push?: {
    readonly projectId: string;
    readonly projectNumber: string;
    /** Workload identity pool and its AWS provider, which accepts only the role of the delivery function. */
    readonly pool: string;
    readonly provider: string;
    /** E-mail of the service account, whose only permission is to send messages. */
    readonly serviceAccount: string;
  };
  readonly api: {
    readonly corsOrigins: readonly string[];
    /**
     * Requests per second and burst the public API takes, everybody together (RNF-ESCAL-005). Above it the gateway answers
     * 429 before any function runs. A burst reaches the functions at once: keep it well under the Lambda concurrency of the
     * account (400).
     */
    readonly throttle: { readonly rate: number; readonly burst: number };
  };
  /** Transactional e-mail of the waitlist (ADR-0037 §2): SES domain identity with Easy DKIM and the sender. */
  readonly mail: {
    /** Verified SES domain: `dev.my-family-pal.com` (dev zone) or `my-family-pal.com` (apex zone of mfp-shared). */
    readonly domain: string;
    readonly from: string;
  };
  /**
   * Stopgap web origin on Amplify Hosting while CloudFront is blocked (account verification). Both are part of the
   * pipeline, with the landing and the web-app (prod since DEC-166). `-c preview=true` still synthesizes it when
   * `inPipeline` is false.
   */
  readonly preview?: {
    readonly inPipeline: boolean;
    readonly webApp: boolean;
  };
  /**
   * Web-app modules left out of this environment (ADR-0051 decision 6: a module whose service is not deployed does not
   * show). A hidden module is not in `config.json` `remotes`, so the shell shows neither its destination nor its
   * section (RN-APP-NAV-002), and its files are not published. Remove an id once its service is up in the environment.
   */
  readonly webApp?: { readonly hiddenModules: readonly WebAppModule[] };
  /**
   * Destinations of the web-app that the Android and the iPhone app of this environment do not show: the service keeps
   * them when one of those apps saves the shortcuts or the order of the navigation (DEC-1268). Changes together with
   * `VariantDestinations` (Android) and `LiveDestinations` (iPhone); a test compares them.
   */
  readonly nativeApps: Readonly<Record<'android' | 'ios', { readonly missingDestinations: ReadonlyArray<'assistant' | 'tasks' | 'calendar'> }>>;
  /**
   * The assistant (api-agente). Left out, the environment has none of its resources. Without a model it answers that it is
   * unavailable.
   */
  readonly assistant?: {
    /** Requests per second of the whole environment, before the quota per person of the service. */
    readonly throttle: { readonly rate: number; readonly burst: number };
    readonly model?: (
      | {
          /** Needs its regions allowed in the organization (DEC-1004) and one first call in the account (07-devops/operacao). */
          readonly provider: 'bedrock';
          /** Inference profile that stays in the United States (DEC-1001). */
          readonly id: `us.${string}`;
        }
      | {
          /** The API of Anthropic (ADR-0095). Needs the role of the chat registered there (07-devops/operacao). */
          readonly provider: 'anthropic';
          readonly id: `claude-${string}`;
          /** Ids of the account of Anthropic. They are not secrets: only the role of the chat gets a token with them. */
          readonly access: { readonly organizationId: string; readonly federationRuleId: string; readonly serviceAccountId: string; readonly workspaceId: string };
        }
    ) & {
      /** US dollars per million tokens, for the monthly limit of a family. */
      readonly prices: { readonly input: number; readonly output: number; readonly cacheRead: number; readonly cacheWrite: number };
      /** Options that only this model knows, such as how much it reasons. */
      readonly fields?: Readonly<Record<string, unknown>>;
      /** How long an answer may be, with what is reasoned before it. Left out, the service has its own limit (DEC-2533). */
      readonly outputTokens?: number;
    };
    /** Dependents with an account also send photos to the assistant (RN-IA-CONVERSA-024). Never in prod before PQ-050. */
    readonly dependentPhotos?: boolean;
  };
  /** Disposable GitHub Actions runners in EC2 (DEC-1652). Only in dev: jobs run the code of pull requests. */
  readonly ciRunners?: {
    readonly repository: string;
    /** Only these workflows get a machine: a job of another one that asks for the label waits forever. */
    readonly workflows: readonly string[];
    readonly label: string;
    readonly max: number;
    /** In order of preference, x86_64. */
    readonly instanceTypes: readonly string[];
    /** Secret created by hand with a fine-grained token of the repository (07-devops/operacao §3.4). */
    readonly tokenSecretName: string;
  };
  /**
   * Apex zone of `mfp-shared` where prod writes its records (ADR-0003: prod lives on the apex) through the role
   * `mfp-dns-prod-writer`. The account id comes from `MFP_AWS_ACCOUNT_SHARED`.
   */
  readonly apexZone?: { readonly name: string; readonly writerRoleArn: string };
  /**
   * Branded products of Open Food Facts (RF-ALI-ALIMENTO-020), loaded from the bucket of `mfp-shared`. Left out, the
   * environment has only the USDA catalog. Prod needs the open copy of the data online (RN-IDF-SOBRE-009, DEC-1714).
   */
  readonly brandedFoods?: { readonly bucket: string };
  readonly data: { readonly retainOnDelete: boolean; readonly pointInTimeRecovery: boolean; readonly deletionProtection: boolean };
  /** ADR-0010, ADR-0011, ADR-0012, ADR-0014 and 03-arquitetura/.../08-observabilidade-e-feature-toggles. */
  readonly observability: {
    /** Application log groups (RNF-CUSTOS-007): 14 days in dev, 30 in prod. */
    readonly logRetentionDays: 14 | 30;
    /** X-Ray sampling rule (ADR-0014 §3): dev 100%; prod 1 req/s reserved + 10% of the rest. */
    readonly traceSampling: { readonly reservoirPerSecond: number; readonly fixedRate: number };
    /** E-mail of the alarm topic (personal data: from `MFP_ALARM_EMAIL_PROD`, never committed). Empty, as in dev = no subscription. */
    readonly alarmEmail: string;
    /** CloudWatch Logs data protection policy of the account, the second barrier after redaction at the source (prod). */
    readonly dataProtection: boolean;
    /** Share of web sessions recorded by CloudWatch RUM (ADR-0014 §3: 10-100%). */
    readonly rumSessionSampleRate: number;
    /** One alarm per DLQ (ADR-0073): prod only; dev relies on the account-wide Lambda error alarm and the dashboard. */
    readonly dlqAlarms: boolean;
    /** Unhandled Lambda errors in 5 min, across the account, above which `lambda-errors` fires (ADR-0073): prod 0, dev a few for E2E and deploys. */
    readonly lambdaErrorsThreshold: number;
    /** Hourly CloudWatch Logs ingestion (MB) above which the log volume alarm fires (ADR-0073). */
    readonly logVolumeAlarmMbPerHour: number;
    /** Availability canaries (ADR-0011: prod only, needs the edge). */
    readonly synthetics: boolean;
  };
}

/** Remotes of the web-app, the same ids as MODULE_IDS of @mfp/web-navigation. */
export const WEB_APP_MODULES = ['account', 'family', 'home', 'foods', 'recipes', 'menu', 'workouts', 'goals', 'assistant', 'onboarding', 'tasks', 'calendar'] as const;
export type WebAppModule = (typeof WEB_APP_MODULES)[number];

/** Modules of the web-app this environment publishes and lists in `config.json`. */
export const launchedWebAppModules = (config: EnvConfig): readonly WebAppModule[] =>
  WEB_APP_MODULES.filter((id) => !(config.webApp?.hiddenModules ?? []).includes(id));

export const validate = (config: EnvConfig): EnvConfig => {
  if (config.region !== 'us-east-1') throw new Error('Only us-east-1 is allowed (ADR-0002).');
  if (!/^\d{12}$/.test(config.account)) throw new Error(`AWS account of ${config.name} missing: set MFP_AWS_ACCOUNT_${config.name.toUpperCase()}.`);
  // The credentials in use must be the ones of the account (TRV-005): prod resources never land in another account.
  const current = process.env.CDK_DEFAULT_ACCOUNT;
  if (config.name === 'prod' && current && !placeholders() && current !== config.account) {
    throw new Error(`The credentials in use are for another AWS account than prod (MFP_AWS_ACCOUNT_PROD).`);
  }
  if (config.name === 'prod' && (!config.data.retainOnDelete || !config.data.deletionProtection)) {
    throw new Error('prod must retain and protect its data.');
  }
  if (config.name === 'prod' && config.auth.restrictToAllowlist) throw new Error('prod is open to any Google account.');
  // An alarm topic nobody subscribes to would let every critical alarm of prod go unseen (TRV-018).
  if (config.name === 'prod' && !config.observability.alarmEmail) throw new Error('prod needs the alarm e-mail: set MFP_ALARM_EMAIL_PROD.');
  if (config.name === 'prod' && config.auth.testAccounts) throw new Error('prod never has E2E test accounts nor password sign-in (ADR-0066).');
  const { memberMcp } = config.auth;
  if (config.name === 'prod' && memberMcp?.testClientCallbacks) throw new Error('prod never has the test client of the member MCP (RF-IA-MCP-009).');
  if (config.name === 'prod' && memberMcp && !memberMcp.registrationsPerAddress) throw new Error('prod limits who registers AI clients (ADR-0093): set registrationsPerAddress.');
  if (memberMcp && config.auth.loginPages !== 'managed') throw new Error('The member MCP needs the managed login pages (DEC-947).');
  if (memberMcp?.testClientCallbacks && !config.auth.testAccounts) throw new Error('The test client of the member MCP only takes test accounts, which are off.');
  if (memberMcp && !config.assistant) throw new Error('The member MCP needs the assistant: its record and its pause are there (ADR-0084).');
  if (config.name === 'prod' && config.ciRunners) throw new Error('CI runners stay out of prod (DEC-1652).');
  if (!config.auth.googleClientId) {
    throw new Error(`Google OAuth client of ${config.name} missing: set MFP_GOOGLE_CLIENT_ID_${config.name.toUpperCase()} or envs/${config.name}.ts.`);
  }
  const { traceSampling, rumSessionSampleRate } = config.observability;
  if (traceSampling.fixedRate < 0 || traceSampling.fixedRate > 1 || rumSessionSampleRate < 0 || rumSessionSampleRate > 1) {
    throw new Error('Sampling rates must be between 0 and 1.');
  }
  if (config.name === 'prod' && !config.observability.dlqAlarms) throw new Error('prod keeps one alarm per DLQ (ADR-0073).');
  if (config.name === 'prod' && !config.observability.dataProtection) throw new Error('prod keeps the log data protection policy (ADR-0014).');
  if (config.name === 'prod' && (!config.apexZone || !/^arn:aws:iam::\d{12}:role\//.test(config.apexZone.writerRoleArn))) {
    throw new Error('prod writes in the apex zone of mfp-shared: set MFP_AWS_ACCOUNT_SHARED.');
  }
  if (config.backoffice && (config.name === 'prod' || config.backoffice.auditArchiveAccount !== undefined) && !/^\d{12}$/.test(config.backoffice.auditArchiveAccount ?? '')) {
    throw new Error(`The backoffice of ${config.name} copies its trail to the security account: set MFP_AWS_ACCOUNT_SECURITY (RN-BKO-AUDIT-004).`);
  }
  if (config.brandedFoods && !/-\d{12}$/.test(config.brandedFoods.bucket)) throw new Error('The load bucket is in mfp-shared: set MFP_AWS_ACCOUNT_SHARED.');
  if (config.name === 'prod' && config.assistant?.dependentPhotos) throw new Error('prod does not take photos of dependents before the legal review of their data (RN-IA-CONVERSA-024, PQ-050).');
  const hidden = config.webApp?.hiddenModules ?? [];
  const unknown = hidden.filter((id) => !(WEB_APP_MODULES as readonly string[]).includes(id));
  if (unknown.length) throw new Error(`Unknown web-app modules in webApp.hiddenModules: ${unknown.join(', ')}.`);
  // The shell needs a session and a family to be usable at all.
  if (hidden.some((id) => id === 'account' || id === 'family' || id === 'home')) {
    throw new Error('account, family and home cannot be hidden: the web-app needs them.');
  }
  return config;
};
