// Synthetic seed (ADR-0035 §4): loaded through the services' own commands, via the local edge, with
// the token of each persona. Idempotent: every command carries a fixed Idempotency-Key, so a second
// run is answered from the idempotency store instead of duplicating data. Never real data.
import { loadPersonas, OIDC_ISSUER_ID, port } from '../src/settings.ts';
import { SEED_STEPS, type SeedContext, type SeedStep } from './steps.ts';

/** Persona token from the local issuer (client credentials: `sub` = the persona id). */
export const personaToken = async (persona: string, env: NodeJS.ProcessEnv = process.env): Promise<string> => {
  const response = await fetch(`http://127.0.0.1:${port('oidc', env)}/${OIDC_ISSUER_ID}/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: persona, client_secret: 'local', scope: 'openid' }),
  });
  if (!response.ok) throw new Error(`token for ${persona}: issuer answered ${response.status}`);
  return ((await response.json()) as { access_token: string }).access_token;
};

export interface StepOutcome {
  readonly status: number;
  readonly saved: Record<string, string>;
}

export const runStep = async (step: SeedStep, context: SeedContext = {}, env: NodeJS.ProcessEnv = process.env): Promise<StepOutcome> => {
  const token = await personaToken(step.persona, env);
  const body = typeof step.body === 'function' ? step.body(context) : step.body;
  const response = await fetch(`http://127.0.0.1:${port('gateway', env)}${step.path}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', 'idempotency-key': `seed-${step.id}` },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`seed step ${step.id} (${step.path}) answered ${response.status}: ${text}`);
  const result = ((JSON.parse(text) as { result?: Record<string, unknown> }).result ?? {}) as Record<string, unknown>;
  return { status: response.status, saved: step.save ? step.save(result) : {} };
};

export const runSeed = async (steps: readonly SeedStep[] = SEED_STEPS) => {
  const personas = loadPersonas();
  for (const step of steps) {
    if (!Object.hasOwn(personas, step.persona)) throw new Error(`seed step ${step.id}: unknown persona ${step.persona}`);
  }
  if (steps.length === 0) {
    console.log(`seed: no steps yet. Personas available for login: ${Object.keys(personas).join(', ')}`);
    return;
  }
  let context: SeedContext = {};
  for (const step of steps) {
    const outcome = await runStep(step, context);
    context = { ...context, ...outcome.saved };
    console.log(`  ${outcome.status} ${step.id}`);
  }
  if (context.pendingInviteUrl) console.log(`seed: pending invite of family A: ${context.pendingInviteUrl}`);
  console.log(`seed: ${steps.length} step(s) applied`);
};
