// Synthetic seed (ADR-0035 §4): loaded through the services' own commands, via the local edge, with
// the token of each persona. Idempotent: every command carries a fixed Idempotency-Key, so a second
// run is answered from the idempotency store instead of duplicating data. Never real data.
import { loadPersonas, OIDC_ISSUER_ID, port } from '../src/settings.ts';
import { SEED_STEPS, type SeedStep } from './steps.ts';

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

export const runStep = async (step: SeedStep, env: NodeJS.ProcessEnv = process.env): Promise<number> => {
  const token = await personaToken(step.persona, env);
  const response = await fetch(`http://127.0.0.1:${port('gateway', env)}${step.path}`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
      'idempotency-key': `seed-${step.id}`,
      ...(step.familyId ? { 'x-family-id': step.familyId } : {}),
    },
    body: JSON.stringify(step.body),
  });
  if (!response.ok && response.status !== 409) {
    throw new Error(`seed step ${step.id} (${step.path}) answered ${response.status}: ${await response.text()}`);
  }
  return response.status;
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
  for (const step of steps) console.log(`  ${await runStep(step)} ${step.id}`);
  console.log(`seed: ${steps.length} step(s) applied`);
};
