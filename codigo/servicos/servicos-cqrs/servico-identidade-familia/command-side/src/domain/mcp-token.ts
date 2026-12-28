import { MCP_OPERATIONS } from './mcp-operations.ts';

// Token with which the MCP server of the members speaks to the services (ADR-0084 §5): of one person, for one tool, for a
// short time. It never leaves the server.

/** Enough for the slowest tool, that has 29 seconds. The decision asks for 5 minutes at most. */
export const MCP_TOKEN_SECONDS = 120;
/** Clocks of two functions are not the same. */
const CLOCK_SECONDS = 30;

const HEADER = { alg: 'RS256', typ: 'JWT' } as const;
const ACTOR = 'mcp-membros';

export interface McpTokenPlace {
  /** `mfp-<env>-mcp-token`: a token of one environment is worth nothing in another. */
  readonly issuer: string;
  readonly audience: string;
}

export interface McpTokenHolder {
  readonly userId: string;
  readonly familyId: string;
  readonly role: string;
  readonly clientName: string;
  /** The only service that takes a command with it. */
  readonly writes?: string | undefined;
}

interface Claims {
  readonly iss: string;
  readonly aud: string;
  readonly sub: string;
  readonly act: { readonly sub: string; readonly client: string };
  readonly scope: string;
  readonly memberships: string;
  readonly iat: number;
  readonly exp: number;
}

const encode = (value: object): string => Buffer.from(JSON.stringify(value)).toString('base64url');
const writing = (service: string): string => `write:${service}`;

/** What is signed: header and claims. */
export const mcpTokenText = ({ issuer, audience }: McpTokenPlace, { userId, familyId, role, clientName, writes }: McpTokenHolder, now: Date): string => {
  const iat = Math.floor(now.getTime() / 1000);
  const claims: Claims = {
    iss: issuer,
    aud: audience,
    sub: userId,
    act: { sub: ACTOR, client: clientName },
    scope: writes ? `read ${writing(writes)}` : 'read',
    memberships: `${familyId}:${role}`,
    iat,
    exp: iat + MCP_TOKEN_SECONDS,
  };
  return `${encode(HEADER)}.${encode(claims)}`;
};

export interface ReadToken {
  readonly text: string;
  readonly signature: Uint8Array;
  readonly claims: Claims;
}

/** The parts of a token that says what it has to say. The signature is still to be checked. */
export const readMcpToken = (token: string, { issuer, audience }: McpTokenPlace, now: Date): ReadToken | undefined => {
  const [header, payload, signature, ...rest] = token.split('.');
  if (!header || !payload || !signature || rest.length > 0) return undefined;
  try {
    const { alg } = JSON.parse(Buffer.from(header, 'base64url').toString('utf8')) as { readonly alg?: unknown };
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Partial<Claims> | null;
    const at = now.getTime() / 1000;
    const isGood =
      alg === HEADER.alg &&
      claims?.iss === issuer &&
      claims.aud === audience &&
      claims.act?.sub === ACTOR &&
      [claims.sub, claims.act.client, claims.scope, claims.memberships].every((each) => typeof each === 'string' && each !== '') &&
      typeof claims.iat === 'number' &&
      typeof claims.exp === 'number' &&
      claims.iat <= at + CLOCK_SECONDS &&
      claims.exp > at &&
      claims.exp - claims.iat <= MCP_TOKEN_SECONDS;
    return isGood ? { text: `${header}.${payload}`, signature: Buffer.from(signature, 'base64url'), claims: claims as Claims } : undefined;
  } catch {
    return undefined;
  }
};

const OPERATION = /^\/api\/([a-z]+)\/v1\/(commands|queries)\/([A-Za-z]+)$/;

/** Reads what the tools read; writes only in the service of the tool, and only what the assistant may do as well. */
export const mayCall = ({ scope }: Pick<Claims, 'scope'>, method: string, path: string): boolean => {
  const [, service, kind, name] = OPERATION.exec(path) ?? [];
  if (!service || !kind || !name || !Object.hasOwn(MCP_OPERATIONS, service)) return false;
  const operations = MCP_OPERATIONS[service];
  if (kind === 'queries') return method === 'GET' && operations?.queries.has(name) === true;
  return method === 'POST' && operations?.commands.has(name) === true && scope.split(' ').includes(writing(service));
};
