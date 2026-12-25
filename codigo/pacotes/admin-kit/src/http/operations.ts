import type { JsonSchema } from '@mfp/service-kit';
import type { OperatorRole } from '../operator.ts';

/** What the contract of a management operation (`Admin<Name>`, ADR-0061) says about it: the only source of the policy. */
export interface Operation {
  readonly name: string;
  readonly roles: ReadonlyArray<OperatorRole>;
  /** Of a query, some only need it for certain parameters: the usage of one family, not of the whole platform. */
  readonly reasonRequired: (input: object) => boolean;
  readonly twoStep: boolean;
  readonly recentSignIn: boolean;
  /** No client but the dashboard may call it: an AI client must not approve its own request (RN-BKO-MCP-002). */
  readonly dashboardOnly: boolean;
  /** Schema of the body (commands) or of the query string (queries). */
  readonly input: JsonSchema;
  /** Schema of the parameters a query takes in a header, because the URL reaches the logs (DEC-437). */
  readonly headerInput?: ObjectSchema;
}

export interface ObjectSchema extends JsonSchema {
  readonly properties: Readonly<Record<string, unknown>>;
  readonly required: ReadonlyArray<string>;
}

/** The part of a contract the kit reads (JSON of `codigo/contratos/<service>/admin`). */
export interface AdminContract {
  readonly title: string;
  readonly properties: Readonly<Record<string, unknown>>;
  readonly required?: ReadonlyArray<string>;
  readonly oneOf?: ReadonlyArray<JsonSchema>;
  readonly 'x-contract'?: { readonly id: string; readonly headerParams?: { readonly params: ReadonlyArray<string> } };
  readonly 'x-admin': { readonly roles: ReadonlyArray<string>; readonly reason: string; readonly confirmation: string; readonly recentPasskey: boolean };
  /** `tool: null`: an operation of the dashboard only. */
  readonly 'x-mcp': { readonly tool: string | null };
}

interface ConditionalParams {
  readonly if?: { readonly required: ReadonlyArray<string> };
  readonly then?: { readonly required: ReadonlyArray<string> };
}

const reasonRule = (contract: AdminContract): Operation['reasonRequired'] => {
  const { reason } = contract['x-admin'];
  if (reason !== 'optional') return () => reason === 'required';
  const { if: given, then } = contract.properties.params as ConditionalParams;
  const fields = then?.required.includes('reason') ? given?.required : undefined;
  return (input) => fields !== undefined && fields.every((field) => field in input);
};

const policyOf = (contract: AdminContract): Omit<Operation, 'input'> => ({
  name: contract.title,
  roles: contract['x-admin'].roles as ReadonlyArray<OperatorRole>,
  reasonRequired: reasonRule(contract),
  twoStep: contract['x-admin'].confirmation === 'two-step',
  recentSignIn: contract['x-admin'].recentPasskey,
  dashboardOnly: contract['x-mcp'].tool === null,
});

/** Only the named properties. The missing reason has a code of its own (`reason_required`), so no schema requires it. */
const subset = (schema: Pick<AdminContract, 'properties' | 'required'>, keep: (field: string) => boolean): ObjectSchema => ({
  type: 'object',
  additionalProperties: false,
  properties: Object.fromEntries(Object.entries(schema.properties).filter(([field]) => keep(field))),
  required: (schema.required ?? []).filter((field) => keep(field) && field !== 'reason'),
});

/** The missing confirmation has a code of its own too (`confirmation_required`): the `if`/`else` of the contract is left out. */
export const commandOperation = (contract: AdminContract): Operation => ({
  ...policyOf(contract),
  input: { ...subset(contract, () => true), ...(contract.oneOf ? { oneOf: contract.oneOf } : {}) },
});

export const queryOperation = (contract: AdminContract): Operation => {
  const params = contract.properties.params as Pick<AdminContract, 'properties' | 'required'>;
  const inHeader = contract['x-contract']?.headerParams?.params ?? [];
  return {
    ...policyOf(contract),
    input: subset(params, (field) => !inHeader.includes(field)),
    ...(inHeader.length > 0 ? { headerInput: subset(params, (field) => inHeader.includes(field)) } : {}),
  };
};
