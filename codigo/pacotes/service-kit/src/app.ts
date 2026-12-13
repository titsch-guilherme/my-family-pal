import Fastify, { LogController, type FastifyInstance } from 'fastify';
import type { ServiceSide } from './context.ts';
import { InMemoryIdempotencyStore, type IdempotencyStore } from './idempotency.ts';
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
  /** Aceitar o header `x-dev-actor`. Padrão: só em `local` e `test`. Recusado em `prod`. */
  readonly devAuth?: boolean;
  /** Segredo do HMAC de pseudonimização (`actor_hash`/`family_hash`). Obrigatório em `prod`. */
  readonly pseudonymSecret?: string;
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

/**
 * Instância Fastify padrão dos serviços CQRS: logger pino JSON com campos obrigatórios e redação,
 * contexto de requisição (correlação/traceparent), contexto de autenticação, erros RFC 9457 e `/health`.
 * Rotas de negócio entram por `registerCommand` / `registerQuery`. Não conhece AWS: o adaptador
 * Lambda (`@fastify/aws-lambda`) fica no `main/lambda.ts` de cada lado do serviço.
 */
export const createServiceApp = (options: ServiceAppOptions): FastifyInstance => {
  const isProd = options.env === 'prod';
  const devAuth = options.devAuth ?? (options.env === 'local' || options.env === 'test');
  if (devAuth && isProd) throw new Error('devAuth não pode ser habilitado em prod.');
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
    idempotencyStore: options.idempotencyStore ?? new InMemoryIdempotencyStore(),
    pseudonymize: createPseudonymizer(options.pseudonymSecret ?? 'local-dev-secret'),
    metrics:
      options.metrics ??
      createMetrics({ service: options.metricsService ?? options.service.replace(/-(command|query)$/, ''), env: options.env, ...(options.logStream ? { stream: options.logStream } : {}) }),
  });

  installRequestContext(app);
  installAuthContext(app, { devAuth });
  installErrorHandler(app);

  app.get('/health', (_request, reply) => reply.send({ status: 'ok', service: options.service, side: options.side }));

  return app;
};
