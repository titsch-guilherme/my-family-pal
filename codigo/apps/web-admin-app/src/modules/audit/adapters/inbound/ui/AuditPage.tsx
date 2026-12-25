import { Badge, Button, EmptyState, Field, SelectField } from '@mfp/ui';
import { useId, useMemo, useState } from 'react';
import { useAuditDependencies } from '../../../di/audit-dependencies.tsx';
import { ExportRefusal, isPlatformAdmin, seesEveryone, type AuditChannel, type AuditEvent, type AuditFilter, type AuditPeriod } from '../../../domain/audit-trail.ts';
import './audit.css';
import { EventCard } from './EventCard.tsx';
import { ExportDialog } from './ExportDialog.tsx';
import { channelName, operationName, outcomeText, periodName, t, whenText } from './texts.ts';
import { useAuditEvents, useAuditOperators, useExportAuditTrail } from './use-audit-trail.ts';

const PERIODS: readonly AuditPeriod[] = ['last7', 'today', 'last30'];
const CHANNELS: readonly AuditChannel[] = ['web', 'api', 'mcp'];

const targetName = ({ target }: AuditEvent): string => target?.label ?? target?.id ?? '—';

const exportFailure = (error: unknown): string => {
  const reason = error instanceof ExportRefusal ? error.reason : 'not-done';
  if (reason === 'too-large') return t.opsAudit.exportTooLarge;
  return reason === 'role-not-allowed' ? t.ops.notAllowed : t.ops.actionFailed;
};

/** What was already seen, so a filter that leaves few events still offers the others. */
function useSeen(events: readonly AuditEvent[]) {
  const [seen] = useState(() => ({ operators: new Map<string, string>(), targets: new Map<string, string>() }));
  for (const { operator, target } of events) {
    seen.operators.set(operator.id, operator.name);
    if (target?.label) seen.targets.set(target.id, target.label);
  }
  return seen;
}

/** What the target field offers for each one: its name, with the identifier when others have the same name. */
const targetTexts = (targets: ReadonlyMap<string, string>): ReadonlyMap<string, string> => {
  const count = new Map<string, number>();
  for (const label of targets.values()) count.set(label.toLowerCase(), (count.get(label.toLowerCase()) ?? 0) + 1);
  return new Map([...targets].map(([id, label]) => [id, count.get(label.toLowerCase()) === 1 ? label : `${label} · ${id}`]));
};

