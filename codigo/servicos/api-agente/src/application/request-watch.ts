import type { SignalCounts } from '../domain/alerts.ts';
import { requestCutOf, type RequestCut, type TurnLimit } from '../domain/limits.ts';
import type { TurnLog } from '../ports/turn-log.ts';

export interface RequestWatch {
  readonly log: TurnLog;
  /** Which limit stopped the request. */
  cut(): RequestCut | undefined;
  /** `undefined`: nothing the team should look at. */
  signals(): SignalCounts | undefined;
}

/** Learns from the events of a request what the team reads in the backoffice, and passes them on. */
export const watchRequest = (log: TurnLog): RequestWatch => {
  let cut: RequestCut | undefined;
  let [serviceRefusals, executorBlocks, limitedRequests] = [0, 0, 0];
  return {
    log: {
      record: (event, fields) => {
        if (event === 'turn.limited') {
          cut = requestCutOf(fields.limit as TurnLimit);
          limitedRequests = 1;
        } else if (event === 'tool.blocked') executorBlocks += 1;
        else if (event === 'tool.finished' && (fields.outcome === 'denied' || fields.outcome === 'not_found')) serviceRefusals += 1;
        log.record(event, fields);
      },
      error: (error) => log.error(error),
    },
    cut: () => cut,
    signals: () => (serviceRefusals + executorBlocks + limitedRequests > 0 ? { serviceRefusals, executorBlocks, limitedRequests } : undefined),
  };
};
