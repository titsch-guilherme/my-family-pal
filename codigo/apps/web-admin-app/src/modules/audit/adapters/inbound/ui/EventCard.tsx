import { Card } from '@mfp/ui';
import type { AuditChange, AuditEvent } from '../../../domain/audit-trail.ts';
import { channelName, operationName, outcomeText, roleNames, t, whenText } from './texts.ts';

const valueText = (value: unknown): string => {
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value)) return value.map(valueText).join(', ');
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
};
/** The field is named only when there is more than one to tell apart. */
const changesText = (changes: readonly AuditChange[], side: 'before' | 'after') =>
  changes.map((change) => (
    <div key={change.field}>
      {changes.length > 1 ? `${change.field}: ` : ''}
      {valueText(change[side])}
    </div>
  ));

/** Everything the trail keeps of one event. */
export function EventCard({ event }: { readonly event: AuditEvent }) {
  const { operator, target, changes } = event;
  const who = operator.roles.length > 0 ? `${operator.name} (${roleNames(operator.roles)})` : operator.name;
  return (
    <Card titleAs="h2" title={operationName(event.operation)}>
      <dl className="admin-audit__facts">
        <dt>{t.ops.when}</dt>
        <dd>{whenText(event.at, { seconds: true })}</dd>
        <dt>{t.opsAudit.operator}</dt>
        <dd>{event.recentPasskey ? t.opsAudit.withPasskey(who) : who}</dd>
        <dt>{t.ops.channel}</dt>
        <dd>{event.channel === 'web' ? channelName('web') : t.opsAudit.withClient(channelName(event.channel), event.client)}</dd>
        <dt>{t.opsAudit.target}</dt>
        <dd>{target ? [target.label, target.id].filter(Boolean).join(' · ') : '—'}</dd>
        <dt>{t.ops.reason}</dt>
        <dd>{event.reason ?? '—'}</dd>
        {changes.length > 0 ? (
          <>
            <dt>{t.ops.before}</dt>
            <dd>{changesText(changes, 'before')}</dd>
            <dt>{t.ops.after}</dt>
            <dd>{changesText(changes, 'after')}</dd>
          </>
        ) : null}
        <dt>{t.ops.result}</dt>
        <dd>{outcomeText(event)}</dd>
        <dt>{t.opsAudit.id}</dt>
        <dd>{event.id}</dd>
      </dl>
      <p className="mfp-text-caption mfp-text-secondary admin-audit__note">{t.opsAudit.immutable}</p>
    </Card>
  );
}
