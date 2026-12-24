import Fastify, { LogController, type FastifyInstance } from 'fastify';
import type { LocalIdentity, ServiceSide } from './context.ts';
import type { IdempotencyStore } from './idempotency.ts';
import { buildLoggerOptions, createPseudonymizer } from './logging.ts';
import { createMetrics, type Metrics } from './metrics.ts';
import { installAuthContext } from './plugins/auth-context.ts';
import { installErrorHandler } from './plugins/error-handler.ts';
import { installRequestContext } from './plugins/request-context.ts';

export interface ServiceAppOptions {
  /** Nome do componente nos logs (`servico-alimentacao`). */
  readonly service: string;
  readonly side: ServiceSide;
  /** `local` | `test` | `dev` | `prod` | ... (parâmetro de ambiente). */
  readonly env: string;
  /** Versão/commit implantado. */
  readonly version?: string;
  readonly logLevel?: string;
  /** Destino do log (testes); por padrão stdout. */
  readonly logStream?: { write(message: string): void };
  /**
   * Identity outside the JWT authorizer (the `x-dev-actor` header of the local edge), from `@mfp/service-kit/local`.
   * Only `local` and `test` accept one; the factory refuses it in any AWS environment (ADR-0067).
   */
  readonly localIdentity?: LocalIdentity;
  /**
   * `gateway-claims` (default): the claims of the API Gateway JWT authorizer fill `request.actor`. `own`: the app
   * validates the token itself in its own hook (api-agente, ADR-0007) and the claims plugin is not installed.
   */
  readonly authentication?: 'gateway-claims' | 'own';
  /** Segredo do HMAC de pseudonimização (`actor_hash`/`family_hash`). Obrigatório em `prod`. */
  readonly pseudonymSecret?: string;
  /** Required by commands; a query side may leave it out (the kit then refuses any command route at runtime). */
  readonly idempotencyStore?: IdempotencyStore;
  readonly bodyLimit?: number;
  /** EMF metrics (ADR-0011). Default: EMF on stdout inside Lambda, or on `logStream` when given; off elsewhere. */
  readonly metrics?: Metrics;
  /**
   * Service name of the metrics (namespace `MyFamilyPal/<name>` and `service` dimension). Default: `service` without the
   * `-command`/`-query` suffix, so both sides and the projector publish to the namespace the dashboards read.
   */
  readonly metricsService?: string;
}

/** Placeholder of a side without commands: a command route that reaches it is a wiring bug (500). */
const NO_IDEMPOTENCY_STORE: IdempotencyStore = {
  mode: 'after-response',
  find: () => Promise.reject(new Error('No idempotency store configured for this app.')),
  save: () => Promise.reject(new Error('No idempotency store configured for this app.')),
};

/**
 * Instância Fastify padrão dos serviços CQRS: logger pino JSON com campos obrigatórios e redação,
 * contexto de requisição (correlação/traceparent), contexto de autenticação, erros RFC 9457 e `/health`.
 * Rotas de negócio entram por `registerCommand` / `registerQuery`. Não conhece AWS: o adaptador
 * Lambda (`@fastify/aws-lambda`) fica no `main/lambda.ts` de cada lado do serviço.
 */
export const createServiceApp = (options: ServiceAppOptions): FastifyInstance => {
  const isProd = options.env === 'prod';
  const local = options.env === 'local' || options.env === 'test';
  if (options.localIdentity && !local) throw new Error(`localIdentity só é aceito em local/test (env=${options.env}).`);
  if (isProd && !options.pseudonymSecret) throw new Error('pseudonymSecret é obrigatório em prod.');
  const version = options.version ?? 'dev';

  const app = Fastify({
    logger: buildLoggerOptions({
      service: options.service,
      side: options.side,
      env: options.env,
      version,
      level: options.logLevel ?? (isProd ? 'info' : 'debug'),
      stream: options.logStream,
    }),
    logController: new LogController({ disableRequestLogging: true }),
    bodyLimit: options.bodyLimit ?? 256 * 1024,
    ajv: {
      customOptions: {
        allErrors: true,
        removeAdditional: false,
        coerceTypes: 'array',
        useDefaults: true,
        // Contratos usam multipleOf 0.1/0.01 (gramas, mL): sem precisão, 0.3 não passa em multipleOf 0.1 (ponto flutuante).
        multipleOfPrecision: 6,
        // Extensões dos contratos (ADR-0018) que o Ajv em modo estrito não conhece.
        keywords: ['x-assistant'],
      },
    },
  });

  app.decorate('mfp', {
    service: options.service,
    side: options.side,
    env: options.env,
    version,
    idempotencyStore: options.idempotencyStore ?? NO_IDEMPOTENCY_STORE,
    localIdentity: options.localIdentity,
    pseudonymize: createPseudonymizer(options.pseudonymSecret ?? 'local-dev-secret'),
    metrics:
      options.metrics ??
      createMetrics({ service: options.metricsService ?? options.service.replace(/-(command|query)$/, ''), env: options.env, ...(options.logStream ? { stream: options.logStream } : {}) }),
  });

  installRequestContext(app);
  if (options.authentication !== 'own') installAuthContext(app, { localIdentity: options.localIdentity });
  installErrorHandler(app);

  app.get('/health', (_request, reply) => reply.send({ status: 'ok', service: options.service, side: options.side }));

  return app;
};
