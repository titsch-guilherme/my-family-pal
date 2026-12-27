import { Button, EmptyState, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import type { RegisteredClient } from '../../../domain/connected-client.ts';
import { ConfirmDialog } from './ConfirmDialog.tsx';
import { t } from './texts.ts';
import { useRegisteredClients, useRevokeClient } from './use-connected-clients.ts';

const KIND = { api: 'channelApi', mcp: 'channelMcp' } as const;

/** How many sign-ins are open, and whose: "2 (Rafa, Bia)". */
const sessionsText = ({ sessions }: RegisteredClient): string => {
  const names = [...new Set(sessions.map(({ operatorName }) => operatorName))];
  return names.length ? `${sessions.length} (${names.join(', ')})` : '0';
};

function RegisteredClientsTable(props: { readonly clients: readonly RegisteredClient[]; readonly onRevoke: (client: RegisteredClient) => void }) {
  return (
    <div className="mfp-data-table__wrap">
      <table className="mfp-data-table">
        <caption>{t.opsTeam.clientsCaption}</caption>
        <thead>
          <tr>
            <th scope="col">{t.opsTeam.client}</th>
            <th scope="col">{t.opsTeam.type}</th>
            <th scope="col">{t.opsTeam.redirect}</th>
            <th scope="col">{t.opsTeam.activeSessions}</th>
            <th scope="col">
              <span className="mfp-visually-hidden">{t.opsTeam.actions}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {props.clients.map((client) => (
            <tr key={`${client.kind}:${client.name}`}>
              <td>{client.name}</td>
              <td>{t.ops[KIND[client.kind]]}</td>
              <td>{client.redirect ?? '—'}</td>
              <td>{sessionsText(client)}</td>
              <td>
                <Button variant="text" size="sm" disabled={!client.sessions.length} aria-label={`${t.opsTeam.revoke}: ${client.name}`} onClick={() => props.onRevoke(client)}>
                  {t.opsTeam.revoke}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** RF-BKO-MCP-007, for who manages the operators: the clients that may ask for a sign-in and who is using each one. */
export function ClientsPanel() {
  const clients = useRegisteredClients();
  const revoke = useRevokeClient();
  const notify = useSnackbar();
  const [asked, setAsked] = useState<RegisteredClient | null>(null);

  const ask = (client: RegisteredClient) => {
    revoke.reset();
    setAsked(client);
  };
  const close = () => setAsked(null);
  const end = (client: RegisteredClient) =>
    revoke.mutate(client, {
      onSuccess: () => {
        close();
        notify({ text: t.opsAccount.disconnected(client.name) });
      },
    });

  return (
    <>
      {clients.data ? (
        <RegisteredClientsTable clients={clients.data} onRevoke={ask} />
      ) : clients.isError ? (
        <EmptyState
          role="alert"
          tone="danger"
          title={t.ops.loadError}
          actions={
            <Button busy={clients.isFetching} onClick={() => void clients.refetch()}>
              {t.ops.retry}
            </Button>
          }
        />
      ) : null}
      <p className="mfp-text-caption mfp-text-secondary">{t.opsTeam.clientsNote}</p>
      {asked ? (
        <ConfirmDialog
          title={t.opsAccount.disconnectTitle(asked.name)}
          body={t.opsAccount.disconnectBody}
          confirm={t.opsTeam.revoke}
          busy={revoke.isPending}
          // Some of the sign-ins may have ended.
          error={revoke.isError ? t.opsTeam.outcomeUnknown : null}
          onConfirm={() => end(asked)}
          onClose={close}
        />
      ) : null}
    </>
  );
}
