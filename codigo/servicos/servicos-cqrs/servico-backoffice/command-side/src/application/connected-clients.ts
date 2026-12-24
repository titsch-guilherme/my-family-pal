import type { Clock, Connection, ConnectionStore, Effect, Operator, Session, TwoStepCommand } from '@mfp/admin-kit/core';
import { ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import type { OperatorReader, RegisteredClient } from '../ports/backoffice.ts';
import { teamOf } from './team.ts';

export interface ConnectedClientDeps {
  readonly operators: OperatorReader;
  readonly connections: ConnectionStore;
  /** MCP clients registered in the pool, by app client. */
  readonly clients: Readonly<Record<string, RegisteredClient>>;
  readonly clock: Clock;
}

const PAGE_SIZE = 100;
const KINDS = { web: 'frontend', api: 'api', mcp: 'mcp' } as const;
const OTHER_NAMES = { web: 'Painel', api: 'API', mcp: 'Cliente MCP' } as const;

const nameOf = ({ clients }: ConnectedClientDeps, { clientId, channel }: Connection): string => clients[clientId]?.name ?? OTHER_NAMES[channel];

/** Whose connections the operator reaches: their own, or those of the team for a platform administrator (RN-BKO-MCP-007). */
const reachable = async ({ operators }: ConnectedClientDeps, session: Session, operatorId?: string): Promise<ReadonlyArray<Operator>> => {
  const own = session.operator;
  if (operatorId === own.operatorId) return [own];
  if (!own.roles.includes('platform-admin')) {
    if (operatorId) throw new ForbiddenError('Seu papel só vê os próprios clientes.', 'role_not_allowed');
    return [own];
  }
  const team = await teamOf(operators, session).list();
  return operatorId ? team.filter((o) => o.operatorId === operatorId) : team;
};

interface Owned {
  readonly connection: Connection;
  readonly operator: Operator;
}

const connectionsOf = async ({ connections, clock }: ConnectedClientDeps, operators: ReadonlyArray<Operator>): Promise<ReadonlyArray<Owned>> => {
  const now = clock.now();
  const found = await Promise.all(operators.map(async (operator) => (await connections.list(operator.operatorId, now)).map((connection) => ({ connection, operator }))));
  return found.flat();
};

export interface ListConnectedClients {
  readonly operatorId?: string;
  readonly cursor?: string;
}

const positionOf = ({ connection }: Owned): string => `${connection.operatorId}/${connection.id}`;

/** The device stays out: neither Cognito nor an MCP client tells it (DIV-1462). */
export const listConnectedClients =
  (deps: ConnectedClientDeps) =>
  async ({ operatorId, cursor }: ListConnectedClients, session: Session) => {
    const after = cursor ? Buffer.from(cursor, 'base64url').toString('utf8') : '';
    const matching = (await connectionsOf(deps, await reachable(deps, session, operatorId)))
      .filter((owned) => positionOf(owned) > after)
      .sort((a, b) => (positionOf(a) < positionOf(b) ? -1 : 1));
    const page = matching.slice(0, PAGE_SIZE);
    const last = page.at(-1);
    return {
      items: page.map(({ connection, operator }) => ({
        connectionId: connection.id,
        operatorId: operator.operatorId,
        operatorName: operator.name,
        client: nameOf(deps, connection),
        kind: KINDS[connection.channel],
        device: null,
        connectedAt: connection.connectedAt.toISOString(),
        lastUsedAt: connection.lastUsedAt.toISOString(),
        current: connection.id === session.connectionId,
      })),
      registeredClients: Object.values(deps.clients).map(({ name, redirect }) => ({ client: name, kind: 'mcp' as const, redirect })),
      nextCursor: last && matching.length > PAGE_SIZE ? Buffer.from(positionOf(last), 'utf8').toString('base64url') : null,
    };
  };

export interface RevokeConnectedClient {
  readonly connectionId: string;
}

const gone = (): NotFoundError => new NotFoundError('Esta conexão não existe mais.', 'connection_not_found');

export const revokeConnectedClient = (deps: ConnectedClientDeps): TwoStepCommand<RevokeConnectedClient, Record<string, never>> => {
  const owned = async (connectionId: string, session: Session): Promise<Owned> => {
    const found = (await connectionsOf(deps, await reachable(deps, session))).find(({ connection }) => connection.id === connectionId);
    if (!found) throw gone();
    return found;
  };
  return {
    async preview({ connectionId }, session) {
      const { connection, operator } = await owned(connectionId, session);
      const client = nameOf(deps, connection);
      const target: Effect['target'] = { type: 'client', id: connectionId, label: client };
      return { effect: `${client} perde agora o acesso com o login de ${operator.name}. Para voltar, é preciso entrar de novo.`, target };
    },
    async execute({ connectionId }, session) {
      const { operator } = await owned(connectionId, session);
      if (!(await deps.connections.revoke(operator.operatorId, connectionId))) throw gone();
      return { result: {} };
    },
  };
};

/** Cognito ends the renewal of the sessions, and this ends the tokens already issued. Returns how many connections it cut. */
export const revokeAll = async ({ connections, clock }: Pick<ConnectedClientDeps, 'connections' | 'clock'>, operatorId: string): Promise<number> => {
  const open = await connections.list(operatorId, clock.now());
  const revoked = await Promise.all(open.map(({ id }) => connections.revoke(operatorId, id)));
  return revoked.filter(Boolean).length;
};
