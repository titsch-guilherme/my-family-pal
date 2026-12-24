import { actingMember, addDays, addMonths, assertDate, assertToday, boardOf, loadWindow, type BoardDay } from '@mfp/servico-tarefas-e-calendario-shared';
import type { Actor } from '@mfp/service-kit';
import { DomainError, ForbiddenError } from '@mfp/service-kit/errors';
import type { Clock, ReadModelRepository } from '../ports/read-model.ts';
import { assertCaughtUp } from './read-your-writes.ts';

export interface QueryDeps {
  readonly read: ReadModelRepository;
  readonly clock: Clock;
}

export interface Caller {
  readonly actor: Actor;
}

export interface TaskBoardParams {
  readonly familyId: string;
  readonly from: string;
  readonly days: number;
  readonly today: string;
  readonly versions?: string;
}

export interface TaskBoard {
  readonly days: ReadonlyArray<BoardDay>;
  /** Reward requests without an answer; `null` for a dependent (RN-TAR-ESTRELA-012). */
  readonly openRewardRequests: number | null;
}

/** The board goes 12 months back and forth (RN-TAR-QUADRO-005). */
const REACH_MONTHS = 12;

/** Use cases of the query side (one per contract in `codigo/contratos/planner/queries`). */
export const createQueryHandlers = ({ read, clock }: QueryDeps) => ({
  /** RF-TAR-QUADRO-001, -002, -009. */
  getTaskBoard: async ({ actor }: Caller, { familyId, from, days, today, versions }: TaskBoardParams): Promise<TaskBoard> => {
    if (actor.type !== 'user' && actor.type !== 'assistant') throw new ForbiddenError('Operação permitida só a membros da família.', 'user-required');
    const stored = await read.getDirectory(familyId);
    const member = actingMember(stored?.directory, actor.userId);
    assertToday(today, clock.now());
    assertDate(from, '/from');
    const to = addDays(from, days - 1);
    if (from < addMonths(today, -REACH_MONTHS) || to > addMonths(today, REACH_MONTHS)) {
      throw new DomainError('period-out-of-range', 'O quadro vai até 12 meses para trás e para a frente.', 422, [{ pointer: '/from', detail: 'more than 12 months from today' }]);
    }
    await assertCaughtUp(read, familyId, versions);
    const window = await loadWindow(read, (stored as NonNullable<typeof stored>).directory, { from, to, today });
    // The rewards part is not there yet: no request can be waiting.
    return { days: boardOf(window, member), openRewardRequests: member.kind === 'dependent' ? null : 0 };
  },
});

export type QueryHandlers = ReturnType<typeof createQueryHandlers>;
