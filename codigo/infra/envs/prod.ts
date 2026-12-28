import type { EnvConfig } from './_schema.ts';
import { loadBucketName } from '../lib/platform/names.ts';
import { envVar, PLACEHOLDER_ACCOUNTS } from './_vars.ts';

// prod lives on the apex (07-devops/ambientes): its records go in the apex zone of `mfp-shared`, not in a zone of its own.
const origin = 'https://my-family-pal.com';

export const prod: EnvConfig = {
  name: 'prod',
  // Never the default account: a shell with the dev profile would create mfp-prod-* in dev (TRV-005). validate() also
  // refuses a CDK_DEFAULT_ACCOUNT that differs from it.
  account: process.env.MFP_AWS_ACCOUNT_PROD ?? '',
  region: 'us-east-1',
  domain: { origin, cognitoPrefix: 'mfp-prod-auth' },
  auth: {
    // Open to any Google account (validate() enforces it); the parameter is not read when the allowlist is off.
    restrictToAllowlist: false,
    allowlistParameter: '/mfp/prod/auth/allowed-emails',
    // Google OAuth Web client `mfp-prod-cognito` of the project `my-family-pal` (public id; created 2026-12-13).
    googleClientId: '540724368760-fncnndl45nk8ps4omh60a7f8guiqfhfd.apps.googleusercontent.com',
    googleClientSecretName: 'mfp/prod/identity/google-client-secret',
    // Codes of e-mail and password sign-in from no-reply@my-family-pal.com (ADR-0071); the flag stays off until SES
    // production access (RN-IDF-SENHA-015).
    codeEmail: 'ses',
    // Moves to `managed` only after the logins are checked in dev and the owner approves it (DEC-947).
    loginPages: 'classic',
    // Never in prod: `validate` fails the synth if this is turned on (ADR-0066).
    testAccounts: false,
    callbacks: {
      web: [`${origin}/app/auth/callback`],
      android: [`${origin}/app/auth/callback/android`, 'com.myfamilypal.app:/oauth2redirect'],
      ios: [`${origin}/app/auth/callback/ios`, 'com.myfamilypal.app:/oauth2redirect'],
    },
    logouts: {
      web: [`${origin}/app/`],
      android: ['com.myfamilypal.app:/signout'],
      ios: ['com.myfamilypal.app:/signout'],
    },
  },
  // The app asks for ~11 things when it opens: 200 at once are about 18 people opening it in the same second (DEC-2439).
  api: { corsOrigins: [origin], throttle: { rate: 100, burst: 200 } },
  mail: { domain: 'my-family-pal.com', from: 'My Family Pal <no-reply@my-family-pal.com>' },
  // Landing and web-app (my-family-pal.com/app), on the apex, from Amplify while CloudFront is blocked; deployed by
  // deploy-prod with the owner's approval (landing approved 2026-12-13, web-app DEC-166). Any Google account can sign in.
  preview: { inPipeline: true, webApp: true },
  // No service in prod yet (ADR-0051 decision 6, DEC-167): out of the web-app until theirs is deployed here. The
  // servico-alimentacao is up in prod with the base catalog loaded: foods, recipes and menu are shown, together (DEC-344).
  // Tasks (module 08) stays hidden until all its screens are there and its service is deployed here.
  webApp: { hiddenModules: ['assistant', 'tasks'] },
  apexZone: {
    name: 'my-family-pal.com',
    writerRoleArn: `arn:aws:iam::${process.env.MFP_AWS_ACCOUNT_SHARED ?? ''}:role/mfp-dns-prod-writer`,
  },
  // Branded products of Open Food Facts, on the web and on Android (DEC-1712). The synth fails without their open copy.
  brandedFoods: { bucket: loadBucketName(envVar('MFP_AWS_ACCOUNT_SHARED', PLACEHOLDER_ACCOUNTS.shared)) },
  data: { retainOnDelete: true, pointInTimeRecovery: true, deletionProtection: true },
  observability: {
    logRetentionDays: 30,
    traceSampling: { reservoirPerSecond: 1, fixedRate: 0.1 },
    // Required in prod (validate): the topic of the critical alarms must reach someone (TRV-018).
    alarmEmail: envVar('MFP_ALARM_EMAIL_PROD', 'alarms@example.com'),
    dataProtection: true,
    // ADR-0073: every DLQ alarms in prod; ~10x the peak hour of 2026-12.
    dlqAlarms: true,
    lambdaErrorsThreshold: 0,
    logVolumeAlarmMbPerHour: 100,
    rumSessionSampleRate: 0.5,
    synthetics: true,
  },
};
