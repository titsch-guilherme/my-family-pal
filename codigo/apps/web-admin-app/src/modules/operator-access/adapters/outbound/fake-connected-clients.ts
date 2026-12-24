import type { ConnectedClient, ConnectedClients } from '../../domain/connected-client.ts';

/** Today at that time, as in the approved prototype. */
const today = (hours: number, minutes: number): Date => {
  const at = new Date();
  at.setHours(hours, minutes, 0, 0);
  return at;
};

/** In the tab, for the audit captures: `only-this` starts with no other client connected. */
const CLIENTS_KEY = 'mfp.fake.connected-clients';

/** The connections of the approved prototype: synthetic data. */
export function createFakeConnectedClients(): ConnectedClients {
  let clients: readonly ConnectedClient[] = [
    { id: 'con_web', name: 'Painel', kind: 'dashboard', connectedAt: today(10, 31), lastUsedAt: new Date(), current: true },
    { id: 'con_code', name: 'Claude Code', kind: 'mcp', connectedAt: today(8, 0), lastUsedAt: today(11, 14), current: false },
    { id: 'con_claude', name: 'Claude', kind: 'mcp', connectedAt: today(9, 12), lastUsedAt: today(9, 40), current: false },
  ];
  return {
    list: async () => (sessionStorage.getItem(CLIENTS_KEY) === 'only-this' ? clients.filter((c) => c.current) : clients),
    disconnect: async (id) => void (clients = clients.filter((c) => c.id !== id)),
    disconnectAll: async () => void (clients = []),
  };
}
