import { Button, Card } from '@mfp/ui';
import { useTelemetry } from '@mfp/web-telemetry/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import type { InvitePreviewResult } from '../../../application/get-invite-preview.ts';
import { parseInviteToken } from '../../../domain/invite-token.ts';
import { useGetInvitePreview } from '../../../di/invite-context.tsx';
import { canonicalInviteUrl, IOS_APP_STORE_URL, playStoreUrl, webAcceptPath } from './store-links.ts';

type ViewState = { readonly state: 'loading' } | InvitePreviewResult;

/**
 * Fallback do convite (ADR-0023). O HTML pré-renderizado é o estado `loading`; o token só é lido no cliente,
 * depois da hidratação (o shell é o mesmo para qualquer token). O token nunca vai para telemetria.
 */
export function InvitePage() {
  const { token: rawToken } = useParams();
  const getPreview = useGetInvitePreview();
  const telemetry = useTelemetry();
  const [view, setView] = useState<ViewState>({ state: 'loading' });
  const token = parseInviteToken(rawToken);

  useEffect(() => {
    const controller = new AbortController();
    setView({ state: 'loading' });
    getPreview(rawToken, controller.signal)
      .then((result) => {
        setView(result);
        telemetry.event('invite.preview', { state: result.state });
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [rawToken, getPreview, telemetry]);

  return (
    <section className="lp-section lp-narrow" aria-labelledby="invite-title" aria-live="polite" aria-busy={view.state === 'loading'}>
      <h1 id="invite-title" className="mfp-text-display">
        {view.state === 'valid' ? 'Você foi convidado' : 'Convite para o My Family Pal'}
      </h1>
      {view.state === 'loading' ? <p className="mfp-text-body mfp-text-secondary">Verificando o convite…</p> : null}
      {view.state === 'valid' ? <ValidInvite preview={view} token={token} /> : null}
      {view.state === 'unavailable' ? (
        <Card variant="outlined" title="Este convite não está disponível">
          <p className="mfp-text-body">
            O convite pode ter expirado, já ter sido usado ou ter sido cancelado. Peça a quem convidou que envie um novo link.
          </p>
        </Card>
      ) : null}
      {view.state === 'error' ? (
        <Card variant="outlined" title="Não foi possível verificar o convite agora">
          <p className="mfp-text-body">Confira sua conexão e tente novamente.</p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Tentar de novo
          </Button>
        </Card>
      ) : null}
    </section>
  );
}

function ValidInvite({ preview, token }: { readonly preview: Extract<InvitePreviewResult, { state: 'valid' }>; readonly token: ReturnType<typeof parseInviteToken> }) {
  if (!token) return null;
  const greeting = preview.invitedName ? `${preview.invitedName}, ` : '';
  return (
    <div className="mfp-stack">
      <p className="mfp-text-body">
        {greeting}
        {preview.inviterFirstName} convidou você para a família <strong>{preview.familyName}</strong> no My Family Pal.
      </p>
      <p className="mfp-text-body mfp-text-secondary">Escolha como continuar:</p>
      <div className="mfp-stack">
        <a className="mfp-button mfp-button--primary mfp-button--lg mfp-button--block" href={playStoreUrl(token)} rel="noreferrer noopener">
          Instalar no Android
        </a>
        <a className="mfp-button mfp-button--primary mfp-button--lg mfp-button--block" href={IOS_APP_STORE_URL} rel="noreferrer noopener">
          Instalar no iPhone
        </a>
        <a className="mfp-button mfp-button--outline mfp-button--lg mfp-button--block" href={canonicalInviteUrl(window.location.origin, token)}>
          Já instalei, abrir convite no app
        </a>
        <a className="mfp-button mfp-button--text mfp-button--block" href={webAcceptPath(token)}>
          Aceitar pela web
        </a>
      </div>
    </div>
  );
}
