import { Badge, Banner, Button, Dialog, EmptyState, useSnackbar } from '@mfp/ui';
import { useState } from 'react';
import { momentText, useConnectedClients, useDisconnectAll, useDisconnectClient, type ConnectedClient } from '../modules/operator-access/index.ts';
import { useOperator, useSignOut } from './OperatorGate.tsx';
import { t } from './texts.ts';

export const ACCOUNT_PATH = '/account';

const nameOf = ({ kind, name }: ConnectedClient): string => (kind === 'dashboard' ? t.opsAccount.dashboard : name);
const kindOf = ({ kind }: ConnectedClient): string => ({ dashboard: t.opsAccount.browser, api: t.ops.channelApi, mcp: t.ops.channelMcp })[kind];

function ClientsTable(props: { readonly clients: readonly ConnectedClient[]; readonly onDisconnect: (client: ConnectedClient) => void }) {
  const now = new Date();
  return (
    <div className="mfp-data-table__wrap">
      <table className="mfp-data-table">
        <caption>{t.opsAccount.clientsCaption}</caption>
        <thead>
          <tr>
            <th scope="col">{t.opsAccount.client}</th>
            <th scope="col">{t.opsAccount.type}</th>
            <th scope="col">{t.opsAccount.connectedAt}</th>
            <th scope="col">{t.opsAccount.lastUse}</th>
            <th scope="col">
              <span className="mfp-visually-hidden">{t.opsTeam.actions}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {props.clients.map((client) => (
            <tr key={client.id}>
              <td>
                {nameOf(client)} {client.current ? <Badge tone="success">{t.opsAccount.thisSession}</Badge> : null}
              </td>
              <td>{kindOf(client)}</td>
              <td>{momentText(client.connectedAt, now)}</td>
              <td>{momentText(client.lastUsedAt, now, t.opsAccount.now)}</td>
              <td>
                {client.current ? null : (
                  <div className="admin-account__actions">
                    <Button variant="text" size="sm" aria-label={`${t.opsAccount.disconnect}: ${nameOf(client)}`} onClick={() => props.onDisconnect(client)}>
                      {t.opsAccount.disconnect}
                    </Button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface ConfirmProps {
  readonly title: string;
  readonly body: string;
  readonly confirm: string;
  readonly busy: boolean;
  readonly failed: boolean;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

const ConfirmDialog = ({ title, body, confirm, busy, failed, onConfirm, onClose }: ConfirmProps) => (
  <Dialog
    open
    alert
    dismissible={!busy}
    title={title}
    body={body}
    onClose={onClose}
    actions={
      <>
        <Button variant="text" disabled={busy} onClick={onClose}>
          {t.ops.cancel}
        </Button>
        <Button variant="danger" busy={busy} onClick={onConfirm}>
          {confirm}
        </Button>
      </>
    }
  >
    {failed ? (
      <Banner tone="danger" role="alert">
        {t.ops.actionFailed}
      </Banner>
    ) : null}
  </Dialog>
);

/** RF-BKO-MCP-007: where the sign-in of the operator is open, and how to end one connection or all of them. */
export function AccountPage() {
  const { id, email } = useOperator();
  const clients = useConnectedClients(id);
  const disconnect = useDisconnectClient();
  const disconnectAll = useDisconnectAll();
  const signOut = useSignOut();
  const notify = useSnackbar();
  const [asked, setAsked] = useState<ConnectedClient | 'all' | null>(null);

  const ask = (what: ConnectedClient | 'all') => {
    disconnect.reset();
    disconnectAll.reset();
    setAsked(what);
  };
  const close = () => setAsked(null);
  const end = (client: ConnectedClient) =>
    disconnect.mutate(client.id, {
      onSuccess: () => {
        close();
        notify({ text: t.opsAccount.disconnected(nameOf(client)) });
      },
    });

  return (
    <>
      <header className="admin-head">
        <div>
          <p className="mfp-top-bar__overline">{email}</p>
          <h1 className="mfp-text-h1">{t.opsAccount.title}</h1>
        </div>
        <Button variant="outline" onClick={() => ask('all')}>
          {t.ops.signOutEverywhere}
        </Button>
      </header>
      <section className="admin-account" aria-labelledby="account-clients">
        <h2 className="mfp-text-h2" id="account-clients">
          {t.opsAccount.clients}
        </h2>
        {clients.data ? (
          <ClientsTable clients={clients.data} onDisconnect={ask} />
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
        {clients.data?.every((client) => client.current) ? <p className="mfp-text-secondary">{t.opsAccount.onlyThis}</p> : null}
        <p className="mfp-text-caption mfp-text-secondary">{t.opsAccount.note}</p>
      </section>
      {asked === 'all' ? (
        <ConfirmDialog
          title={t.opsAccount.signOutTitle}
          body={t.opsAccount.signOutBody}
          confirm={t.opsAccount.signOutConfirm}
          busy={disconnectAll.isPending || disconnectAll.isSuccess}
          failed={disconnectAll.isError}
          onConfirm={() => disconnectAll.mutate(undefined, { onSuccess: () => void signOut() })}
          onClose={close}
        />
      ) : asked ? (
        <ConfirmDialog
          title={t.opsAccount.disconnectTitle(nameOf(asked))}
          body={t.opsAccount.disconnectBody}
          confirm={t.opsAccount.disconnect}
          busy={disconnect.isPending}
          failed={disconnect.isError}
          onConfirm={() => end(asked)}
          onClose={close}
        />
      ) : null}
    </>
  );
}
