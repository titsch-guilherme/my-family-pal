import type { Operator } from './operator-authenticator.ts';

export interface OperatorPasskeys {
  /** Whether the operator has a passkey. Throws the failure of the management API when it cannot tell. */
  has(operator: Operator, trace: { readonly correlationId: string; readonly traceparent: string }): Promise<boolean>;
}
