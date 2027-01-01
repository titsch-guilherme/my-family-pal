// What the screens of the connected calendars share (prototype AgendasConectadas).

import { Avatar, Button, Chip, EmptyState, Field, ListItemContent, ListItemIcon, SegmentedControl, SkeletonList, isWaitingForNetwork, listItemClass } from '@mfp/ui';
import { Children, type ReactNode } from 'react';
import { Link, Navigate } from 'react-router';
import { AGENDA_NAME_MAX, type AgendaChoices, type Connections, type Detail } from '../../../domain/agendas.ts';
import type { FamilyContext } from '../../../domain/calendar.ts';
import './calendar.css';
import { FormShell } from './FormShell.tsx';
import { Glyph } from './icons.tsx';
import { t } from './texts.ts';
import { useConnections } from './use-agendas.ts';
import { useFamilyContext } from './use-calendar.ts';
import { toneOf } from './view.ts';

export const AGENDAS_PATH = '/calendar/connected';
export const agendaPath = (calendarId: string) => `${AGENDAS_PATH}/${encodeURIComponent(calendarId)}`;
export const GOOGLE_PATH = `${AGENDAS_PATH}/google`;
export const linkPath = (params: { readonly from?: 'icloud' | 'outlook'; readonly calendar?: string } = {}) => {
  const query = new URLSearchParams(params).toString();
  return `${AGENDAS_PATH}/link${query ? `?${query}` : ''}`;
};

export const Block = ({ title, note, children }: { readonly title: string; readonly note?: ReactNode; readonly children: ReactNode }) => (
  <section className="cal-block" aria-label={title}>
    <div>
      <h2 className="cal-block__title">{title}</h2>
      {note ? <p className="cal-note">{note}</p> : null}
    </div>
    {children}
  </section>
);

export const Rows = ({ children }: { readonly children: ReactNode }) => (
  <ul className="mfp-list">
    {Children.map(children, (row) => (
      <li>{row}</li>
    ))}
  </ul>
);

interface OptionProps {
  readonly to: string;
  readonly icon: string;
  readonly title: string;
  readonly meta?: string | undefined;
}
/** A row that leads somewhere. */
export const Option = ({ to, icon, title, meta }: OptionProps) => (
  <Link to={to} className={listItemClass()}>
    <ListItemContent
      leading={
        <ListItemIcon>
          <Glyph d={icon} />
        </ListItemIcon>
      }
      title={title}
      meta={meta}
      chevron
    />
  </Link>
);

interface ChoicesProps {
  readonly context: FamilyContext;
  readonly value: AgendaChoices;
  readonly nameError: boolean;
  readonly onChange: (changes: Partial<AgendaChoices>) => void;
}

/** Name, whose it is and what the family sees (RN-TAR-AGENDA-006). */
export const Choices = ({ context, value, nameError, onChange }: ChoicesProps) => (
  <>
    <Field label={t.common.name} value={value.name} maxLength={AGENDA_NAME_MAX} error={nameError ? t.agendas.nameRequired : undefined} onChange={(e) => onChange({ name: e.target.value })} />
    <Block title={t.agendas.whose}>
      <div className="cal-chips cal-chips--members" role="group" aria-label={t.agendas.whose}>
        <Chip selected={value.ownerMemberId === null} onClick={() => onChange({ ownerMemberId: null })}>
          {t.planner.wholeFamily}
        </Chip>
        {context.members.map(({ memberId, displayName }) => (
          <Chip key={memberId} selected={value.ownerMemberId === memberId} icon={<Avatar size="sm" name={displayName} tone={toneOf(context, memberId)} />} onClick={() => onChange({ ownerMemberId: memberId })}>
            {memberId === context.memberId ? t.nutrition.you : displayName}
          </Chip>
        ))}
      </div>
    </Block>
    <Block title={t.agendas.whatFamilySees}>
      <SegmentedControl<Detail>
        mode="pressed"
        label={t.agendas.whatFamilySees}
        value={value.detail}
        items={[
          { id: 'full', label: t.agendas.everythingOption },
          { id: 'busyOnly', label: t.agendas.onlyBusyOption },
        ]}
        onChange={(detail) => onChange({ detail })}
      />
      <p className="cal-note">{value.detail === 'full' ? t.agendas.everythingHint : t.agendas.onlyBusyHint}</p>
    </Block>
  </>
);

interface GateProps {
  readonly title: string;
  readonly onBack: () => void;
  readonly children: (context: FamilyContext, connections: Connections) => ReactNode;
}

/** Waits for the family and for what is connected. A dependent has nothing to see here (RN-TAR-AGENDA-001). */
export function AgendasGate({ title, onBack, children }: GateProps) {
  const context = useFamilyContext();
  const connections = useConnections(context.data);
  if (context.data && !context.data.isAdult) return <Navigate to="/calendar" replace />;
  if (context.data && connections.data) return children(context.data, connections.data);
  const failed = context.isLoadingError || connections.isLoadingError || (context.isSuccess && !context.isFetching && !context.data);
  return (
    <FormShell title={title} onBack={onBack}>
      {isWaitingForNetwork(context) || (context.data && isWaitingForNetwork(connections)) ? (
        <EmptyState role="status" title={t.data.offlineAction} />
      ) : failed ? (
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button onClick={() => void (context.data ? connections.refetch() : context.refetch())}>{t.common.retry}</Button>} />
      ) : (
        <SkeletonList label={t.agendas.loading} chip={false} />
      )}
    </FormShell>
  );
}
