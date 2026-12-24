// AdminListConnectedClients, AdminRevokeConnectedClient and AdminSignOutEverywhere (codigo/contratos/backoffice/admin).
import { command, HttpError, query, type HttpClient } from '@mfp/web-networking';
import { withSessions, type ConnectedClient, type ConnectedClients } from '../../domain/connected-client.ts';

interface ClientDto {
  readonly connectionId: string;
  readonly operatorName: string;
  readonly client: string;
  readonly kind: 'frontend' | 'api' | 'mcp';
  readonly connectedAt: string;
  readonly lastUsedAt: string | null;
  readonly current: boolean;
}
interface AdminListConnectedClientsDto {
  readonly items: readonly ClientDto[];
  readonly registeredClients: readonly { readonly client: string; readonly kind: 'api' | 'mcp'; readonly redirect: string | null }[];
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
  const everyPage = async (params: Readonly<Record<string, string>>, signal?: AbortSignal): Promise<Omit<AdminListConnectedClientsDto, 'nextCursor'>> => {
    const items: ClientDto[] = [];
    let cursor: string | null = null;
    for (;;) {
      const page: AdminListConnectedClientsDto = await query<AdminListConnectedClientsDto>(http, {
        service: 'backoffice',
        name: 'AdminListConnectedClients',
        params: { ...params, ...(cursor ? { cursor } : {}) },
        ...(signal ? { signal } : {}),
      });
      items.push(...page.items);
      cursor = page.nextCursor;
      if (!cursor) return { items, registeredClients: page.registeredClients };
    }
  };
  return {
    list: async (operatorId, options) => (await everyPage({ operatorId }, options?.signal)).items.map(clientOf),
    async registered(options) {
      const { items, registeredClients } = await everyPage({}, options?.signal);
      const open = items.flatMap(({ connectionId, operatorName, client, kind }) => (kind === 'frontend' ? [] : [{ name: client, kind, session: { id: connectionId, operatorName } }]));
      return withSessions(registeredClients.map(({ client, kind, redirect }) => ({ name: client, kind, redirect })), open);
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
