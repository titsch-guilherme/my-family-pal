// What the two records share.
import { Badge, Banner, Button, EmptyState } from '@mfp/ui';
import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { AccountStatus } from '../../../domain/account-search.ts';
import type { Reason } from '../../../domain/reason.ts';
import type { MemberRole } from '../../../domain/records.ts';
import { FAMILIES_PATH } from './paths.ts';
import { ReasonDialog } from './ReasonDialog.tsx';
import { t } from './texts.ts';
import type { OpenedRecord } from './use-record.ts';

const ROLE = { admin: 'roleAdmin', member: 'roleMember', dependent: 'roleDependent' } as const satisfies Record<MemberRole, string>;
export const roleName = (role: MemberRole): string => t.opsFamily[ROLE[role]];

export function StatusBadge(props: { readonly status: AccountStatus; readonly of: 'user' | 'family' }) {
  const blocked = props.status === 'blocked';
  const text = props.of === 'family' ? (blocked ? t.ops.statusFamilyBlocked : t.ops.statusFamilyActive) : blocked ? t.ops.statusBlocked : t.ops.statusActive;
  return <Badge tone={blocked ? 'danger' : 'success'}>{text}</Badge>;
}

export function Facts(props: { readonly items: readonly (readonly [string, ReactNode])[] }) {
  return (
    <dl className="admin-facts">
      {props.items.map(([name, value]) => (
        <Fragment key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

/** Path from the search to the record; `via` is the family of a user. */
export function Breadcrumb(props: { readonly current: string; readonly via?: { readonly to: string; readonly name: string; readonly state?: unknown } | null }) {
  const separator = <span aria-hidden="true">/</span>;
  return (
    <nav className="admin-row mfp-text-body-sm mfp-text-secondary" aria-label={t.ops.path}>
      <Link to={FAMILIES_PATH}>{t.ops.search}</Link>
      {separator}
      {props.via ? (
        <>
          <Link to={props.via.to} state={props.via.state}>{props.via.name}</Link>
          {separator}
        </>
      ) : null}
      <span aria-current="page">{props.current}</span>
    </nav>
  );
}

/** Asks for the reason when there is none, then draws the record once it arrives. */
export function RecordFrame<T>(props: { readonly id: string; readonly record: OpenedRecord<T>; readonly onLeave: () => void; readonly children: (record: T, reason: Reason) => ReactNode }) {
  const { reason, give, result } = props.record;
  if (!reason) return <ReasonDialog title={t.ops.openRecordTitle} body={t.ops.openRecordBody} confirm={t.ops.openRecord} onGive={give} onClose={props.onLeave} />;
  if (result.data) return props.children(result.data, reason);
  if (result.data === null) {
    return (
      <>
        <Breadcrumb current={props.id} />
        <EmptyState role="alert" title={t.opsSearch.noneTitle(props.id)} body={t.opsSearch.noneBody} />
      </>
    );
  }
  if (!result.isError) return <p role="status" aria-busy="true" />;
  return (
    <EmptyState
      role="alert"
      tone="danger"
      title={t.ops.loadError}
      actions={
        <Button busy={result.isFetching} onClick={() => void result.refetch()}>
          {t.ops.retry}
        </Button>
      }
    />
  );
}

export const BlockBanner = (props: { readonly title: string; readonly children: string }) => (
  <Banner tone="danger" title={props.title}>
    {props.children}
  </Banner>
);
