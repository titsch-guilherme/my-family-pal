import { randomUUID } from 'node:crypto';
import { isTestOperator, type AuditRecord, type Clock, type Operator, type OperatorRole } from '@mfp/admin-kit/core';
import { MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore } from '@mfp/admin-kit/local';
import { ConflictError } from '@mfp/service-kit/errors';
import { InMemoryIdempotencyStore } from '@mfp/service-kit/local';
import type { AuditTrail, ControlStores, ExportStore, Invitation, OperatorActivity, NewTestOperator, OperatorDirectory, OwnPasskeys, Passkey, TestOperatorDirectory, TestOperatorEntry } from '../../../ports/backoffice.ts';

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

export class MemoryAuditTrail extends MemoryAuditWriter implements AuditTrail {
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

/** The same passkeys for whoever asks: the token says nothing here. */
export class MemoryOwnPasskeys implements OwnPasskeys {
  passkeys: Passkey[];

  constructor(passkeys: ReadonlyArray<Passkey> = [{ id: 'pk-1', name: 'Chaves do iCloud', createdAt: new Date('2026-12-01T12:00:00.000Z') }]) {
    this.passkeys = [...passkeys];
  }

  list(): Promise<ReadonlyArray<Passkey>> {
    return Promise.resolve([...this.passkeys]);
  }

  remove(_accessToken: string, id: string): Promise<boolean> {
    const known = this.passkeys.some((p) => p.id === id);
    this.passkeys = this.passkeys.filter((p) => p.id !== id);
    return Promise.resolve(known);
  }
}

export const createMemoryControlStores = (): ControlStores => {
  const activity = new Map<string, OperatorActivity>();
  let queue: Promise<unknown> = Promise.resolve();
  return {
    activity: {
      get: (operatorId) => Promise.resolve(activity.get(operatorId)),
      async note(operatorId, value) {
        const before = activity.get(operatorId);
        activity.set(operatorId, { passkeys: 0, ...before, ...value });
        return before?.passkeys ?? 0;
      },
      async forgetPasskeys(operatorId) {
        const noted = activity.get(operatorId);
        if (noted) activity.set(operatorId, { ...noted, passkeys: 0 });
      },
    },
    calls: new MemoryCallCounter(),
    confirmations: new MemoryConfirmationStore(),
    connections: new MemoryConnectionStore(),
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
