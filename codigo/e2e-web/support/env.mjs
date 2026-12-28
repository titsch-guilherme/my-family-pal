// Where the journeys run and the key of the test account API (ADR-0066). Values come from the environment or from the
// `.env` at the repository root (never versioned). Nothing here has a default secret.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
export const DEFAULT_BASE_URL = 'https://dev.my-family-pal.com';
export const DEFAULT_ADMIN_URL = 'https://admin.dev.my-family-pal.com';
/** App client `claude-code` of the operators' pool in dev and its return address: public, in the outputs of the stack. */
const DEFAULT_MCP_CLIENT_ID = 'od0gncg7cj5bcqnaeo6tjoeoh';
const MCP_RETURN = 'http://localhost:8765/callback'; // black-box-ok: return address registered for the MCP client, not a target
const MEMBER_MCP_RETURN = 'http://localhost:4180/callback'; // black-box-ok: return address registered for the test client of the members, not a target
/** Hosts the journeys never touch: prod has no test sign-in and no test accounts (RNF-SEG-019). */
const FORBIDDEN_HOSTS = new Set(['my-family-pal.com', 'www.my-family-pal.com', 'admin.my-family-pal.com']);

/** Parses `KEY=value` lines; quotes around the value are dropped; `#` lines and blanks are ignored. */
export const parseDotenv = (text) => {
  const out = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const at = line.indexOf('=');
    if (at < 1) continue;
    const value = line.slice(at + 1).trim();
    out[line.slice(0, at).trim()] = value.replace(/^(['"])(.*)\1$/, '$2');
  }
  return out;
};

const reader = (vars, dotenvPath) => {
  const file = existsSync(dotenvPath) ? parseDotenv(readFileSync(dotenvPath, 'utf8')) : {};
  return (name) => vars[name] || file[name] || '';
};

const addressOf = (read, name, fallback) => {
  const address = (read(name) || fallback).replace(/\/+$/, '');
  const host = new URL(address).hostname;
  if (FORBIDDEN_HOSTS.has(host)) throw new Error(`E2E never runs against prod (${host}). Set ${name} to the dev environment.`);
  return address;
};

const siteOf = (read) => {
  const baseUrl = addressOf(read, 'MFP_E2E_BASE_URL', DEFAULT_BASE_URL);
  return { baseUrl, appUrl: `${baseUrl}/app/` };
};

/** Public pages only (the landing): the address of the environment, without the test key. Throws on a prod host. */
export const loadSiteEnv = (vars = process.env, dotenvPath = resolve(ROOT, '.env')) => siteOf(reader(vars, dotenvPath));

const testKeyOf = (read) => {
  const testKey = read('MFP_E2E_TEST_KEY');
  if (!testKey) {
    throw new Error('MFP_E2E_TEST_KEY is missing. Read it from Secrets Manager into the local .env (07-devops/ambientes/README.md).');
  }
  return testKey;
};

/** Environment of a run. `vars` wins over the `.env` file. Throws on a prod host or a missing key. */
export const loadEnv = (vars = process.env, dotenvPath = resolve(ROOT, '.env')) => {
  const read = reader(vars, dotenvPath);
  return { ...siteOf(read), testKey: testKeyOf(read) };
};

/** The backoffice has an address of its own (`admin.<environment>`), with the management API at `/api`. */
export const loadAdminEnv = (vars = process.env, dotenvPath = resolve(ROOT, '.env')) => {
  const read = reader(vars, dotenvPath);
  const adminUrl = addressOf(read, 'MFP_E2E_ADMIN_URL', DEFAULT_ADMIN_URL);
  return { adminUrl, mcpUrl: `${adminUrl}/mcp`, mcpClientId: read('MFP_E2E_MCP_CLIENT_ID') || DEFAULT_MCP_CLIENT_ID, mcpReturn: MCP_RETURN, testKey: testKeyOf(read) };
};

/** The MCP server of the members (ADR-0085). Its test client is an app client of the families' pool, only in dev (RF-IA-MCP-009). */
export const loadMemberMcpEnv = (vars = process.env, dotenvPath = resolve(ROOT, '.env')) => {
  const read = reader(vars, dotenvPath);
  const site = siteOf(read);
  const mcpClientId = read('MFP_E2E_MEMBER_MCP_CLIENT_ID');
  if (!mcpClientId) throw new Error('MFP_E2E_MEMBER_MCP_CLIENT_ID is missing. It is in the parameter /mfp/dev/auth/mcp-test-client-id of the dev account (codigo/e2e-channels/README.md).');
  return { ...site, mcpUrl: `${site.baseUrl}/mcp`, mcpClientId, mcpReturn: MEMBER_MCP_RETURN, testKey: testKeyOf(read) };
};
