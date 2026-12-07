// Erros que atravessam as camadas e são mapeados para RFC 9457 pelo error handler.
// Sem parameter properties (erasableSyntaxOnly): campos declarados explicitamente.

export const ERROR_TYPE_BASE = 'https://my-family-pal.com/errors';

export interface ErrorFieldDetail {
  readonly pointer: string;
  readonly detail: string;
}

/** Erro de domínio/aplicação com `code` estável (vira o sufixo do `type` do problem+json). */
export class DomainError extends Error {
  readonly code: string;
  readonly status: number;
  readonly errors: ReadonlyArray<ErrorFieldDetail> | undefined;

  constructor(code: string, message: string, status = 422, errors?: ReadonlyArray<ErrorFieldDetail>) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.status = status;
    this.errors = errors;
  }
}

export class ValidationError extends DomainError {
  constructor(message: string, errors?: ReadonlyArray<ErrorFieldDetail>) {
    super('validation-failed', message, 400, errors);
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message = 'Autenticação necessária.') {
    super('unauthenticated', message, 401);
  }
}

export class ForbiddenError extends DomainError {
  constructor(message = 'Sem permissão para esta operação.', code = 'forbidden') {
    super(code, message, 403);
  }
}

export class NotFoundError extends DomainError {
  constructor(message = 'Recurso não encontrado.', code = 'not-found') {
    super(code, message, 404);
  }
}

export class ConflictError extends DomainError {
  constructor(message: string, code = 'conflict') {
    super(code, message, 409);
  }
}

/**
 * Lançado por adaptadores transacionais quando a chave de idempotência já foi gravada
 * por outra requisição concorrente. O kit relê o registro e reproduz a resposta.
 */
export class DuplicateRequestError extends Error {
  constructor() {
    super('Idempotency-Key já registrada.');
    this.name = 'DuplicateRequestError';
  }
}
