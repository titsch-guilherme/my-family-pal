// The operators' reveals of sensitive data (RN-BKO-VISAO-005), which the query side's projector keeps from the identity events
// (ADR-0061 item 4). The command side only reads them.

export interface Reveals {
  /** Until when this operator may see and change the data of this member; undefined when it was never revealed. */
  until(familyId: string, memberId: string, operatorId: string): Promise<Date | undefined>;
}
