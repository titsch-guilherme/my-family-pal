// What the two records share.
import { Badge, Banner, Button, Dialog, EmptyState, Field, SelectField } from '@mfp/ui';
import { Fragment, useId, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { AccountStatus } from '../../../domain/account-search.ts';
import { REASON_KINDS, REASON_TEXT_LIMIT, type Reason, type ReasonKind } from '../../../domain/reason.ts';
import type { MemberRole } from '../../../domain/records.ts';
import { FAMILIES_PATH } from './paths.ts';
import { t } from './texts.ts';
import type { OpenedRecord } from './use-record.ts';

const REASON = {
  support: 'reasonSupport',
  privacy: 'reasonPrivacy',
  abuse: 'reasonAbuse',
  'data-correction': 'reasonDataCorrection',
  other: 'reasonOther',
} as const satisfies Record<ReasonKind, string>;
export const reasonName = (kind: ReasonKind): string => t.ops[REASON[kind]];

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

function ReasonDialog(props: { readonly onGive: (reason: Reason) => void; readonly onClose: () => void }) {
  const formId = useId();
  const [kind, setKind] = useState<ReasonKind>('support');
  const [typed, setTyped] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const text = typed.trim();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (text) props.onGive({ kind, text });
  };
  return (
    <Dialog
      open
      alert={false}
      title={t.ops.openRecordTitle}
      body={t.ops.openRecordBody}
      onClose={props.onClose}
      actions={
        <>
          <Button variant="text" onClick={props.onClose}>
            {t.ops.cancel}
          </Button>
          <Button type="submit" form={formId}>
            {t.ops.openRecord}
          </Button>
        </>
      }
    >
      <form id={formId} noValidate className="admin-reason" onSubmit={submit}>
        <SelectField
          label={t.ops.reasonType}
          options={REASON_KINDS.map((value) => ({ value, label: reasonName(value) }))}
          value={kind}
          onChange={(event) => setKind(event.target.value as ReasonKind)}
        />
        <Field
          label={t.ops.reason}
          maxLength={REASON_TEXT_LIMIT}
          autoComplete="off"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          {...(submitted && !text ? { error: t.ops.reasonRequired } : {})}
        />
      </form>
    </Dialog>
  );
}

/** Asks for the reason when there is none, then draws the record once it arrives. */
export function RecordFrame<T>(props: { readonly id: string; readonly record: OpenedRecord<T>; readonly onLeave: () => void; readonly children: (record: T) => ReactNode }) {
  const { reason, give, result } = props.record;
  if (!reason) return <ReasonDialog onGive={give} onClose={props.onLeave} />;
  if (result.data) return props.children(result.data);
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
