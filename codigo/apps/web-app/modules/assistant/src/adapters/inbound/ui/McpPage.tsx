// Conectar outra IA (approved prototype assistente-ia/ConexaoMcp): the notice about the data that leaves the app, the address
// of the MCP server, the apps connected to it and the ones that ask for permission (RF-IA-MCP-002, -003, -007, -010). Only the team grants the access, never this screen.

import { ActionDock, Banner, Button, Dialog, EmptyState, Field, Screen, TopBar, useSnackbar } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { useEffect, useRef, useState } from 'react';
import type { McpAccess, McpClient, McpRequest } from '../../../domain/assistant-gateway.ts';
import { Glyph, LINK } from './Glyph.tsx';
import { BackTo, NotLoaded } from './inner-screen.tsx';
import { deadlineInline, fullDate, momentInline } from './labels.ts';
import { t } from './texts.ts';
import { useChangeMcp, useMcpAccess, type McpChange } from './use-talk.ts';
import './assistant.css';

type Granted = Extract<McpAccess, { readonly access: 'granted' }>;
const SUPPORT = 'support@my-family-pal.com';

export function McpPage() {
  const { data, isLoadingError, refetch } = useMcpAccess();
  const { mutate, isPending } = useChangeMcp();
  const snackbar = useSnackbar();
  useMinutes();
  /** What the open dialog is about to do. */
  const [asking, setAsking] = useState<McpClient | 'withdraw'>();

  const change = (what: McpChange, done?: string) =>
    mutate(what, {
      onSuccess: () => done && snackbar({ text: done }),
      onError: () => snackbar({ text: navigator.onLine ? t.assistant.error.failed : t.assistant.offline }),
      onSettled: () => setAsking(undefined),
    });
  const confirm = () => {
    if (asking === 'withdraw') change('withdraw', t.assistant.mcp.withdrawn);
    else if (asking) change({ disconnect: asking.connectionId }, t.assistant.mcp.disconnected(asking.name));
  };

  const granted = data?.access === 'granted' ? data : undefined;
  const accepted = granted && (granted.notice.acceptedVersion ?? 0) >= granted.notice.currentVersion;
  const withdrawing = asking === 'withdraw';
  return (
    <Screen
      centered
      gap={4}
      topBar={<TopBar large title={t.assistant.mcp.title} navigation={<BackTo to={routes.assistant.conversations()} />} />}
      dock={
        granted && !accepted ? (
          <ActionDock>
            <Button size="lg" busy={isPending} onClick={() => !isPending && change({ accept: granted.notice.currentVersion })}>
              {t.assistant.mcp.accept}
            </Button>
          </ActionDock>
        ) : undefined
      }
      overlays={
        <Dialog
          open={asking !== undefined}
          title={asking && !withdrawing ? t.assistant.mcp.disconnectTitle(asking.name) : t.assistant.mcp.withdrawTitle}
          body={withdrawing ? t.assistant.mcp.withdrawBody : t.assistant.mcp.disconnectBody}
          onClose={() => setAsking(undefined)}
          actions={
            <>
              <Button variant="text" onClick={() => setAsking(undefined)}>
                {t.assistant.confirm.cancel}
              </Button>
              <Button variant="danger" busy={isPending} onClick={() => !isPending && confirm()}>
                {withdrawing ? t.assistant.mcp.withdrawConfirm : t.assistant.mcp.disconnect}
              </Button>
            </>
          }
        />
      }
    >
      {data === undefined ? (
        <NotLoaded failed={isLoadingError} onRetry={() => void refetch()} />
      ) : !granted ? (
        <NoAccess />
      ) : !accepted ? (
        <Notice isNew={granted.notice.acceptedVersion !== undefined} />
      ) : (
        <>
          {granted.requests?.map((request) => (
            <Request
              key={request.connectionId}
              request={request}
              busy={isPending}
              onAllow={() => change({ allow: request.connectionId }, t.assistant.mcp.allowed(request.name))}
              onRefuse={() => change({ refuse: request.connectionId }, t.assistant.mcp.refused)}
            />
          ))}
          <Connection access={granted} onAsk={setAsking} />
        </>
      )}
    </Screen>
  );
}

/** Renders again every minute: with the screen open, the day of a deadline turns and the time of a request runs out. */
function useMinutes(): void {
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick((minutes) => minutes + 1), 60_000);
    return () => clearInterval(timer);
  }, []);
}

function NoAccess() {
  return (
    <EmptyState
      className="ast-greeting"
      tone="assistente"
      illustration={<Glyph d={LINK} />}
      title={t.assistant.mcp.noAccessTitle}
      body={t.assistant.mcp.noAccessBody(SUPPORT)}
      actions={
        <a className="mfp-button mfp-button--primary" href={`mailto:${SUPPORT}`}>
          {t.assistant.mcp.contact}
        </a>
      }
    />
  );
}

