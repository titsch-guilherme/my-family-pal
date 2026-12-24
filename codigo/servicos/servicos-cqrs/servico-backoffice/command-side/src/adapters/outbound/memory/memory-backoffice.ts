import { randomUUID } from 'node:crypto';
import { ConflictError } from '@mfp/service-kit/errors';
import { InMemoryIdempotencyStore } from '@mfp/service-kit/local';
import { isTestOperator, type Operator, type OperatorRole } from '../../../domain/operator.ts';
import type { AuditRecord, AuditTrail, Clock, Confirmation, ControlStores, ExportStore, Invitation, OperatorActivity, NewTestOperator, OperatorDirectory, TestOperatorDirectory, TestOperatorEntry } from '../../../ports/backoffice.ts';

/** Operators in memory (local runs and tests). */
export class MemoryOperatorDirectory implements OperatorDirectory, TestOperatorDirectory {
  readonly signedOut: string[] = [];
  readonly #operators: Map<string, Operator>;
  readonly #testCreatedAt = new Map<string, Date>();
  readonly #clock: Clock;

  constructor(operators: ReadonlyArray<Operator>, clock: Clock) {
    this.#operators = new Map(operators.map((o) => [o.operatorId, o]));
    this.#clock = clock;
  }

  ofAccount(subject: string): Promise<Operator | undefined> {
    return this.find(subject);
  }

  find(operatorId: string): Promise<Operator | undefined> {
    return Promise.resolve(this.#operators.get(operatorId));
  }

  list(): Promise<ReadonlyArray<Operator>> {
    return Promise.resolve([...this.#operators.values()]);
  }

  async invite({ email, name, roles }: Invitation): Promise<Operator> {
    if ((await this.list()).some((o) => o.email === email)) throw new ConflictError('Este e-mail já é de um operador.', 'operator_already_exists');
    return this.#save({ operatorId: randomUUID(), email, name, roles, status: 'invited', totp: false, invitedAt: this.#clock.now() });
  }

  async setRoles(operator: Operator, roles: ReadonlyArray<OperatorRole>): Promise<void> {
    this.#save({ ...operator, roles });
  }

  async deactivate(operator: Operator): Promise<void> {
    this.#save({ ...operator, status: 'deactivated' });
    this.signedOut.push(operator.operatorId);
  }

  async resetFactors(operator: Operator): Promise<Operator> {
    return this.reactivate(operator, operator);
  }

  async reactivate(operator: Operator, { name, roles }: Invitation): Promise<Operator> {
    return this.#save({ ...operator, name, roles, status: 'invited', totp: false, invitedAt: this.#clock.now() });
  }

  async signOutEverywhere(operator: Operator): Promise<void> {
    this.signedOut.push(operator.operatorId);
  }

  /** Starts active: in memory nobody goes through the first sign-in. */
  async createTest({ email, name, roles }: NewTestOperator): Promise<TestOperatorEntry> {
    const createdAt = this.#clock.now();
    const { operatorId } = this.#save({ operatorId: randomUUID(), email, name, roles, status: 'active', totp: true, invitedAt: undefined });
    this.#testCreatedAt.set(operatorId, createdAt);
    return { operatorId, email, createdAt };
  }

  async listTest(): Promise<ReadonlyArray<TestOperatorEntry>> {
    return (await this.list())
      .filter((o) => isTestOperator(o.email))
      .map(({ operatorId, email, invitedAt }) => ({ operatorId, email, createdAt: this.#testCreatedAt.get(operatorId) ?? invitedAt ?? new Date(0) }));
  }

  async deleteTest(email: string): Promise<boolean> {
    const found = (await this.listTest()).find((entry) => entry.email === email);
    return found ? this.#operators.delete(found.operatorId) : false;
  }

  #save(operator: Operator): Operator {
    this.#operators.set(operator.operatorId, operator);
    return operator;
  }
}

export class MemoryAuditTrail implements AuditTrail {
  readonly records: AuditRecord[] = [];

  append(record: AuditRecord): Promise<void> {
    this.records.push(record);
    return Promise.resolve();
  }

  async *read({ from, to }: { readonly from: Date; readonly to: Date }): AsyncGenerator<AuditRecord> {
    const key = ({ at, id }: AuditRecord) => `${at.toISOString()}#${id}`;
    yield* this.records.filter(({ at }) => at >= from && at <= to).sort((a, b) => (key(a) < key(b) ? 1 : -1));
  }
}

export class MemoryExportStore implements ExportStore {
  readonly files: { readonly fileName: string; readonly content: string }[] = [];
  readonly #clock: Clock;

  constructor(clock: Clock) {
    this.#clock = clock;
  }

  put(fileName: string, content: string): Promise<{ url: string; expiresAt: Date }> {
    this.files.push({ fileName, content });
    return Promise.resolve({ url: `data:text/csv;charset=utf-8,${encodeURIComponent(content)}`, expiresAt: new Date(this.#clock.now().getTime() + 5 * 60_000) });
  }
}

export const createMemoryControlStores = (): ControlStores => {
  const activity = new Map<string, OperatorActivity>();
  const confirmations = new Map<string, Confirmation>();
  let queue: Promise<unknown> = Promise.resolve();
  return {
    activity: {
      get: (operatorId) => Promise.resolve(activity.get(operatorId)),
      put: async (operatorId, value) => void activity.set(operatorId, value),
    },
    confirmations: {
      save: async (confirmation) => void confirmations.set(confirmation.id, confirmation),
      async consume(id, operatorId, fingerprint, now) {
        const saved = confirmations.get(id);
        const valid = saved?.operatorId === operatorId && saved.fingerprint === fingerprint && saved.expiresAt > now;
        return valid && confirmations.delete(id);
      },
    },
    adminLock: {
      run(work) {
        const result = queue.then(work);
        queue = result.catch(() => undefined);
        return result;
      },
    },
    idempotency: new InMemoryIdempotencyStore(),
  };
};
