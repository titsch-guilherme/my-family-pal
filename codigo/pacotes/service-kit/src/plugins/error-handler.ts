import type { ProblemDetails } from '@mfp/contracts';
import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AccountNotRegisteredError, DomainError, ERROR_TYPE_BASE, ProjectionBehindError, TooManyRequestsError, type ErrorFieldDetail } from '../errors.ts';

export const PROBLEM_CONTENT_TYPE = 'application/problem+json; charset=utf-8';

/** The contract's `ProblemDetails` (every error returned to the client carries the trace id; padroes-obrigatorios §2). */
export type ServiceProblem = ProblemDetails;

const TITLES: Readonly<Record<number, string>> = {
  400: 'Requisição inválida',
  401: 'Não autenticado',
  403: 'Acesso negado',
  404: 'Não encontrado',
  405: 'Método não permitido',
  409: 'Conflito',
  413: 'Corpo grande demais',
  415: 'Tipo de mídia não suportado',
  422: 'Regra de negócio violada',
  429: 'Muitas requisições',
};

/**
 * Only the `at ...` frames of the stack: the header (`Name: message`) may carry user data, and a multi-line message
 * spans more than the first line.
 */
const stackFrames = (error: Error): string | undefined =>
  error.stack
    ?.split('\n')
    .filter((line) => /^\s+at /.test(line))
    .join('\n') || undefined;

const titleFor = (status: number): string => TITLES[status] ?? (status >= 500 ? 'Erro interno' : 'Erro');

interface AjvIssue {
  readonly instancePath?: string;
  readonly message?: string;
  readonly params?: { readonly missingProperty?: string; readonly additionalProperty?: string };
}

const pointerOf = (issue: AjvIssue, context: string | undefined): string => {
  const base = issue.instancePath ?? '';
  const extra = issue.params?.missingProperty ?? issue.params?.additionalProperty;
  const pointer = extra ? `${base}/${extra}` : base;
  return context === 'querystring' ? `?${pointer.replace(/^\//, '')}` : pointer || '/';
};

const fieldErrors = (error: FastifyError): ErrorFieldDetail[] =>
  ((error.validation ?? []) as AjvIssue[]).map((issue) => ({
    pointer: pointerOf(issue, error.validationContext),
    detail: issue.message ?? 'valor inválido',
  }));

export const buildProblem = (
  request: FastifyRequest,
  status: number,
  code: string,
  detail: string | undefined,
  errors?: ReadonlyArray<ErrorFieldDetail>,
): ServiceProblem => ({
  type: `${ERROR_TYPE_BASE}/${code}`,
  title: titleFor(status),
  status,
  ...(detail ? { detail } : {}),
  instance: request.url.split('?')[0] ?? request.url,
  code,
  ...(request.ctx ? { correlationId: request.ctx.correlationId, traceId: request.ctx.traceId } : {}),
  ...(errors && errors.length > 0 ? { errors } : {}),
});

export const sendProblem = (reply: FastifyReply, problem: ServiceProblem): FastifyReply =>
  reply.status(problem.status).header('content-type', PROBLEM_CONTENT_TYPE).send(JSON.stringify(problem));

/**
 * RFC 9457 em todos os erros. Erros de domínio/autorização viram 4xx com `code` estável; validação
 * do schema vira 400 com `errors[]` (JSON Pointer); qualquer outra coisa vira 500 genérico — detalhes
 * internos só no log (nunca na resposta).
 */
export const installErrorHandler = (app: FastifyInstance): void => {
  app.setErrorHandler((error: FastifyError | DomainError, request, reply) => {
    const log = request.log;
    const operation = request.operation ?? 'unknown';

    if (error instanceof DomainError) {
      request.errorCode = error.code;
      log.warn({ operation, outcome: 'rejected', error_code: error.code }, 'request rejected');
      if (error instanceof ProjectionBehindError || error instanceof TooManyRequestsError) void reply.header('retry-after', String(error.retryAfterSeconds));
      const problem = buildProblem(request, error.status, error.code, error.message, error.errors);
      return sendProblem(reply, error instanceof AccountNotRegisteredError ? { ...problem, currentTermsVersion: error.currentTermsVersion } : problem);
    }

    const fe = error as FastifyError;
    if (fe.validation) {
      request.errorCode = 'validation-failed';
      log.warn({ operation, outcome: 'rejected', error_code: 'validation-failed' }, 'request rejected');
      return sendProblem(
        reply,
        buildProblem(request, 400, 'validation-failed', 'O corpo ou os parâmetros não atendem ao contrato.', fieldErrors(fe)),
      );
    }

    const status = fe.statusCode ?? 500;
    if (status >= 400 && status < 500) {
      const code = (fe.code ?? 'bad-request').toLowerCase().replace(/^fst_err_/, '').replace(/_/g, '-');
      request.errorCode = code;
      log.warn({ operation, outcome: 'rejected', error_code: code }, 'request rejected');
      return sendProblem(reply, buildProblem(request, status, code, fe.message));
    }

    request.errorCode = 'internal-error';
    // Only the error type and stack go to the log: the message may carry user data (padroes-obrigatorios §5).
    log.error({ operation, outcome: 'error', error_code: 'internal-error', error_type: error.name, stack: stackFrames(error) }, 'unhandled error');
    return sendProblem(reply, buildProblem(request, 500, 'internal-error', 'Erro interno. Informe o código de correlação ao suporte.'));
  });

  app.setNotFoundHandler((request, reply) => {
    request.log.warn({ operation: 'unknown', outcome: 'rejected', error_code: 'route-not-found' }, 'route not found');
    return sendProblem(reply, buildProblem(request, 404, 'route-not-found', 'Rota inexistente.'));
  });
};
