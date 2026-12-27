// Release twin of `local-adapters.local.ts` (ADR-0067). Same exports, no simulated code.
import type { ActionRequests } from '../domain/action-request.ts';
import type { ConnectedClients } from '../domain/connected-client.ts';
import type { OperatorDirectory } from '../domain/operator-directory.ts';
import type { OwnPasskeys } from '../domain/passkey.ts';
import type { OperatorTeam } from '../domain/team.ts';

export interface LocalAdapters {
  directory(): OperatorDirectory;
  team(): OperatorTeam;
  actionRequests(): ActionRequests;
  connectedClients(): ConnectedClients;
  passkeys(): OwnPasskeys;
}

export const useLocalAdapters = (): LocalAdapters | undefined => undefined;
