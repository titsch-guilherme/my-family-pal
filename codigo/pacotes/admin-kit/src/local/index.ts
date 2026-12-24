// Local composition of the management operations (ADR-0067): only `server.ts`, `main/local.ts` and the tests of a service may
// import it. The build of the services fails if it reaches a Lambda bundle.
import type { ClaimsSource } from '../http/session-hook.ts';
import type { Operator } from '../operator.ts';
import type { AuditRecord, AuditWriter, Confirmation, ConfirmationStore, OperatorAccounts } from '../ports.ts';

/** Header (JSON) with the claims of the access token in local runs and tests. */
export const DEV_CLAIMS_HEADER = 'x-dev-operator-claims';
export const LOCAL_WEB_CLIENT = 'local-web-admin-app';
/** Client of the local `mcp-backoffice`. */
export const LOCAL_MCP_CLIENT = 'local-mcp';

export const headerClaims: ClaimsSource = (request) => {
  const raw = request.headers[DEV_CLAIMS_HEADER];
  if (typeof raw !== 'string') return undefined;
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return undefined;
  }
};

/** Value of the header for an operator who signed in at `signedInAt`, by default in the dashboard and with a passkey. */
export const devClaims = (operatorId: string, signedInAt: Date, clientId = LOCAL_WEB_CLIENT, amr = '[swk]'): string =>
  JSON.stringify({ sub: operatorId, client_id: clientId, token_use: 'access', auth_time: String(Math.floor(signedInAt.getTime() / 1000)), amr });

const operator = (operatorId: string, name: string, roles: Operator['roles']): Operator => ({
  operatorId,
  name,
  email: `${operatorId}@my-family-pal.com`,
  roles,
  status: 'active',
  totp: true,
  invitedAt: undefined,
});

/** The people of the approved prototypes of the backoffice. */
export const LOCAL_OPERATORS: ReadonlyArray<Operator> = [
  operator('rafa', 'Rafa', ['platform-admin']),
  operator('bia', 'Bia', ['support']),
  operator('caio', 'Caio', ['catalog-curator']),
];

export const localOperatorAccounts: OperatorAccounts = {
  ofAccount: (subject) => Promise.resolve(LOCAL_OPERATORS.find((o) => o.operatorId === subject)),
};

export class MemoryAuditWriter implements AuditWriter {
  readonly records: AuditRecord[] = [];

  append(record: AuditRecord): Promise<void> {
    this.records.push(record);
    return Promise.resolve();
  }
}

export class MemoryConfirmationStore implements ConfirmationStore {
  readonly #confirmations = new Map<string, Confirmation>();

  async save(confirmation: Confirmation): Promise<void> {
    this.#confirmations.set(confirmation.id, confirmation);
  }

  async consume(id: string, operatorId: string, fingerprint: string, now: Date): Promise<boolean> {
    const saved = this.#confirmations.get(id);
    const valid = saved?.operatorId === operatorId && saved.fingerprint === fingerprint && saved.expiresAt > now;
    return valid && this.#confirmations.delete(id);
  }
}