/** `isNew`: the person accepted an earlier text, and the apps stopped until this one is accepted. */
function Notice({ isNew }: { readonly isNew: boolean }) {
  const { noticeTitle, noticeIntro, noticeData, noticeContract, noticeActions, noticeRevoke, updatedTitle, updatedBody } = t.assistant.mcp;
  return (
    <>
      {isNew ? (
        <Banner tone="warning" title={updatedTitle}>
          {updatedBody}
        </Banner>
      ) : null}
      <section className="mfp-card ast-section" aria-labelledby="mcp-notice">
        <h2 className="mfp-card__title" id="mcp-notice">
          {noticeTitle}
        </h2>
        <p className="mfp-card__body">{noticeIntro}</p>
        <ul className="ast-steps">
          {[noticeData, noticeContract, noticeActions, noticeRevoke].map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** An app that is new to the person. It works for a while without the answer, and stops after that (RN-IA-MCP-013). */
function Request({ request, busy, onAllow, onRefuse }: { readonly request: McpRequest; readonly busy: boolean; readonly onAllow: () => void; readonly onRefuse: () => void }) {
  const { requestTitle, requestMeta, requestLocal, requestBody, requestGrace, requestPaused, allow, refuse } = t.assistant.mcp;
  const { connectionId, name, site, requestedAt, worksUntil } = request;
  const title = `mcp-request-${connectionId}`;
  const works = worksUntil !== undefined && new Date(worksUntil) > new Date();
  return (
    <section className="mfp-card ast-section" aria-labelledby={title}>
      <h2 className="mfp-card__title" id={title}>
        {requestTitle(name)}
      </h2>
      <p className="ast-note">{requestMeta(site ?? requestLocal, momentInline(requestedAt))}</p>
      <p className="mfp-card__body">{requestBody}</p>
      <p className="mfp-card__body">
        <strong>{works ? requestGrace(deadlineInline(worksUntil)) : requestPaused}</strong>
      </p>
      <div className="ast-card-actions">
        <Button busy={busy} aria-label={`${allow} ${name}`} onClick={() => !busy && onAllow()}>
          {allow}
        </Button>
        <Button variant="text" aria-label={`${refuse} ${name}`} onClick={() => !busy && onRefuse()}>
          {refuse}
        </Button>
      </div>
    </section>
  );
}

function Connection({ access: { serverUrl, notice, clients }, onAsk }: { readonly access: Granted; readonly onAsk: (what: McpClient | 'withdraw') => void }) {
  const apps = <Clients clients={clients} onDisconnect={onAsk} />;
  const how = <HowTo serverUrl={serverUrl} />;
  return (
    <>
      {clients.length > 0 ? apps : how}
      {clients.length > 0 ? how : apps}
      <div className="ast-foot">
        {notice.acceptedAt ? <p className="ast-note">{t.assistant.mcp.acceptedOn(fullDate(notice.acceptedAt))}</p> : null}
        <Button variant="text" className="ast-delete-all" onClick={() => onAsk('withdraw')}>
          {t.assistant.mcp.withdraw}
        </Button>
      </div>
    </>
  );
}

function HowTo({ serverUrl }: { readonly serverUrl: string }) {
  const snackbar = useSnackbar();
  const input = useRef<HTMLInputElement>(null);
  const [failed, setFailed] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(serverUrl);
      setFailed(false);
      snackbar({ text: t.assistant.mcp.copied });
    } catch {
      setFailed(true);
      input.current?.select();
    }
  };
  const { howTitle, address, copy: copyLabel, step1, step2, step3, step4 } = t.assistant.mcp;
  return (
    <section className="mfp-card ast-section" aria-labelledby="mcp-how">
      <h2 className="mfp-card__title" id="mcp-how">
        {howTitle}
      </h2>
      <div className="ast-address">
        <Field ref={input} label={address} value={serverUrl} readOnly onFocus={(event) => event.currentTarget.select()} error={failed ? t.share.copyFailed : undefined} />
        <Button variant="secondary" onClick={() => void copy()}>
          {copyLabel}
        </Button>
      </div>
      <ol className="ast-steps">
        {[step1, step2, step3, step4].map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </section>
  );
}

/** Without its last use, which is missing until the first call, the line is only the date: the first half of the text (DEC-2465). */
function lineOf({ connectedAt, lastUsedAt }: McpClient): string {
  const line = t.assistant.mcp.clientMeta(fullDate(connectedAt), lastUsedAt ? momentInline(lastUsedAt) : '');
  return lastUsedAt ? line : (line.split(' · ')[0] ?? line);
}

function Clients({ clients, onDisconnect }: { readonly clients: readonly McpClient[]; readonly onDisconnect: (client: McpClient) => void }) {
  const { clientsTitle, clientsEmpty, clientsEmptyBody, disconnect } = t.assistant.mcp;
  return (
    <section className="ast-section" aria-labelledby="mcp-clients">
      <h2 className="mfp-text-h3" id="mcp-clients">
        {clientsTitle}
      </h2>
      {clients.length === 0 ? (
        <div className="mfp-card">
          <p className="mfp-card__title">{clientsEmpty}</p>
          <p className="mfp-card__body">{clientsEmptyBody}</p>
        </div>
      ) : (
        <ul className="mfp-list mfp-list--divided ast-list">
          {clients.map((client) => (
            <li key={client.connectionId} className="ast-row">
              <div className="mfp-list-item">
                <span className="mfp-list-item__content">
                  <span className="mfp-list-item__title">{client.name}</span>
                  <span className="mfp-list-item__meta">{lineOf(client)}</span>
                </span>
              </div>
              <Button variant="text" aria-label={`${disconnect} ${client.name}`} onClick={() => onDisconnect(client)}>
                {disconnect}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
