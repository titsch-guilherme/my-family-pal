// Local edge (ADR-0035 §1): one origin with the real path map, and the role of the API Gateway JWT
// authorizer: validates the token and forwards the actor in `x-dev-actor` (accepted by the services only with
// SERVICE_ENV=local|test). The local issuer is always accepted; in the hybrid-dev profile the access tokens of
// the dev Cognito pool are accepted too (real Google login against the local services).
import { createServer, request as httpRequest, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { connect } from 'node:net';
import { createJwtVerifier, httpJwksFetcher, JwtError, type JwtClaims } from './jwt.ts';
import { localRuntimeConfig, resolveRoute, type Route } from './routes.ts';
import {
  cognitoIssuer,
  loadHybridDev,
  loadPersonas,
  loadServices,
  loginMode,
  OIDC_ISSUER_ID,
  port,
  type HybridDevConfig,
  type Persona,
  type ServiceDefinition,
} from './settings.ts';

export const DEV_ACTOR_HEADER = 'x-dev-actor';

export interface DevActor {
  readonly userId: string;
  readonly memberships: Readonly<Record<string, string>>;
  readonly type: 'user' | 'admin';
  /** Google profile and `auth_time` of the token, as the Cognito claims carry them (RF-IDF-AUTH-003, RF-IDF-AUTH-010). */
  readonly email?: string;
  readonly name?: string;
  readonly authTime?: number;
}

const text = (value: unknown): string | undefined => (typeof value === 'string' && value.length > 0 ? value : undefined);

/**
 * Actor of a token. A dev Cognito token carries `mfp:uid` and the Google profile (pre-token trigger, ADR-0015);
 * its `mfp:memberships` come from the dev read model, not the local one, so they are dropped (the service
 * authorizes by its own state, RN-IDF-MEMBRO-013). A local issuer token is completed by the persona typed at login.
 */
export const actorFromClaims = (claims: JwtClaims, personas: Readonly<Record<string, Persona>>): DevActor | undefined => {
  const subject = claims.sub;
  if (typeof subject !== 'string' || subject.length === 0) return undefined;
  const authTime = typeof claims.auth_time === 'number' ? claims.auth_time : typeof claims.iat === 'number' ? claims.iat : undefined;
  const cognitoUid = text(claims['mfp:uid']);
  if (cognitoUid) {
    const email = text(claims.email);
    const name = text(claims.name);
    return {
      userId: cognitoUid,
      memberships: {},
      type: 'user',
      ...(email ? { email } : {}),
      ...(name ? { name } : {}),
      ...(authTime !== undefined ? { authTime } : {}),
    };
  }
  const persona = Object.hasOwn(personas, subject) ? personas[subject] : undefined;
  return {
    userId: persona?.uid ?? subject,
    memberships: persona?.memberships ?? {},
    type: persona?.type ?? 'user',
    ...(persona ? { email: persona.email, name: persona.name } : {}),
    ...(authTime !== undefined ? { authTime } : {}),
  };
};

const problem = (res: ServerResponse, status: number, title: string, type: string) => {
  res.writeHead(status, { 'content-type': 'application/problem+json; charset=utf-8' });
  res.end(JSON.stringify({ type: `https://my-family-pal.com/problems/${type}`, title, status }));
};

const HOP_BY_HOP = new Set(['connection', 'keep-alive', 'transfer-encoding', 'upgrade', 'proxy-connection']);

const issuerOf = (token: string): string | undefined => {
  try {
    const payload = JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString('utf8')) as { iss?: unknown };
    return typeof payload.iss === 'string' ? payload.iss : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Verifier of the run: the local issuer, plus the dev Cognito pool when `cognito` is given. A Cognito token must be
 * an access token of one of the dev app clients, as the API Gateway JWT authorizer requires.
 */
export const createTokenVerifier = (
  local: (token: string) => Promise<JwtClaims>,
  cognito?: { readonly issuer: string; readonly clients: readonly string[]; readonly verify: (token: string) => Promise<JwtClaims> },
) =>
  async (token: string): Promise<JwtClaims> => {
    if (!cognito || issuerOf(token) !== cognito.issuer) return local(token);
    const claims = await cognito.verify(token);
    if (claims.iss !== cognito.issuer) throw new JwtError('malformed');
    if (claims.token_use !== 'access' || typeof claims.client_id !== 'string' || !cognito.clients.includes(claims.client_id)) {
      throw new JwtError('malformed');
    }
    return claims;
  };

const cognitoVerifier = (config: HybridDevConfig) => {
  const issuer = cognitoIssuer(config);
  return {
    issuer,
    clients: Object.values(config.cognito.clients),
    verify: createJwtVerifier(httpJwksFetcher(`${issuer}/.well-known/jwks.json`)),
  };
};

export interface GatewayOptions {
  readonly services?: readonly ServiceDefinition[];
  readonly personas?: Readonly<Record<string, Persona>>;
  readonly verify?: (token: string) => Promise<JwtClaims>;
  readonly env?: NodeJS.ProcessEnv;
}

export const createGateway = (options: GatewayOptions = {}) => {
  const env = options.env ?? process.env;
  const services = options.services ?? loadServices();
  const personas = options.personas ?? loadPersonas();
  const verify =
    options.verify ??
    createTokenVerifier(
      createJwtVerifier(httpJwksFetcher(`http://127.0.0.1:${port('oidc', env)}/${OIDC_ISSUER_ID}/jwks`)),
      loginMode(env) === 'cognito-dev' ? cognitoVerifier(loadHybridDev()) : undefined,
    );

  const siteOf = (req: IncomingMessage, admin: boolean): 'main' | 'admin' =>
    admin || (req.headers.host ?? '').startsWith('admin.localhost') ? 'admin' : 'main';

  const handle = async (req: IncomingMessage, res: ServerResponse, admin: boolean) => {
    const route: Route = resolveRoute({ site: siteOf(req, admin), url: req.url ?? '/', method: req.method }, services, env);
    if (route.kind === 'not-found') return problem(res, 404, 'Not found', route.reason);
    if (route.kind === 'config') {
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-cache' });
      return res.end(JSON.stringify(localRuntimeConfig(route.app, env)));
    }

    const headers: Record<string, string | string[]> = {};
    for (const [name, value] of Object.entries(req.headers)) {
      if (value !== undefined && !HOP_BY_HOP.has(name) && name !== DEV_ACTOR_HEADER) headers[name] = value;
    }
    if (route.api) {
      const authorization = req.headers.authorization;
      if (authorization) {
        const token = /^Bearer (.+)$/i.exec(authorization)?.[1];
        if (!token) return problem(res, 401, 'Unauthorized', 'invalid-token');
        try {
          const actor = actorFromClaims(await verify(token), personas);
          if (!actor) return problem(res, 401, 'Unauthorized', 'invalid-token');
          headers[DEV_ACTOR_HEADER] = JSON.stringify(actor);
        } catch (error) {
          if (error instanceof JwtError) return problem(res, 401, 'Unauthorized', 'invalid-token');
          return problem(res, 502, 'Token issuer unavailable', 'issuer-unavailable');
        }
      }
    }

    const target = new URL(route.target);
    const upstream = httpRequest(
      { host: target.hostname, port: target.port, method: req.method, path: route.path, headers },
      (response) => {
        res.writeHead(response.statusCode ?? 502, response.headers);
        response.pipe(res);
      },
    );
    upstream.on('error', () => {
      if (!res.headersSent) problem(res, 502, 'Upstream not running', 'upstream-unavailable');
      else res.destroy();
    });
    req.pipe(upstream);
  };

  /** WebSocket upgrades (HMR of Vite and webpack-dev-server) go to the same target, untouched. */
  const upgrade = (req: IncomingMessage, socket: import('node:stream').Duplex, head: Buffer, admin: boolean) => {
    const route = resolveRoute({ site: siteOf(req, admin), url: req.url ?? '/', method: req.method }, services, env);
    if (route.kind !== 'proxy' || route.api) return socket.destroy();
    const target = new URL(route.target);
    const upstream = connect(Number(target.port), target.hostname, () => {
      const lines = [`${req.method} ${route.path} HTTP/1.1`];
      for (let i = 0; i < req.rawHeaders.length; i += 2) lines.push(`${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}`);
      upstream.write(`${lines.join('\r\n')}\r\n\r\n`);
      if (head.length > 0) upstream.write(head);
      upstream.pipe(socket).pipe(upstream);
    });
    upstream.on('error', () => socket.destroy());
    socket.on('error', () => upstream.destroy());
  };

  const build = (admin: boolean): Server => {
    const server = createServer((req, res) => {
      handle(req, res, admin).catch(() => {
        if (!res.headersSent) problem(res, 500, 'Gateway error', 'gateway-error');
      });
    });
    server.on('upgrade', (req, socket, head) => upgrade(req, socket, head, admin));
    return server;
  };

  return { main: build(false), admin: build(true) };
};

if (import.meta.main) {
  const { main, admin } = createGateway();
  main.listen(port('gateway'), '127.0.0.1', () => console.log(`gateway: http://localhost:${port('gateway')}`));
  admin.listen(port('gatewayAdmin'), '127.0.0.1', () => console.log(`gateway (admin): http://localhost:${port('gatewayAdmin')}`));
}
