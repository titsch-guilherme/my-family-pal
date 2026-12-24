import type { Operation } from './tool.ts';

/** What the client does next: fix the call, wait and repeat it, ask the operator, or have them sign in again. */
export type NextStep = 'fix' | 'wait' | 'ask-operator' | 'sign-in';

export interface FieldError {
  readonly pointer: string;
  readonly detail: string;
}

interface FailureDetails {
  readonly retryAfterSeconds?: number | undefined;
  readonly correlationId?: string | undefined;
  readonly errors?: readonly FieldError[] | undefined;
}

/** A tool call that did not do what was asked, with a stable code (RN-BKO-MCP-008). */
export class ToolFailure extends Error {
  readonly code: string;
  readonly nextStep: NextStep;
  readonly details: FailureDetails;

  constructor(code: string, message: string, nextStep: NextStep, details: FailureDetails = {}) {
    super(message);
    this.name = 'ToolFailure';
    this.code = code;
    this.nextStep = nextStep;
    this.details = details;
  }
}

/** The API no longer takes the operator's token: the client has to authorize again, which is not an answer of the tool. */
export class SignInRequired extends Error {
  constructor() {
    super('The management API refused the access token.');
    this.name = 'SignInRequired';
  }
}

export const reasonRequired = (): ToolFailure =>
  new ToolFailure('reason_required', 'Informe `reason` com `category` (support, privacy, abuse, data-correction ou other) e `text`. Pergunte o motivo ao operador.', 'fix');

export const rateLimited = (retryAfterSeconds: number, correlationId?: string): ToolFailure =>
  new ToolFailure('rate_limited', `Limite de chamadas atingido. Espere ${retryAfterSeconds} s e repita a chamada.`, 'wait', { retryAfterSeconds, correlationId });

/** The page where the passkey approves one action is still to come (RF-BKO-MCP-004); until then the panel does these. */
export const passkeyRequired = (): ToolFailure =>
  new ToolFailure('reauth_required', 'Esta ação só é executada com a passkey do operador, e a aprovação pelo MCP ainda não está disponível. Nada mudou: peça ao operador que faça a ação no painel.', 'ask-operator');

/** Until the first access is complete, no tool answers (RN-BKO-ACESSO-002). */
export const passkeyMissing = (): ToolFailure =>
  new ToolFailure('reauth_required', 'O operador ainda não tem uma passkey. Peça que ele entre no painel do backoffice e crie a passkey; depois disso, repita a chamada.', 'ask-operator');

export const operationUnavailable = (): ToolFailure =>
  new ToolFailure('operation_unavailable', 'Esta operação ainda não está disponível neste ambiente. Avise o operador.', 'ask-operator');

export const serviceUnavailable = (confirming: boolean, correlationId?: string): ToolFailure =>
  new ToolFailure(
    'service_unavailable',
    confirming
      ? 'A API de gestão não respondeu, e a ação pode ter sido feita. Repita com o mesmo `confirmationId`: ela não é executada duas vezes.'
      : 'A API de gestão não respondeu. Tente de novo em alguns segundos.',
    'wait',
    { retryAfterSeconds: 5, correlationId },
  );

export interface ApiProblem {
  readonly status: number;
  /** Body of the answer: RFC 9457 when a service wrote it, anything when the gateway did. */
  readonly body: unknown;
  readonly retryAfterSeconds: number | undefined;
}

const INVALID_CONFIRMATION = new Set(['confirmation_mismatch', 'confirmation_required', 'idempotency-key-reuse']);

/** The service's code and message, unless the MCP has its own code for the case (table of RN-BKO-MCP). */
export const failureOf = ({ status, body, retryAfterSeconds }: ApiProblem, operation: Pick<Operation, 'confirmation'>, confirming: boolean): ToolFailure | SignInRequired => {
  const { code, detail, correlationId, errors } = (body && typeof body === 'object' ? body : {}) as {
    readonly code?: string;
    readonly detail?: string;
    readonly correlationId?: string;
    readonly errors?: readonly FieldError[];
  };
  if (status === 429) return rateLimited(retryAfterSeconds ?? 1, correlationId);
  if (status === 401) {
    if (code !== 'reauth_required') return new SignInRequired();
    return new ToolFailure(code, 'Esta ação exige que o operador entre de novo com a passkey. Depois disso, repita com o mesmo `confirmationId`, se ele ainda valer.', 'sign-in', { correlationId });
  }
  if (status >= 500) return serviceUnavailable(confirming, correlationId);
  // The gateway answers a path that no service has without a code.
  if (status === 404 && (!code || code === 'route-not-found')) return operationUnavailable();
  if (operation.confirmation === 'two-step' && code && INVALID_CONFIRMATION.has(code)) {
    return new ToolFailure('confirmation_invalid', 'A confirmação venceu, já foi usada ou é de outros parâmetros. Peça uma prévia nova, sem `confirmationId`, e mostre ao operador.', 'fix', { correlationId });
  }
  const nextStep = retryAfterSeconds !== undefined ? 'wait' : status === 400 ? 'fix' : 'ask-operator';
  return new ToolFailure(code ?? 'request_refused', detail ?? 'A API de gestão recusou o pedido.', nextStep, { correlationId, errors, retryAfterSeconds });
};