function EventTable(props: { readonly caption: string; readonly events: readonly AuditEvent[]; readonly selected: string | undefined; readonly onSelect: (id: string) => void }) {
  return (
    <div className="mfp-data-table__wrap">
      <table className="mfp-data-table mfp-data-table--compact">
        <caption>{props.caption}</caption>
        <thead>
          <tr>
            {[t.ops.when, t.opsAudit.operator, t.ops.channel, t.opsAudit.what, t.opsAudit.target, t.ops.reason].map((title) => (
              <th scope="col" key={title}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.events.map((event) => (
            <tr key={event.id} aria-selected={event.id === props.selected}>
              <td>{whenText(event.at)}</td>
              <td>{event.operator.name}</td>
              <td>
                <Badge>{channelName(event.channel)}</Badge>
              </td>
              <td>
                <Button variant="text" size="sm" className="admin-audit__event" onClick={() => props.onSelect(event.id)}>
                  {operationName(event.operation)}
                </Button>
                {/* Without this the list would tell as done what was refused. */}
                {event.outcome === 'done' ? null : <div className="mfp-data-table__muted">{outcomeText(event)}</div>}
              </td>
              <td>{targetName(event)}</td>
              <td>{event.reason ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** RF-BKO-AUDIT-002: who did what, filtered, and the file for the person the data is about. */
export function AuditPage() {
  const { roles } = useAuditDependencies();
  const everyone = seesEveryone(roles);
  const [filter, setFilter] = useState<AuditFilter>({ period: 'last7' });
  const [target, setTarget] = useState('');
  const [selected, setSelected] = useState<string>();
  const [exporting, setExporting] = useState(false);
  const targetsId = useId();

  const trail = useAuditEvents(filter);
  const team = useAuditOperators();
  const file = useExportAuditTrail();
  const events = useMemo(() => trail.data?.pages.flatMap((page) => page.events) ?? [], [trail.data]);
  const seen = useSeen(events);
  const operators = new Map([...(team.data ?? []).map(({ id, name }) => [id, name] as const), ...seen.operators]);
  const targets = targetTexts(seen.targets);
  const current = events.find((event) => event.id === selected) ?? events[0];

  /** An empty choice leaves the filter. */
  const change = (over: { readonly [K in keyof AuditFilter]?: AuditFilter[K] | undefined }) =>
    setFilter((before) => Object.fromEntries(Object.entries({ ...before, ...over }).filter(([, value]) => value)) as unknown as AuditFilter);
  const idOf = (text: string) => {
    const wanted = text.trim().toLowerCase();
    // A name already chosen stays chosen when another one like it shows up later.
    if (filter.targetId && seen.targets.get(filter.targetId)?.toLowerCase() === wanted) return filter.targetId;
    return [...targets].find(([, offered]) => offered.toLowerCase() === wanted)?.[0];
  };
  const applyTarget = (text: string) => change({ targetId: idOf(text) ?? text.trim() });

  const count = `${events.length}${trail.hasNextPage ? '+' : ''}`;
  const { period, channel, targetId } = filter;
  const targetLabel = targetId ? (targets.get(targetId) ?? targetId) : undefined;
  const scope = [
    targetLabel,
    filter.operatorId ? operators.get(filter.operatorId) : undefined,
    periodName(period),
    channel ? channelName(channel) : t.opsAudit.allChannels,
    filter.onlyActions ? t.opsAudit.actionsOnly : undefined,
  ].filter(Boolean);
  const caption = targetLabel ? t.opsAudit.countTarget(count, targetLabel) : period === 'last7' ? t.opsAudit.count7(count) : t.opsAudit.countTarget(count, periodName(period));

  return (
    <>
      <header className="admin-head">
        <div>
          <p className="mfp-top-bar__overline">{t.opsAudit.overline}</p>
          <h1 className="mfp-text-h1">{t.ops.auditTrail}</h1>
        </div>
        {isPlatformAdmin(roles) ? (
          <Button
            variant="outline"
            disabled={!trail.data}
            onClick={() => {
              file.reset();
              setExporting(true);
            }}
          >
            {t.opsAudit.export}
          </Button>
        ) : null}
      </header>
      <div className="admin-audit__filters">
        {everyone ? (
          <SelectField
            className="admin-audit__operator"
            label={t.opsAudit.operator}
            value={filter.operatorId ?? ''}
            onChange={(e) => change({ operatorId: e.target.value })}
            options={[{ value: '', label: t.opsAudit.all }, ...[...operators].map(([value, label]) => ({ value, label }))]}
          />
        ) : null}
        <form
          className="admin-audit__target"
          onSubmit={(e) => {
            e.preventDefault();
            applyTarget(target);
          }}
        >
          <Field
            label={t.opsAudit.target}
            placeholder={t.opsAudit.targetPlaceholder}
            maxLength={64}
            autoComplete="off"
            list={targetsId}
            value={target}
            onChange={(e) => {
              setTarget(e.target.value);
              // Picked from the list or cleared; an identifier typed by hand waits for Enter or for leaving the field.
              if (!e.target.value || idOf(e.target.value)) applyTarget(e.target.value);
            }}
            onBlur={() => applyTarget(target)}
          />
          <datalist id={targetsId}>
            {[...targets].map(([id, offered]) => (
              <option key={id} value={offered} />
            ))}
          </datalist>
        </form>
        <SelectField
          className="admin-audit__period"
          label={t.opsAudit.period}
          value={period}
          onChange={(e) => change({ period: e.target.value as AuditPeriod })}
          options={PERIODS.map((value) => ({ value, label: periodName(value) }))}
        />
      </div>
      <div className="admin-audit__chips" role="group" aria-label={t.ops.channel}>
        <button type="button" className="mfp-chip" aria-pressed={!channel} onClick={() => change({ channel: undefined })}>
          {t.opsAudit.allChannels}
        </button>
        {CHANNELS.map((value) => (
          <button type="button" className="mfp-chip" key={value} aria-pressed={channel === value} onClick={() => change({ channel: value })}>
            {channelName(value)}
          </button>
        ))}
        <button type="button" className="mfp-chip" aria-pressed={filter.onlyActions === true} onClick={() => change({ onlyActions: !filter.onlyActions })}>
          {t.opsAudit.actionsOnly}
        </button>
      </div>
      {current ? (
        <div className="admin-audit__grid">
          <div className="admin-audit__list">
            <EventTable caption={caption} events={events} selected={current.id} onSelect={setSelected} />
            {trail.hasNextPage ? (
              <Button variant="outline" busy={trail.isFetchingNextPage} onClick={() => void trail.fetchNextPage()}>
                {trail.isFetchNextPageError ? t.ops.retry : t.opsAudit.loadMore}
              </Button>
            ) : null}
          </div>
          <EventCard event={current} />
        </div>
      ) : trail.isError ? (
        <EmptyState
          role="alert"
          tone="danger"
          title={t.ops.loadError}
          actions={
            <Button busy={trail.isFetching} onClick={() => void trail.refetch()}>
              {t.ops.retry}
            </Button>
          }
        />
      ) : trail.data ? (
        trail.hasNextPage ? (
          // The filter found nothing in the part already read of a long period.
          <Button variant="outline" busy={trail.isFetchingNextPage} onClick={() => void trail.fetchNextPage()}>
            {t.opsAudit.loadMore}
          </Button>
        ) : (
          <EmptyState title={t.opsAudit.empty} />
        )
      ) : null}
      {exporting ? (
        <ExportDialog
          count={count}
          filter={scope.join(' · ')}
          busy={file.isPending}
          error={file.error ? exportFailure(file.error) : null}
          onExport={(reason) => file.mutate({ filter, reason }, { onSuccess: () => setExporting(false) })}
          onClose={() => setExporting(false)}
        />
      ) : null}
    </>
  );
}
