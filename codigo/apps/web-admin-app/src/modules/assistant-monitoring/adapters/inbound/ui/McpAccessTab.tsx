import { Button, EmptyState } from '@mfp/ui';
import { Link } from 'react-router';
import { fullDate, moment, whole } from './format.ts';
import { LoadFailed } from './LoadFailed.tsx';
import { familyPath, mcpMemberPath, SEARCH_PATH } from './paths.ts';
import { t } from './texts.ts';
import { useMcpMembers } from './use-mcp-access.ts';

/** RF-BKO-MCPMEM-003: who has the access and when it was last used, never for what. It changes in the record of the person. */
export function McpAccessTab() {
  const access = useMcpMembers();
  if (!access.data) return access.isError ? <LoadFailed busy={access.isFetching} onRetry={() => void access.refetch()} /> : null;

  const members = access.data.pages.flatMap((page) => page.members);
  if (members.length === 0) {
    return (
      <EmptyState
        title={t.opsUsage.mcpEmptyTitle}
        body={t.opsUsage.mcpEmptyBody}
        actions={
          <Link className="mfp-button mfp-button--outline" to={SEARCH_PATH}>
            {t.opsUsage.searchMember}
          </Link>
        }
      />
    );
  }
  return (
    <>
      <div className="mfp-data-table__wrap">
        <table className="mfp-data-table">
          {/* The API does not say how many there are in all. */}
          <caption>{t.opsUsage.mcpCaption(`${whole(members.length)}${access.hasNextPage ? '+' : ''}`)}</caption>
          <thead>
            <tr>
              <th scope="col">{t.opsUsage.member}</th>
              <th scope="col">{t.opsUsage.family}</th>
              <th scope="col">{t.opsUsage.grantedBy}</th>
              <th scope="col">{t.ops.when}</th>
              <th scope="col">{t.ops.lastUse}</th>
            </tr>
          </thead>
          <tbody>
            {members.map(({ memberId, name, familyId, familyName, granted, lastUsedAt }) => (
              <tr key={memberId}>
                <td>
                  <Link className="mfp-button mfp-button--text mfp-button--sm" to={mcpMemberPath(memberId)}>
                    {name}
                  </Link>
                </td>
                <td>
                  <Link className="mfp-data-table__row-link" to={familyPath(familyId)}>
                    {familyName}
                  </Link>
                </td>
                <td>{granted?.by ?? '—'}</td>
                <td>{granted ? fullDate(granted.at) : '—'}</td>
                <td>{lastUsedAt ? moment(lastUsedAt) : t.opsUser.mcpNeverUsed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {access.hasNextPage ? (
        <Button variant="text" size="sm" className="admin-usage__more" busy={access.isFetchingNextPage} onClick={() => void access.fetchNextPage()}>
          {t.opsUsage.loadMore}
        </Button>
      ) : null}
      <p className="mfp-text-caption mfp-text-secondary">{t.opsUsage.mcpNote}</p>
    </>
  );
}
