// "Mais opções" of the calendar and the notice of a calendar that stopped (prototype Calendario, states menu, atualizado
// and conexaoComProblema; RF-TAR-AGENDA-004 and -005).

import { Banner, Button, ListItem, ListItemIcon, Sheet } from '@mfp/ui';
import { Link } from 'react-router';
import { agendasOn, oldestSync, problemToSolve, type Connections } from '../../../domain/agendas.ts';
import { localDate } from '../../../domain/dates.ts';
import { AGENDAS_PATH, Option, Rows } from './AgendaParts.tsx';
import { clockTime, momentText } from './format.ts';
import { Glyph, ICON, WARNING } from './icons.tsx';
import { REMINDERS_PATH } from './RemindersPage.tsx';
import { t } from './texts.ts';

const statusText = (connections: Connections | undefined, today: string): string | undefined => {
  const on = agendasOn(connections);
  if (on.length === 0) return undefined;
  const last = oldestSync(on);
  const count = on.length === 1 ? t.calendar.agendasStatusOne : t.calendar.agendasStatus(on.length);
  return last && localDate(new Date(last)) === today ? `${count} · ${t.calendar.agendasUpdatedAt(clockTime(last))}` : count;
};

interface MenuProps {
  readonly connections: Connections | undefined;
  readonly today: string;
  readonly onRefresh: () => void;
  readonly onClose: () => void;
}

export const MoreOptions = ({ connections, today, onRefresh, onClose }: MenuProps) => (
  <Sheet open unsaved={false} title={t.planner.moreOptions} closeLabel={t.common.close} onClose={onClose}>
    <Rows>
      <Option to={AGENDAS_PATH} icon={ICON.link} title={t.agendas.title} meta={statusText(connections, today)} />
      <Option to={REMINDERS_PATH} icon={ICON.bell} title={t.reminders.title} />
      <ListItem
        as="button"
        leading={
          <ListItemIcon>
            <Glyph d={ICON.refresh} />
          </ListItemIcon>
        }
        title={t.calendar.refreshNow}
        onClick={onRefresh}
      />
    </Rows>
  </Sheet>
);

/** Only for who connected it, who is the one that can solve it (RN-TAR-AGENDA-011). */
export function StaleAgenda({ connections, now }: { readonly connections: Connections; readonly now: Date }) {
  const agenda = problemToSolve(connections);
  if (!agenda) return null;
  const { name, lastSyncedAt, problem } = agenda;
  const reconnect = problem === 'reauthRequired';
  return (
    <Banner
      tone="warning"
      icon={WARNING}
      title={reconnect ? t.agendas.needsReconnect : lastSyncedAt ? undefined : t.agendas.notUpdatingTitle(name)}
      actions={
        <Link to={AGENDAS_PATH} className="mfp-button mfp-button--secondary mfp-button--sm">
          {t.calendar.openAgendas}
        </Link>
      }
    >
      {lastSyncedAt ? t.calendar.stale(name, momentText(lastSyncedAt, now)) : null}
    </Banner>
  );
}
