import { Badge, EmptyState } from '@mfp/ui';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { pausesByEnd, type Alert, type Pause, type Target } from '../../../domain/controls.ts';
import { fullDate, moment, whole } from './format.ts';
import { LoadFailed } from './LoadFailed.tsx';
import { familyPath } from './paths.ts';
import { alertName, t } from './texts.ts';
import { useControls } from './use-assistant-usage.ts';

function Table({ caption, columns, children }: { readonly caption: string; readonly columns: readonly string[]; readonly children: ReactNode }) {
  return (
    <div className="mfp-data-table__wrap">
      <table className="mfp-data-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

/** The person with their family under it, or the family. */
function Who({ about, to, under, className = 'mfp-data-table__row-link' }: { readonly about: Target; readonly to: string; readonly under?: string; readonly className?: string }) {
  const second = about.userName === null ? under : about.familyName;
  return (
    <td>
      <Link className={className} to={to}>
        {about.userName ?? about.familyName}
      </Link>
      {second ? (
        <>
          <br />
          <span className="mfp-data-table__muted">{second}</span>
        </>
      ) : null}
    </td>
  );
}

function Alerts({ alerts }: { readonly alerts: readonly Alert[] }) {
  return (
    <Table caption={t.opsUsage.alertsCaption(whole(alerts.length))} columns={[t.opsUsage.personOrFamily, t.opsUsage.trigger, t.ops.when, t.ops.status]}>
      {alerts.map((alert) => (
        <tr key={alert.id}>
          {/* The counts are of a person; an alert about the family has none to open. */}
          {alert.userId === null ? (
            <Who about={alert} to={familyPath(alert.familyId)} />
          ) : (
            <Who about={alert} to={`/assistant-monitoring/pauses/alerts/${encodeURIComponent(alert.id)}`} className="mfp-button mfp-button--text mfp-button--sm" />
          )}
          <td>{alertName(alert.kind)}</td>
          <td>{moment(alert.detectedAt)}</td>
          <td>
            <Badge tone="warning">{t.opsUsage.toReview}</Badge>
          </td>
        </tr>
      ))}
    </Table>
  );
}

const pauseKey = ({ userId, familyId }: Pause): string => userId ?? familyId;

/** RF-BKO-USOIA-007: what asks for a look of the team, and who is without the assistant because of it. */
export function PausesTab() {
  const controls = useControls();
  if (!controls.data) return controls.isError ? <LoadFailed busy={controls.isFetching} onRetry={() => void controls.refetch()} /> : null;

  const { alerts, pauses } = controls.data;
  if (alerts.length === 0 && pauses.length === 0) return <EmptyState title={t.opsUsage.pausesEmpty} />;
  const { open, dated } = pausesByEnd(pauses);
  return (
    <>
      <Alerts alerts={alerts} />
      <Table caption={t.opsUsage.pausesNoDate(whole(open.length))} columns={[t.opsUsage.who, t.ops.reason, t.opsUsage.since, t.ops.by]}>
        {open.map((pause) => (
          <tr key={pauseKey(pause)}>
            <Who about={pause} to={familyPath(pause.familyId)} under={t.opsUsage.wholeFamily} />
            <td>{pause.reason}</td>
            <td>{moment(pause.since)}</td>
            <td>{pause.by}</td>
          </tr>
        ))}
      </Table>
      <p className="mfp-text-caption mfp-text-secondary">{t.opsUsage.reviewWeekly}</p>
      <Table caption={t.opsUsage.pausesWithDate(whole(dated.length))} columns={[t.opsUsage.who, t.ops.until, t.ops.reason, t.opsUsage.since, t.ops.by]}>
        {dated.map((pause) => (
          <tr key={pauseKey(pause)}>
            <Who about={pause} to={familyPath(pause.familyId)} under={t.opsUsage.wholeFamily} />
            <td>{fullDate(pause.until)}</td>
            <td>{pause.reason}</td>
            <td>{moment(pause.since)}</td>
            <td>{pause.by}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
