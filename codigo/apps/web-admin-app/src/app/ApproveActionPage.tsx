import { Banner, Button, EmptyState } from '@mfp/ui';
import { useState } from 'react';
import { useLocation, useParams } from 'react-router';
import { useActionRequest, useApproveAction } from '../modules/operator-access/index.ts';
import { AccessScreen } from './AccessScreen.tsx';
import { PasskeyIcon } from './PasskeyIcon.tsx';
import { t } from './texts.ts';

export const APPROVE_PATH = '/approve/:requestId';

const timeOf = (at: Date): string => at.toLocaleTimeString(document.documentElement.lang || 'pt-BR', { hour: '2-digit', minute: '2-digit' });

/** RF-BKO-MCP-004: the page of the link an MCP client gets. The passkey approves that action alone, and the client executes it. */
export function ApproveActionPage() {
  const { requestId = '' } = useParams();
  const { pathname } = useLocation();
  const { data: request, isError, isFetching, refetch } = useActionRequest(requestId);
  const { approve, outcome, isBusy, isFailed } = useApproveAction(requestId, pathname);
  const [refused, setRefused] = useState(false);

  if (refused) return <AccessScreen title={t.opsLogin.approvalRefusedTitle} body={t.opsLogin.approvalRefusedBody} />;
  if (request === null || outcome === 'gone') return <AccessScreen role="alert" title={t.opsLogin.approvalGoneTitle} body={t.opsLogin.approvalGoneBody} />;
  if (!request) {
    if (!isError) return <p role="status">{t.ops.checkingSession}</p>;
    return (
      <EmptyState
        role="alert"
        tone="danger"
        title={t.ops.loadError}
        actions={
          <Button busy={isFetching} onClick={() => void refetch()}>
            {t.ops.retry}
          </Button>
        }
      />
    );
  }
  const { client, target, effect, reason, approved, expiresAt } = request;
  if (approved || outcome === 'approved') return <AccessScreen title={t.opsLogin.approvedTitle} body={t.opsLogin.approvedBody(client)} />;

  return (
    <AccessScreen overline={t.opsLogin.approveOverline(client)} title={t.opsLogin.approveTitle}>
      <dl className="admin-access__facts">
        <dt>{t.opsLogin.approveEffect}</dt>
        <dd>{effect}</dd>
        <dt>{t.opsLogin.approveTarget}</dt>
        <dd>{target}</dd>
        {reason ? (
          <>
            <dt>{t.opsLogin.approveReason}</dt>
            <dd>{reason}</dd>
          </>
        ) : null}
      </dl>
      <Banner className="admin-access__note">
        <p className="mfp-banner__body">{t.opsLogin.approveNote}</p>
      </Banner>
      <p className="mfp-text-caption mfp-text-secondary admin-access__until">{t.opsLogin.approveUntil(timeOf(expiresAt))}</p>
      {isFailed ? (
        <Banner tone="danger" role="alert" className="admin-access__note">
          {t.ops.actionFailed}
        </Banner>
      ) : null}
      <div className="admin-access__choice">
        <Button variant="text" disabled={isBusy} onClick={() => setRefused(true)}>
          {t.ops.reject}
        </Button>
        <Button busy={isBusy} icon={<PasskeyIcon />} onClick={approve}>
          {t.opsLogin.approve}
        </Button>
      </div>
    </AccessScreen>
  );
}
