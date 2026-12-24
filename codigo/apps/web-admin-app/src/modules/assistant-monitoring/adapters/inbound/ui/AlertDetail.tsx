import { Badge, Button, Card } from '@mfp/ui';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { useAssistantMonitoring } from '../../../di/assistant-monitoring-dependencies.tsx';
import type { Controls } from '../../../domain/controls.ts';
import { moment, whole } from './format.ts';
import { LoadFailed } from './LoadFailed.tsx';
import { familyPath } from './PausesTab.tsx';
import { alertName, t } from './texts.ts';
import { useControls } from './use-assistant-usage.ts';

const LIST = '/assistant-monitoring/pauses';

/** The record of the family opens the pause dialog on this person. */
export const PAUSE_PARAM = 'pause';

function Counts({ counts, thresholds }: { readonly counts: Controls['alerts'][number]['counts']; readonly thresholds: Controls['thresholds'] }) {
  const facts = [
    { label: t.opsUsage.serviceRefusals, count: counts.serviceRefusals, threshold: thresholds['service-refusals'], text: t.opsUsage.countIn10Min },
    { label: t.opsUsage.executorBlocks, count: counts.executorBlocks, threshold: thresholds['executor-blocks'], text: t.opsUsage.countIn10Min },
    { label: t.opsUsage.limitedRequests, count: counts.limitedRequests, threshold: thresholds['limited-requests'], text: t.opsUsage.countToday },
  ];
  return (
    <dl className="admin-usage__facts">
      {facts.map(({ label, count, threshold, text }) => (
        <div key={label} className="admin-usage__fact">
          <dt>{label}</dt>
          <dd>{threshold === undefined ? whole(count) : text(whole(count), whole(threshold))}</dd>
        </div>
      ))}
    </dl>
  );
}

/** RF-BKO-USOIA-007 C05: the counts that raised the alert, never the conversation, and the way to the pause. */
export function AlertDetail() {
  const { alertId } = useParams();
  const { canChange } = useAssistantMonitoring();
  const navigate = useNavigate();
  const controls = useControls();
  if (!controls.data) return controls.isError ? <LoadFailed busy={controls.isFetching} onRetry={() => void controls.refetch()} /> : null;
  const alert = controls.data.alerts.find(({ id }) => id === alertId);
  // An alert leaves the list after some days.
  if (!alert) return <Navigate to={LIST} replace />;

  const family = familyPath(alert.familyId);
  return (
    <>
      <div>
        <Button variant="text" onClick={() => void navigate(LIST)}>
          {t.opsUsage.backToList}
        </Button>
      </div>
      <Card
        className="admin-usage__card"
        actions={
          <>
            {canChange && alert.userId !== null ? (
              <Link className="mfp-button mfp-button--primary" to={`${family}?${PAUSE_PARAM}=${encodeURIComponent(alert.userId)}`}>
                {t.opsUsage.pausePerson}
              </Link>
            ) : null}
            <Link className="mfp-button mfp-button--text" to={family}>
              {t.opsUsage.openFamily}
            </Link>
          </>
        }
      >
        <div className="admin-usage__alert-title">
          <h2 className="mfp-card__title">{alertName(alert.kind)}</h2>
          <Badge tone="warning">{t.opsUsage.toReview}</Badge>
        </div>
        <p className="mfp-text-body-sm mfp-text-secondary admin-usage__about">{[alert.userName, alert.familyName, moment(alert.detectedAt)].filter(Boolean).join(' · ')}</p>
        <Counts counts={alert.counts} thresholds={controls.data.thresholds} />
        <p className="mfp-text-caption mfp-text-secondary admin-usage__note">{t.opsUsage.alertNote}</p>
      </Card>
    </>
  );
}
