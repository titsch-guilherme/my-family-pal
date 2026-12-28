import { Navigate, useNavigate, useParams, Link } from 'react-router';
import { Button } from '@mfp/ui';
import type { McpChange, McpChangeCause } from '../../../domain/mcp-access.ts';
import { dateAndTime } from './format.ts';
import { LoadFailed } from './LoadFailed.tsx';
import { MCP_PATH, userPath } from './paths.ts';
import { channelName, t } from './texts.ts';
import { useMcpMember } from './use-mcp-access.ts';

const CAUSE = {
  'member-left': 'eventMemberLeft',
  'member-removed': 'eventMemberRemoved',
  'account-deleted': 'eventAdminDeleteUserAccount',
  'user-blocked': 'eventAdminBlockUser',
} as const satisfies Record<Exclude<McpChangeCause, 'operator'>, string>;

const why = ({ cause, reason }: McpChange): string => (cause === 'operator' ? (reason ?? '—') : t.opsTimeline[CAUSE[cause]]);

/** RF-BKO-MCPMEM-003 C03: each time the access of a member was granted or revoked. */
export function McpMemberHistory() {
  const { memberId = '' } = useParams();
  const navigate = useNavigate();
  const access = useMcpMember({ memberId });
  if (access.data === undefined) return access.isError ? <LoadFailed busy={access.isFetching} onRetry={() => void access.refetch()} /> : null;
  // Who left the family is no longer in the list.
  if (access.data === null) return <Navigate to={MCP_PATH} replace />;

  const { name, userId, history } = access.data;
  return (
    <>
      <div className="admin-usage__mcp-links">
        <Button variant="text" onClick={() => void navigate(MCP_PATH)}>
          {t.opsUsage.backToList}
        </Button>
        <Link className="mfp-button mfp-button--outline" to={userPath(userId)}>
          {t.opsUsage.openUserRecord(name)}
        </Link>
      </div>
      <div className="mfp-data-table__wrap">
        <table className="mfp-data-table">
          <caption>{t.opsUsage.mcpHistoryCaption(name)}</caption>
          <thead>
            <tr>
              <th scope="col">{t.ops.when}</th>
              <th scope="col">{t.opsUsage.whatChanged}</th>
              <th scope="col">{t.ops.reason}</th>
              <th scope="col">{t.ops.by}</th>
              <th scope="col">{t.ops.channel}</th>
            </tr>
          </thead>
          <tbody>
            {history.map((change) => (
              <tr key={`${change.at.getTime()}-${change.change}`}>
                <td>{dateAndTime(change.at)}</td>
                <td>{change.change === 'granted' ? t.opsUsage.granted : t.opsUsage.revoked}</td>
                <td>{why(change)}</td>
                <td>{change.by ?? t.ops.system}</td>
                <td>{channelName(change.channel)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
