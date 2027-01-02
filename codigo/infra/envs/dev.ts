import { loadBucketName } from '../lib/platform/names.ts';
import type { EnvConfig } from './_schema.ts';
import { envVar, PLACEHOLDER_ACCOUNTS } from './_vars.ts';

const origin = 'https://dev.my-family-pal.com';
// Stopgap origin on Amplify Hosting (`mfp-dev-preview`) while CloudFront is blocked; drop it with that stack.
const preview = 'https://main.d3gddjzca9fp6i.amplifyapp.com';

const backoffice = 'https://admin.dev.my-family-pal.com';

export const dev: EnvConfig = {
  name: 'dev',
  account: process.env.MFP_AWS_ACCOUNT_DEV ?? process.env.CDK_DEFAULT_ACCOUNT ?? '',
  region: 'us-east-1',
  domain: { origin, cognitoPrefix: 'mfp-dev-auth' },
  auth: {
    restrictToAllowlist: true,
    allowlistParameter: '/mfp/dev/auth/allowed-emails',
    googleClientId: '969619362715-rsgji82blmf49ahmn4t7q6vmksrr83rc.apps.googleusercontent.com',
    googleClientSecretName: 'mfp/dev/identity/google-client-secret',
    // E2E against the real API (ADR-0066); the AppConfig flag `auth.password-sign-in.enabled` still decides at run time.
    testAccounts: true,
    // Codes of e-mail and password sign-in by the Cognito default sender (only invited e-mails sign up here).
    codeEmail: 'cognito',
    loginPages: 'managed',
    memberMcp: {
      testClientCallbacks: ['http://localhost:4180/callback'],
    },
    callbacks: {
      // Local web-app against dev (ADR-0035 profile `--against dev`) plus the environment's own origin.
      web: [`${origin}/app/auth/callback`, `${preview}/app/auth/callback`, 'http://localhost:4000/app/auth/callback'],
      // HTTPS App Link / universal link of the environment; the custom scheme is the documented fallback.
      android: [`${origin}/app/auth/callback/android`, 'com.myfamilypal.app.dev:/oauth2redirect'],
      ios: [`${origin}/app/auth/callback/ios`, 'com.myfamilypal.app.dev:/oauth2redirect'],
    },
    logouts: {
      web: [`${origin}/app/`, `${preview}/app/`, 'http://localhost:4000/app/'],
      android: ['com.myfamilypal.app.dev:/signout'],
      ios: ['com.myfamilypal.app.dev:/signout'],
    },
  },
  // Dev only until the backoffice is released to prod.
  backoffice: {
    origin: backoffice,
    cognitoPrefix: 'mfp-dev-backoffice',
    callbacks: [`${backoffice}/auth/callback`, 'http://localhost:3200/auth/callback'],
    logouts: [`${backoffice}/`, 'http://localhost:3200/'],
    mcpClients: {
      // The port is fixed: `claude mcp add --callback-port 8765` (runbook of the component).
      'claude-code': { name: 'Claude Code', callbacks: ['http://localhost:8765/callback'] },
      'claude-ai': { name: 'Claude', callbacks: ['https://claude.ai/api/mcp/auth_callback'] },
    },
    // No `auditArchiveAccount` yet: it comes with the bucket of dev in mfp-security (07-devops/operacao §3.6).
    firstAdminEmail: process.env.MFP_BACKOFFICE_ADMIN_EMAIL_DEV ?? '',
  },
  api: {
    corsOrigins: [origin, preview, 'http://localhost:4000'],
    // Seven devices running E2E journeys next to the web journeys, each opening screens with up to ~30 requests in a second (DEC-2439).
    throttle: { rate: 100, burst: 200 },
  },
  // SES sandbox in dev: only verified recipients receive the confirmation email.
  mail: { domain: 'dev.my-family-pal.com', from: 'My Family Pal (dev) <no-reply@dev.my-family-pal.com>' },
  // Landing and web-app, deployed by deploy-dev on every merge in main (2026-12-13).
  preview: { inPipeline: true, webApp: true },
  // Module 02 entered main without its G0 (DEC-330); shown in dev, even partial, so Recipes can be validated (DEC-336).
  // Prod keeps it hidden until each capability passes its own G0.
  // The Assistant has been shown in dev since before its model answered (DEC-1651).
  // Tasks and Calendar (module 08) are shown here since all their screens and services are in main (DEC-1267). Prod too (DEC-2790).
  webApp: { hiddenModules: [] },
  nativeApps: { android: { missingDestinations: ['tasks', 'calendar'] }, ios: { missingDestinations: ['assistant', 'tasks', 'calendar'] } },
  assistant: {
    throttle: { rate: 5, burst: 10 },
    dependentPhotos: true,
    // The cheapest Claude of today.
    model: {
      provider: 'anthropic',
      id: 'claude-haiku-5-5',
      // Only the role of the chat gets a token with these ids: they are not secrets (07-devops/operacao §3.3).
      access: {
        organizationId: '3a080bbc-7283-4b64-977c-4dc24099f6d2',
        federationRuleId: 'fdrl_01XGWMWQeiGHTgikN3MmXRg7',
        serviceAccountId: 'svac_01SNmqmSAw9oym3TThHLbaaT',
        workspaceId: 'wrkspc_01LeWEvbQfwdG8BBcQo9Pc5C',
      },
      prices: { input: 0.11, output: 0.55, cacheRead: 0.011, cacheWrite: 0.1375 },
      // With nowhere else to reason, it did so in the answer, and the person read it (DEC-2954).
      fields: { thinking: { type: 'adaptive' }, output_config: { effort: 'low' } },
      // The reasoning comes out of it, and a plan of six days did not fit in the 4,000 of the service (DEC-2956).
      outputTokens: 8_000,
    },
  },
  ciRunners: {
    repository: 'titsch-guilherme/my-family-pal',
    // Every ci-*.yml: the suites deploy-dev calls run inside it, on GitHub's runners.
    workflows: [
      'ci-api-agente.yml', 'ci-app-android.yml', 'ci-contratos.yml', 'ci-docs.yml', 'ci-e2e.yml', 'ci-infra.yml', 'ci-landing-page.yml',
      'ci-mcp-backoffice.yml', 'ci-mcp-membros.yml', 'ci-servicos.yml', 'ci-web-admin-app.yml', 'ci-web-app.yml',
    ],
    label: 'mfp-ci',
    // Each machine lives for one job, so more of them empty the queue sooner at the same cost per job.
    max: 6,
    // 8 vCPUs and at least 16 GB, cheapest spot first (2026-12-24).
    instanceTypes: ['m6a.2xlarge', 'c7i.2xlarge', 'm7a.2xlarge', 'c7a.2xlarge'],
    tokenSecretName: 'mfp/dev/ci-runners/github-token',
  },
  brandedFoods: { bucket: loadBucketName(envVar('MFP_AWS_ACCOUNT_SHARED', PLACEHOLDER_ACCOUNTS.shared)) },
  data: { retainOnDelete: false, pointInTimeRecovery: false, deletionProtection: false },
  observability: {
    logRetentionDays: 14,
    traceSampling: { reservoirPerSecond: 1, fixedRate: 1 },
    // Nobody gets the dev alarms by e-mail (DIV-2453): they are read in the console.
    alarmEmail: '',
    dataProtection: false,
    // ADR-0073: no DLQ alarms in dev (the account-wide Lambda error alarm reports the failures); ~10x the peak hour of 2026-12.
    dlqAlarms: false,
    // E2E journeys and deploys fail a function now and then: e-mail only from 3 errors in 5 min (ADR-0073).
    lambdaErrorsThreshold: 2,
    logVolumeAlarmMbPerHour: 100,
    rumSessionSampleRate: 1,
    synthetics: false,
  },
};
