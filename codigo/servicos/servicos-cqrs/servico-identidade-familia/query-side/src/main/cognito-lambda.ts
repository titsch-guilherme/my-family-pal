// Lambda entries of the Cognito triggers (pre sign-up and pre token generation v2). Read-only role on the `-read`
// table and, in `dev`, on the allowlist parameter (`ALLOWLIST_PARAMETER`, PQ-073).
import { createPreSignUpHandler, createPreTokenHandler, type AllowlistSource } from '../adapters/inbound/cognito/triggers.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';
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

const allowlist = ssmAllowlist(process.env.ALLOWLIST_PARAMETER);
const testAccounts = testAccountGate(process.env);
const container = await createContainer(loadConfig(process.env));

export const preSignUp = createPreSignUpHandler(allowlist, testAccounts);
export const preTokenGeneration = createPreTokenHandler(container.views, allowlist, testAccounts);
