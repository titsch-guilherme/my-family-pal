import { Badge } from '@mfp/ui';
import { Link } from 'react-router';
import type { AccountHit, FamilyRole } from '../../../domain/account-search.ts';
import { lastAccess, shortDate } from './dates.ts';
import { recordPath } from './paths.ts';
import { t } from './texts.ts';

const ROLE = { admin: 'roleAdmin', member: 'roleMember', pending: 'roleInvited', dependent: 'roleDependent' } as const satisfies Record<FamilyRole, string>;

const statusText = ({ kind, status }: AccountHit): string => {
  if (kind === 'family') return status === 'blocked' ? t.ops.statusFamilyBlocked : t.ops.statusFamilyActive;
  return status === 'blocked' ? t.ops.statusBlocked : t.ops.statusActive;
};

const cellsOf = (hit: AccountHit) =>
  hit.kind === 'family'
    ? {
        detail: hit.createdAt ? `${hit.id} · ${t.opsSearch.createdOn(shortDate(hit.createdAt))}` : hit.id,
        type: t.opsSearch.family,
        family: '—',
        role: t.opsSearch.members(String(hit.memberCount)),
      }
    : {
        detail: hit.email,
        type: t.opsSearch.user,
        family: hit.familyName ?? '—',
        role: hit.familyRole ? t.opsFamily[ROLE[hit.familyRole]] : '—',
      };

export function AccountsTable(props: { readonly caption: string; readonly hits: readonly AccountHit[] }) {
  const now = new Date();
  return (
    <div className="mfp-data-table__wrap">
      <table className="mfp-data-table">
        <caption>{props.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{t.opsSearch.name}</th>
            <th scope="col">{t.opsSearch.type}</th>
            <th scope="col">{t.opsSearch.family}</th>
            <th scope="col">{t.opsSearch.familyRole}</th>
            <th scope="col">{t.ops.status}</th>
            <th scope="col" className="mfp-data-table__num">
              {t.ops.lastAccess}
            </th>
          </tr>
        </thead>
        <tbody>
          {props.hits.map((hit) => {
            const cells = cellsOf(hit);
            return (
              <tr key={hit.id}>
                <td>
                  <Link className="mfp-data-table__row-link" to={recordPath(hit)}>
                    {hit.name}
                  </Link>
                  <br />
                  <span className="mfp-data-table__muted">{cells.detail}</span>
                </td>
                <td>{cells.type}</td>
                <td>{cells.family}</td>
                <td>{cells.role}</td>
                <td>
                  <Badge tone={hit.status === 'blocked' ? 'danger' : 'success'}>{statusText(hit)}</Badge>
                </td>
                <td className="mfp-data-table__num">{lastAccess(hit.lastAccessAt, now)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
