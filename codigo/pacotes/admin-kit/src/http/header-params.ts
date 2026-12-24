import { DomainError, ValidationError } from '@mfp/service-kit/errors';
import type { FastifyRequest } from 'fastify';
import type { ObjectSchema, Operation } from './operations.ts';

export const ADMIN_PARAMS_HEADER = 'x-mfp-admin-params';

const invalid = (detail: string): ValidationError => new ValidationError(`Cabeçalho ${ADMIN_PARAMS_HEADER} inválido.`, [{ pointer: `header:${ADMIN_PARAMS_HEADER}`, detail }]);

/** The search term and the reason of a query are personal data: the URL is kept by logs, traces and browsers (DEC-437). */
export const assertNoneInUrl = (request: FastifyRequest, { headerInput }: Operation): void => {
  const given = Object.keys(request.query as object);
  if (headerInput && Object.keys(headerInput.properties).some((field) => given.includes(field))) {
    throw new DomainError('sensitive_param_in_url', `Envie este parâmetro no cabeçalho ${ADMIN_PARAMS_HEADER}.`, 400);
  }
};

const decode = (value: string): unknown => {
  try {
    return JSON.parse(Buffer.from(value, 'base64url').toString('utf8'));
  } catch {
    throw invalid('not a JSON in base64url');
  }
};

/** Checked with the rules the contract gives to the same parameters. */
export const headerParams = (request: FastifyRequest, schema: ObjectSchema): Readonly<Record<string, unknown>> => {
  const raw = request.headers[ADMIN_PARAMS_HEADER];
  const given = typeof raw === 'string' ? decode(raw) : {};
  const check = request.compileValidationSchema(schema as Record<string, unknown>);
  if (!check(given)) throw invalid((check.errors ?? []).map((error) => `${error.instancePath || '/'} ${error.message ?? 'invalid'}`).join('; '));
  return given as Record<string, unknown>;
};
