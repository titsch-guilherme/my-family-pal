import type { JsonSchema } from '@mfp/service-kit';
import type { OperatorRole } from '../../../domain/operator.ts';

/** What the contract of a management operation (`Admin<Name>`, ADR-0061) says about it: the only source of the policy. */
export interface Operation {
  readonly name: string;
  readonly roles: ReadonlyArray<OperatorRole>;
  readonly reasonRequired: boolean;
  readonly twoStep: boolean;
  readonly recentSignIn: boolean;
  /** Schema of the body (commands) or of the query string (queries). */
  readonly input: JsonSchema;
}

interface AdminContract {
  readonly title: string;
  readonly properties: Readonly<Record<string, unknown>>;
  readonly required?: ReadonlyArray<string>;
  readonly 'x-admin': { readonly roles: ReadonlyArray<string>; readonly reason: string; readonly confirmation: string; readonly recentPasskey: boolean };
}

const policyOf = (contract: AdminContract): Omit<Operation, 'input'> => ({
  name: contract.title,
  roles: contract['x-admin'].roles as ReadonlyArray<OperatorRole>,
  reasonRequired: contract['x-admin'].reason === 'required',
  twoStep: contract['x-admin'].confirmation === 'two-step',
  recentSignIn: contract['x-admin'].recentPasskey,
});

/**
 * The missing reason and the missing confirmation have codes of their own (`reason_required`, `confirmation_required`), so
 * they are left out of the schema of the route and checked by the handler.
 */
export const commandOperation = (contract: AdminContract): Operation => ({
  ...policyOf(contract),
  input: {
    type: 'object',
    additionalProperties: false,
    properties: contract.properties,
    required: (contract.required ?? []).filter((field) => field !== 'reason'),
  },
});

export const queryOperation = (contract: AdminContract): Operation => ({ ...policyOf(contract), input: contract.properties.params as JsonSchema });
