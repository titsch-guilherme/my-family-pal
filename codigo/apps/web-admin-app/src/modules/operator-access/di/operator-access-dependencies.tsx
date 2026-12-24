// Module composition: the management API (or the local fakes with `dev.fakeAdapters`) and what the browser keeps.
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createBrowserActivityLog } from '../adapters/outbound/browser-activity-log.ts';
import { createHttpActionRequests } from '../adapters/outbound/http-action-requests.ts';
import { createHttpOperatorDirectory } from '../adapters/outbound/http-operator-directory.ts';
import { createHttpOperatorTeam } from '../adapters/outbound/http-operator-team.ts';
import { createTabPendingActionStore } from '../adapters/outbound/tab-pending-action-store.ts';
import { createTabPendingApprovalStore } from '../adapters/outbound/tab-pending-approval-store.ts';
import { createApproveAction, type ApproveAction } from '../application/approve-action.ts';
import { createConfirmTeamAction, type ConfirmTeamAction } from '../application/confirm-team-action.ts';
import type { ActionRequests } from '../domain/action-request.ts';
import type { ActivityLog } from '../domain/activity-log.ts';
import type { OperatorDirectory } from '../domain/operator-directory.ts';
import type { OperatorTeam } from '../domain/team.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

export interface OperatorAccessDependencies {
  readonly directory: OperatorDirectory;
  readonly activity: ActivityLog;
  readonly team: OperatorTeam;
  readonly teamActions: ConfirmTeamAction;
  readonly actionRequests: ActionRequests;
  readonly approvals: ApproveAction;
}

const Context = createContext<OperatorAccessDependencies | null>(null);

/** `directory` allows injecting a fake in tests. */
export function OperatorAccessProvider(props: { readonly directory?: OperatorDirectory; readonly children?: ReactNode }) {
  const http = useHttpClient('api');
  const local = useLocalAdapters();
  const { directory } = props;
  const value = useMemo(() => {
    const team = local ? local.team() : createHttpOperatorTeam(http);
    const actionRequests = local ? local.actionRequests() : createHttpActionRequests(http);
    return {
      directory: directory ?? (local ? local.directory() : createHttpOperatorDirectory(http)),
      activity: createBrowserActivityLog(),
      team,
      teamActions: createConfirmTeamAction({ team, pending: createTabPendingActionStore(), now: () => Date.now() }),
      actionRequests,
      approvals: createApproveAction({ requests: actionRequests, pending: createTabPendingApprovalStore() }),
    };
  }, [directory, local, http]);
  return <Context.Provider value={value}>{props.children}</Context.Provider>;
}

export function useOperatorAccessDependencies(): OperatorAccessDependencies {
  const value = useContext(Context);
  if (!value) throw new Error('OperatorAccessProvider missing');
  return value;
}
