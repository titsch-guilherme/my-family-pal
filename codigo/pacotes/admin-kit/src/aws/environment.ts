import type { AuditWriter, CallCounter, Channel, ConfirmationStore, ConnectionStore, OperatorAccounts } from '../ports.ts';
import { createCognitoClient, createDocumentClient } from './clients.ts';
import { CognitoOperatorAccounts } from './cognito-operator-accounts.ts';
import { DynamoAuditWriter } from './dynamo-audit-writer.ts';
import { DynamoCallCounter } from './dynamo-call-counter.ts';
import { DynamoConfirmationStore } from './dynamo-confirmation-store.ts';
import { DynamoConnectionStore } from './dynamo-connection-store.ts';

type Variables = Readonly<Record<string, string | undefined>>;

export interface OperatorEnvironment {
  readonly userPoolId: string;
  readonly controlTable: string;
  readonly auditTable: string;
  /** Channel of each app client of the pool. */
  readonly channels: Readonly<Record<string, Channel>>;
}

/** The variables `managementVariables` of the IaC gives to a function. Fails at the cold start when one is missing. */
export const operatorEnvironment = (vars: Variables): OperatorEnvironment => {
  const { OPERATOR_POOL_ID, OPERATOR_CLIENTS, BACKOFFICE_CONTROL_TABLE, BACKOFFICE_AUDIT_TABLE } = vars;
  if (!OPERATOR_POOL_ID || !OPERATOR_CLIENTS || !BACKOFFICE_CONTROL_TABLE || !BACKOFFICE_AUDIT_TABLE) {
    const missing = Object.entries({ OPERATOR_POOL_ID, OPERATOR_CLIENTS, BACKOFFICE_CONTROL_TABLE, BACKOFFICE_AUDIT_TABLE }).flatMap(([name, value]) => (value ? [] : [name]));
    throw new Error(`${missing.join(', ')} required by the management operations.`);
  }
  return {
    userPoolId: OPERATOR_POOL_ID,
    controlTable: BACKOFFICE_CONTROL_TABLE,
    auditTable: BACKOFFICE_AUDIT_TABLE,
    channels: JSON.parse(OPERATOR_CLIENTS) as Record<string, Channel>,
  };
};

/** The options of `createAdminApi` that come from AWS. */
export const awsAdminOptions = ({
  userPoolId,
  controlTable,
  auditTable,
  channels,
}: OperatorEnvironment): {
  readonly operators: OperatorAccounts;
  readonly calls: CallCounter;
  readonly connections: ConnectionStore;
  readonly confirmations: ConfirmationStore;
  readonly trail: AuditWriter;
  readonly channels: OperatorEnvironment['channels'];
} => {
  const documents = createDocumentClient();
  return {
    operators: new CognitoOperatorAccounts(createCognitoClient(), userPoolId),
    calls: new DynamoCallCounter(documents, controlTable),
    connections: new DynamoConnectionStore(documents, controlTable),
    confirmations: new DynamoConfirmationStore(documents, controlTable),
    trail: new DynamoAuditWriter(documents, auditTable),
    channels,
  };
};
