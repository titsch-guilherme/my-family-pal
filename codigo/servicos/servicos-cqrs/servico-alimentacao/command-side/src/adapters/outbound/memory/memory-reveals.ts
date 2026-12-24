import type { Reveals } from '../../../ports/reveals.ts';

export class MemoryReveals implements Reveals {
  readonly #open = new Map<string, Date>();

  open(familyId: string, memberId: string, operatorId: string, until: Date): void {
    this.#open.set(`${familyId}|${memberId}|${operatorId}`, until);
  }

  async until(familyId: string, memberId: string, operatorId: string): Promise<Date | undefined> {
    return this.#open.get(`${familyId}|${memberId}|${operatorId}`);
  }
}
