// Stars of a member (ADR-0090): every change is a new line of the statement, written with the balance in one transaction.
import { activeMember, assertAdult, type StarBalance, type StarKind } from '@mfp/servico-tarefas-e-calendario-shared';
import type { Work } from './work.ts';

type Totals = Pick<StarBalance, 'total' | 'reserved'>;

export const totalsOf = (work: Work, memberId: string): Totals => work.get('BALANCE', memberId) ?? { total: 0, reserved: 0 };

/** What the member can still use: without the stars held by requests that wait for an answer (RN-TAR-ESTRELA-006). */
export const availableOf = (work: Work, memberId: string): number => {
  const { total, reserved } = totalsOf(work, memberId);
  return total - reserved;
};

/** Holds stars for a request (positive) or lets them go (negative): not a line of the statement. */
export const reserve = (work: Work, memberId: string, amount: number): void => {
  const { total, reserved } = totalsOf(work, memberId);
  work.put({ kind: 'BALANCE', id: memberId, total, reserved: reserved + amount });
};

interface Movement {
  readonly memberId: string;
  readonly amount: number;
  readonly kind: StarKind;
  /** Title of the task or of the reward at that moment, or the reason of an adjustment. */
  readonly label: string;
}

/**
 * Adds a line. It has the id of its event, which is how the projector finds it. A line per mark is guaranteed by the
 * versions of the mark and of the balance, checked in the same transaction.
 */
export const move = (work: Work, { memberId, amount, kind, label }: Movement): void => {
  if (amount === 0) return;
  const { total, reserved } = totalsOf(work, memberId);
  work.put({ kind: 'BALANCE', id: memberId, total: total + amount, reserved });
  const entryId = work.emit('StarsChanged', { memberId, amount, kind }, memberId);
  work.put({ kind: 'STAR', id: `${memberId}~${entryId}`, memberId, at: work.now, movement: kind, amount, label, actorMemberId: work.actor.memberId });
};

export interface AdjustInput {
  readonly memberId: string;
  readonly amount: number;
  readonly reason: string;
}

/** RF-TAR-ESTRELA-006: a correction is another line (RN-TAR-ESTRELA-013). */
export const adjustStars = (work: Work, { memberId, amount, reason }: AdjustInput): { balance: number } => {
  assertAdult(work.actor);
  activeMember(work.directory, memberId);
  move(work, { memberId, amount, kind: 'adjusted', label: reason });
  return { balance: availableOf(work, memberId) };
};
