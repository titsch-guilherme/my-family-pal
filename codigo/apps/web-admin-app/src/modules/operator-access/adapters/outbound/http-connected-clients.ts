// AdminListConnectedClients, AdminRevokeConnectedClient and AdminSignOutEverywhere (codigo/contratos/backoffice/admin).
import { command, HttpError, query, type HttpClient } from '@mfp/web-networking';
import type { ConnectedClient, ConnectedClients } from '../../domain/connected-client.ts';

interface ClientDto {
  readonly connectionId: string;
  readonly client: string;
  readonly kind: 'frontend' | 'api' | 'mcp';
  readonly connectedAt: string;
  readonly lastUsedAt: string | null;
  readonly current: boolean;
}
interface AdminListConnectedClientsDto {
  readonly items: readonly ClientDto[];
  readonly nextCursor: string | null;
}

const clientOf = ({ connectionId, client, kind, connectedAt, lastUsedAt, current }: ClientDto): ConnectedClient => ({
  id: connectionId,
  name: client,
  kind: kind === 'frontend' ? 'dashboard' : kind,
  connectedAt: new Date(connectedAt),
  lastUsedAt: lastUsedAt ? new Date(lastUsedAt) : null,
  current,
});

const isGone = (error: unknown): boolean => error instanceof HttpError && error.problem?.code === 'connection_not_found';

export function createHttpConnectedClients(http: HttpClient): ConnectedClients {
  /** The dialog has already said what happens, so the two steps go together. */
  const confirmed = async (name: string, body: object): Promise<void> => {
    const { result } = await command<{ readonly confirmationId: string }>(http, { service: 'backoffice', name, body: { ...body, dryRun: true } });
    if (!result) throw new Error('preview without result');
    const { confirmationId } = result;
    await command(http, { service: 'backoffice', name, body: { ...body, confirmationId }, idempotencyKey: confirmationId });
  };
  return {
    async list(operatorId, options) {
      const clients: ConnectedClient[] = [];
      let cursor: string | null = null;
      do {
        const page: AdminListConnectedClientsDto = await query<AdminListConnectedClientsDto>(http, {
          service: 'backoffice',
          name: 'AdminListConnectedClients',
          params: { operatorId, ...(cursor ? { cursor } : {}) },
          ...(options?.signal ? { signal: options.signal } : {}),
        });
        clients.push(...page.items.map(clientOf));
        cursor = page.nextCursor;
      } while (cursor);
      return clients;
    },
    async disconnect(id) {
      try {
        await confirmed('AdminRevokeConnectedClient', { connectionId: id });
      } catch (error) {
        if (!isGone(error)) throw error;
      }
    },
    disconnectAll: () => confirmed('AdminSignOutEverywhere', {}),
  };
}
