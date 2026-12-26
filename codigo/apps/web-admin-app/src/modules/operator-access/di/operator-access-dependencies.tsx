// Module composition: the management API (or the local fakes with `dev.fakeAdapters`) and what the browser keeps.
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createBrowserActivityLog } from '../adapters/outbound/browser-activity-log.ts';
import { createHttpActionRequests } from '../adapters/outbound/http-action-requests.ts';
import { createHttpConnectedClients } from '../adapters/outbound/http-connected-clients.ts';
import { createHttpOperatorDirectory } from '../adapters/outbound/http-operator-directory.ts';
import { createHttpOperatorTeam } from '../adapters/outbound/http-operator-team.ts';
import { createHttpOwnPasskeys } from '../adapters/outbound/http-own-passkeys.ts';
import { createTabPendingActionStore } from '../adapters/outbound/tab-pending-action-store.ts';
import { createTabPendingApprovalStore } from '../adapters/outbound/tab-pending-approval-store.ts';
import { createApproveAction, type ApproveAction } from '../application/approve-action.ts';
import { createConfirmAction, type ConfirmAction } from '../application/confirm-action.ts';
import type { ActionRequests } from '../domain/action-request.ts';
import type { ActivityLog } from '../domain/activity-log.ts';
import type { ConnectedClients } from '../domain/connected-client.ts';
import type { OperatorDirectory } from '../domain/operator-directory.ts';
import type { OwnPasskeys, Passkey } from '../domain/passkey.ts';
import type { OperatorTeam, TeamAction } from '../domain/team.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

export interface OperatorAccessDependencies {
  readonly directory: OperatorDirectory;
  readonly activity: ActivityLog;
  readonly team: OperatorTeam;
  readonly teamActions: ConfirmAction<TeamAction>;
  readonly actionRequests: ActionRequests;
  readonly approvals: ApproveAction;
  readonly connectedClients: ConnectedClients;
  readonly passkeys: OwnPasskeys;
  readonly passkeyRemoval: ConfirmAction<Passkey>;
}

const Context = createContext<OperatorAccessDependencies | null>(null);

/** `directory` allows injecting a fake in tests. */
export function OperatorAccessProvider(props: { readonly directory?: OperatorDirectory; readonly children?: ReactNode }) {
  const http = useHttpClient('api');
  const local = useLocalAdapters();
  const { directory } = props;
  const value = useMemo(() => {
    const team = local ? local.team() : createHttpOperatorTeam(http);
    const passkeys = local ? local.passkeys() : createHttpOwnPasskeys(http);
    const now = () => Date.now();
    const actionRequests = local ? local.actionRequests() : createHttpActionRequests(http);
    return {
      directory: directory ?? (local ? local.directory() : createHttpOperatorDirectory(http)),
      activity: createBrowserActivityLog(),
      team,
      teamActions: createConfirmAction({ actions: team, pending: createTabPendingActionStore<TeamAction>('team-action'), now }),
      actionRequests,
      approvals: createApproveAction({ requests: actionRequests, pending: createTabPendingApprovalStore() }),
      connectedClients: local ? local.connectedClients() : createHttpConnectedClients(http),
      passkeys,
      passkeyRemoval: createConfirmAction({ actions: passkeys, pending: createTabPendingActionStore<Passkey>('passkey-removal'), now }),
    };
  }, [directory, local, http]);
  return <Context.Provider value={value}>{props.children}</Context.Provider>;
}

export function useOperatorAccessDependencies(): OperatorAccessDependencies {
  const value = useContext(Context);
  if (!value) throw new Error('OperatorAccessProvider missing');
  return value;
}
