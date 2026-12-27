// Local-only adapters of the operator-access module (ADR-0067): the Vite dev server and the tests load this file;
// `vite build` resolves it to `local-adapters.release.ts`, so the fakes never reach a published bundle.
import { useFlag } from '@mfp/web-config/react';
import { createFakeActionRequests } from '../adapters/outbound/fake-action-requests.ts';
import { createFakeConnectedClients } from '../adapters/outbound/fake-connected-clients.ts';
import { createFakeOperatorDirectory } from '../adapters/outbound/fake-operator-directory.ts';
import { createFakeOperatorTeam } from '../adapters/outbound/fake-operator-team.ts';
import { createFakeOwnPasskeys } from '../adapters/outbound/fake-own-passkeys.ts';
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
const ADAPTERS: LocalAdapters = {
  directory: createFakeOperatorDirectory,
  team: createFakeOperatorTeam,
  actionRequests: createFakeActionRequests,
  connectedClients: createFakeConnectedClients,
  passkeys: createFakeOwnPasskeys,
};

export const useLocalAdapters = (): LocalAdapters | undefined => (useFlag('dev.fakeAdapters', false) ? ADAPTERS : undefined);
