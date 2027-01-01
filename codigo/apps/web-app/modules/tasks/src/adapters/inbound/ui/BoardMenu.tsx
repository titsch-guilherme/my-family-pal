import { ListItemContent, ListItemIcon, Sheet, listItemClass } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { Link } from 'react-router';
import { BOX_PATH } from './AddTask.tsx';
import { Glyph, ICON, rewardIcon } from './icons.tsx';
import { REQUESTS_PATH, REWARDS_PATH, STARS_PATH } from './star-parts.tsx';
import { t } from './texts.ts';

/** What else there is besides the board (prototype QuadroTarefas, state menu). */
export function BoardMenu({ requests, onClose }: { readonly requests: number; readonly onClose: () => void }) {
  const rows = [
    [STARS_PATH, ICON.star, t.stars.title, t.tasks.starsMenuHint],
    [requests > 0 ? REQUESTS_PATH : REWARDS_PATH, rewardIcon(null), t.rewards.title, requests === 0 ? undefined : requests === 1 ? t.tasks.requestsWaitingOne : t.tasks.requestsWaiting(requests)],
    [BOX_PATH, ICON.box, t.taskBox.title, t.tasks.boxMenuHint],
    [routes.calendar.reminders('tasks'), ICON.bell, t.reminders.title, undefined],
  ] as const;
  return (
    <Sheet open title={t.planner.moreOptions} closeLabel={t.common.close} onClose={onClose}>
      <ul className="mfp-list">
        {rows.map(([to, icon, title, meta]) => (
          <li key={title}>
            <Link to={to} className={listItemClass()}>
              <ListItemContent
                chevron
                title={title}
                meta={meta}
                leading={
                  <ListItemIcon>
                    <Glyph d={icon} />
                  </ListItemIcon>
                }
              />
            </Link>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
