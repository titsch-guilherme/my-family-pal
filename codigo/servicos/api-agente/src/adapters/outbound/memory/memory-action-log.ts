import type { ActionRecord } from '../../../domain/action-record.ts';
import type { ActionLog, ActionScope } from '../../../ports/action-log.ts';

/** Local runs and tests only (ADR-0067). */
export class MemoryActionLog implements ActionLog {
  readonly #records = new Map<string, ActionRecord>();

  /** Everything on record, oldest first. */
  get all(): readonly ActionRecord[] {
    return [...this.#records.values()];
  }

  write(record: ActionRecord): Promise<void> {
    this.#records.set(record.actionId, record);
    return Promise.resolve();
  }

  writeOnce(record: ActionRecord): Promise<void> {
    return this.#records.has(record.actionId) ? Promise.resolve() : this.write(record);
  }

  find(userId: string, actionId: string): Promise<ActionRecord | undefined> {
    const record = this.#records.get(actionId);
    return Promise.resolve(record?.userId === userId && record.kind === 'change' ? record : undefined);
  }

  list(scope: ActionScope, { after, before, limit }: { after: string; before?: string; limit: number }): Promise<readonly ActionRecord[]> {
    const isIn = (record: ActionRecord): boolean =>
      'userId' in scope ? record.userId === scope.userId : record.familyId === scope.familyId && record.targetMemberId === scope.memberId;
    return Promise.resolve(
      this.all
        .filter((record) => isIn(record) && record.kind === 'change' && record.outcome && record.summary && record.occurredAt > after)
        .filter(({ actionId }) => before === undefined || actionId < before)
        .sort((a, b) => (a.actionId < b.actionId ? 1 : -1))
        .slice(0, limit),
    );
  }
}
