// Errors that cross the layers and are mapped to RFC 9457 by the error handler.
// No parameter properties (erasableSyntaxOnly): fields are declared explicitly.

export const ERROR_TYPE_BASE = 'https://my-family-pal.com/errors';

export interface ErrorFieldDetail {
  readonly pointer: string;
  readonly detail: string;
}

/** Domain/application error with a stable `code` (becomes the suffix of the problem+json `type`). */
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
  constructor(message = 'Authentication required.') {
    super('unauthenticated', message, 401);
  }
}

export class ForbiddenError extends DomainError {
  constructor(message = 'Not allowed to perform this operation.', code = 'forbidden') {
    super(code, message, 403);
  }
}

export class NotFoundError extends DomainError {
  constructor(message = 'Resource not found.', code = 'not-found') {
    super(code, message, 404);
  }
}

export class ConflictError extends DomainError {
  constructor(message: string, code = 'conflict') {
    super(code, message, 409);
  }
}

/**
 * Thrown by transactional adapters when the idempotency key was already written
 * by another concurrent request. The kit reads the record again and replays the response.
 */
export class DuplicateRequestError extends Error {
  constructor() {
    super('Idempotency-Key already recorded.');
    this.name = 'DuplicateRequestError';
  }
}
