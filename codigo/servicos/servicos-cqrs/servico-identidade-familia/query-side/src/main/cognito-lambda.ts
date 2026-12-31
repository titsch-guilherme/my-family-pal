// Lambda entries of the Cognito triggers (pre sign-up and pre token generation v2). Read-only role on the `-read`
// table (pre token also puts the last access there), the feature flags and, in `dev`, the allowlist parameter (`ALLOWLIST_PARAMETER`, PQ-073). The pre sign-up
// role also reads the sign-up signing key and may list, link and delete users of its pool (ADR-0071).
import { flagsFromEnvironment } from '@mfp/service-kit/flags';
import {
  createAccessRecorder,
  createCustomMessageHandler,
  createPreAuthenticationHandler,
  createPreSignUpHandler,
  createPreTokenHandler,
  type AllowlistSource,
  type MemberMcpLogin,
} from '../adapters/inbound/cognito/triggers.ts';
import { createAppClients } from '../adapters/outbound/cognito/app-clients.ts';
import { CognitoUserDirectory } from '../adapters/outbound/cognito/cognito-user-directory.ts';
import { createDocumentClient } from '../adapters/outbound/dynamodb/document-client.ts';
import { DynamoTimeline } from '../adapters/outbound/dynamodb/dynamo-timeline.ts';
import { createSecretReader } from '../adapters/outbound/secrets/secrets-manager.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';
import { codeRequestVerifier, passwordSignInGate, signUpVerifier } from './password-sign-in.ts';
import { testAccountGate } from './test-account-gate.ts';

const CACHE_MS = 60_000;

/** SSM StringList read with a short cache, so a removed e-mail stops working within a minute. */
const ssmAllowlist = (name: string | undefined): AllowlistSource => {
  if (!name) return async () => undefined;
  let cached: { at: number; value: ReadonlySet<string> } | undefined;
  return async () => {
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.value;
    const { SSMClient, GetParameterCommand } = await import('@aws-sdk/client-ssm');
    const out = await new SSMClient({}).send(new GetParameterCommand({ Name: name }));
    const value = new Set(
      (out.Parameter?.Value ?? '')
        .split(/[\s,]+/)
        .map((email) => email.trim().toLowerCase())
        .filter((email) => email.length > 0 && email !== '-'),
    );
    cached = { at: Date.now(), value };
    return value;
  };
};

/** Tries of a parameter that is not there: the deploy that creates it may update this function first. */
const PARAMETER_TRIES = 5;
const PARAMETER_WAIT_MS = 600;

/** A value that never changes, read once. With no answer the login fails: nobody gets a token by mistake. */
const parameterOnce = (name: string) => {
  let cached: string | undefined;
  return async (): Promise<string> => {
    if (cached) return cached;
    const { SSMClient, GetParameterCommand, ParameterNotFound } = await import('@aws-sdk/client-ssm');
    const ssm = new SSMClient({});
    for (let tries = 1; ; tries += 1) {
      try {
        cached = (await ssm.send(new GetParameterCommand({ Name: name }))).Parameter?.Value;
        if (!cached) throw new Error(`empty parameter ${name}`);
        return cached;
      } catch (error) {
        if (!(error instanceof ParameterNotFound) || tries === PARAMETER_TRIES) throw error;
        await new Promise((resolve) => setTimeout(resolve, PARAMETER_WAIT_MS));
      }
    }
  };
};

/** The ids of the apps; `undefined` while the deploy has not created the parameter. Any other failure refuses the login. */
const appClientIds = (name: string) => {
  let cached: string | undefined;
  return async (): Promise<string | undefined> => {
    if (cached) return cached;
    const { SSMClient, GetParameterCommand, ParameterNotFound } = await import('@aws-sdk/client-ssm');
    try {
      cached = (await new SSMClient({}).send(new GetParameterCommand({ Name: name }))).Parameter?.Value;
    } catch (error) {
      if (error instanceof ParameterNotFound) return undefined;
      throw error;
    }
    if (!cached) throw new Error(`empty parameter ${name}`);
    return cached;
  };
};

/** Login of the member MCP server. The pool triggers this function, so the ids of its clients come from parameters. */
const memberMcpLogin = (appClientsParameter: string | undefined, testClientParameter: string | undefined): MemberMcpLogin | undefined => {
  if (!appClientsParameter) return undefined;
  return {
    isApp: createAppClients(appClientIds(appClientsParameter)),
    testClientId: testClientParameter ? parameterOnce(testClientParameter) : async () => undefined,
  };
};

/** The signing key, read once from Secrets Manager; without the variable no self sign-up is accepted. */
const signingKey = (secretId: string | undefined) => (secretId ? () => createSecretReader()(secretId) : undefined);

const allowlist = ssmAllowlist(process.env.ALLOWLIST_PARAMETER);
const flags = flagsFromEnvironment(process.env, (error) => console.error(JSON.stringify({ level: 'error', msg: 'feature flags unreadable', error: String(error) })));
const testAccounts = testAccountGate(process.env, flags);
const passwordSignIn = passwordSignInGate(process.env, flags);
const container = await createContainer(loadConfig(process.env));

const { TIMELINE_TABLE } = process.env;
/** Only the trigger of the tokens has the table. */
const signIns = TIMELINE_TABLE ? new DynamoTimeline(createDocumentClient(), TIMELINE_TABLE) : { put: async () => {} };
const recordAccess = createAccessRecorder(
  container.views,
  signIns,
  () => new Date(),
  (error) => console.warn(JSON.stringify({ level: 'warn', msg: 'last access not recorded', error: error instanceof Error ? error.name : 'unknown' })),
);

export const preSignUp = createPreSignUpHandler(allowlist, testAccounts, {
  enabled: passwordSignIn,
  verifySignUp: signUpVerifier(signingKey(process.env.SIGN_UP_KEY_SECRET_ID)),
  directory: new CognitoUserDirectory(),
});
export const preTokenGeneration = createPreTokenHandler(
  container.views,
  allowlist,
  testAccounts,
  passwordSignIn,
  recordAccess,
  memberMcpLogin(process.env.APP_CLIENTS_PARAMETER, process.env.MCP_TEST_CLIENT_PARAMETER),
);
export const preAuthentication = createPreAuthenticationHandler(testAccounts, passwordSignIn);
export const customMessage = createCustomMessageHandler(passwordSignIn, codeRequestVerifier(signingKey(process.env.SIGN_UP_KEY_SECRET_ID)));
