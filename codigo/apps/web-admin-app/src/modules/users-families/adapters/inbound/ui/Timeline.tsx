import { Badge, Button, Chip, SelectField } from '@mfp/ui';
import { useState } from 'react';
import type { Reason } from '../../../domain/reason.ts';
import { EVENT_TYPES, type EventChannel, type EventType, type TimelineEvent, type TimelineOwner } from '../../../domain/timeline.ts';
import { lastAccess } from './dates.ts';
import { t } from './texts.ts';
import { useTimeline } from './use-timeline.ts';

const TYPE = { account: 'typeAccount', family: 'typeFamily', nutrition: 'typeNutrition', health: 'typeHealth', team: 'typeTeam' } as const satisfies Record<EventType, string>;
const OPTIONS: readonly (readonly [EventType | null, () => string])[] = [[null, () => t.opsTimeline.all], ...EVENT_TYPES.map((type) => [type, () => t.opsTimeline[TYPE[type]]] as const)];

const channelName = (channel: EventChannel | null): string =>
  channel ? { app: t.opsUser.channelApp, web: t.ops.channelWeb, agent: t.opsUser.channelAssistant, api: t.ops.channelApi, mcp: t.ops.channelMcp }[channel] : '—';

/** An event newer than this version of the dashboard still shows, without a name of its own. */
const eventName = (name: string): string => {
  const text = (t.opsTimeline as Readonly<Record<string, unknown>>)[`event${name}`];
  return typeof text === 'string' ? text : t.opsTimeline.other;
};

type NameOf = (memberId: string) => string | undefined;

/** With the member it is about, when that is not who did it. */
const titleOf = ({ name, memberId, who }: TimelineEvent, nameOf: NameOf): string => {
  const member = memberId ? nameOf(memberId) : undefined;
  return member && member !== who.name ? t.opsTimeline.about(eventName(name), member) : eventName(name);
};

function Who({ who }: { readonly who: TimelineEvent['who'] }) {
  if (who.kind === 'team') return <Badge tone="info">{t.opsTimeline.team}</Badge>;
  if (who.kind === 'system') return t.opsTimeline.system;
  const name = who.name ?? t.opsTimeline.unknown;
  return who.kind === 'assistant' ? t.opsTimeline.byAssistant(name) : name;
}

const Why = ({ reason }: { readonly reason: string | null }) => (reason ? <div className="mfp-data-table__muted">{t.opsTimeline.reason(reason)}</div> : null);

interface TimelineProps {
  readonly owner: TimelineOwner;
  readonly reason: Reason;
  readonly nameOf?: NameOf;
}

/** The events of one filter, and what goes below them. */
function useEvents({ owner, reason }: TimelineProps) {
  const [type, choose] = useState<EventType | null>(null);
  const { data, isError, isFetching, hasNextPage, refetch, fetchNextPage } = useTimeline(owner, reason, type);
  const events = data?.pages.flatMap((page) => page.events);
  const below = isError ? (
    <div role="alert" className="admin-row">
      <span>{t.ops.loadError}</span>
      <Button variant="text" busy={isFetching} onClick={() => void (data ? fetchNextPage() : refetch())}>
        {t.ops.retry}
      </Button>
    </div>
  ) : !events ? (
    <p role="status" aria-busy="true" />
  ) : hasNextPage ? (
    // Also when the page came empty: a narrow filter can go through a long history before it finds anything.
    <Button variant="outline" busy={isFetching} onClick={() => void fetchNextPage()}>
      {t.foods.loadMore}
    </Button>
  ) : events.length === 0 ? (
    <p role="status" className="mfp-text-body-sm mfp-text-secondary">
      {t.opsTimeline.empty}
    </p>
  ) : null;
  return { type, choose, events: events ?? [], below };
}

/** RF-BKO-VISAO-006 in the record of a user. */
export function TimelineTable(props: TimelineProps) {
  const { type, choose, events, below } = useEvents(props);
  const now = new Date();
  return (
    <div className="admin-timeline admin-timeline--table">
      <div className="admin-row" role="group" aria-label={t.ops.filters}>
        {OPTIONS.map(([option, text]) => (
          <Chip key={option} selected={option === type} onClick={() => choose(option)}>
            {text()}
          </Chip>
        ))}
      </div>
      {events.length ? (
        <div className="mfp-data-table__wrap">
          <table className="mfp-data-table mfp-data-table--compact">
            <caption>{t.opsUser.eventsCaption}</caption>
            <thead>
              <tr>
                {[t.ops.when, t.opsUser.event, t.opsUser.who, t.ops.channel].map((title) => (
                  <th key={title} scope="col">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.map((event, index) => (
                <tr key={index}>
                  <td>{lastAccess(event.at, now, 'time')}</td>
                  <td>
                    {titleOf(event, () => undefined)}
                    <Why reason={event.reason} />
                  </td>
                  <td>
                    <Who who={event.who} />
                  </td>
                  <td>{channelName(event.channel)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {below}
      <p className="mfp-text-caption mfp-text-secondary">{t.opsUser.timelineNote}</p>
    </div>
  );
}

/** RF-BKO-VISAO-006 in the record of a family, next to its members. */
export function TimelineList(props: TimelineProps & { readonly nameOf: NameOf }) {
  const { type, choose, events, below } = useEvents(props);
  const now = new Date();
  return (
    <div className="admin-timeline">
      <SelectField
        label={t.opsTimeline.filter}
        value={type ?? ''}
        onChange={(e) => choose((e.target.value || null) as EventType | null)}
        options={OPTIONS.map(([option, text]) => ({ value: option ?? '', label: text() }))}
      />
      {events.length ? (
        <ul className="admin-timeline__list mfp-text-body-sm">
          {events.map((event, index) => (
            <li key={index}>
              {titleOf(event, props.nameOf)}
              <div className="mfp-data-table__muted">
                {lastAccess(event.at, now, 'time')} · <Who who={event.who} />
              </div>
              <Why reason={event.reason} />
            </li>
          ))}
        </ul>
      ) : null}
      {below}
    </div>
  );
}
