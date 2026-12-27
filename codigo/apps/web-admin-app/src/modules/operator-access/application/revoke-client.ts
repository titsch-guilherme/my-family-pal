import type { ConnectedClients, RegisteredClient } from '../domain/connected-client.ts';

/** Ends every sign-in open in that client. One that fails does not keep the others open. */
export async function revokeClient(clients: ConnectedClients, { sessions }: RegisteredClient): Promise<void> {
  const ended = await Promise.allSettled(sessions.map(({ id }) => clients.disconnect(id)));
  const failure = ended.find((result) => result.status === 'rejected');
  if (failure) throw failure.reason;
}
