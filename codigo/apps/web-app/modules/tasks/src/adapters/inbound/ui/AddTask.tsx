import { ListItemContent, ListItemIcon, Sheet, listItemClass } from '@mfp/ui';
import { Link } from 'react-router';
import { Glyph, ICON, taskIcon } from './icons.tsx';
import { t } from './texts.ts';

export const newTaskPath = (type: 'routine' | 'chore', title = '') => `/tasks/new?${new URLSearchParams({ type, ...(title ? { title } : {}) })}`;

/** Routine or chore, with what sets them apart (prototype QuadroTarefas, state adicionar). */
export function AddTask({ onClose }: { readonly onClose: () => void }) {
  const kinds = [
    ['routine', ICON.repeat, t.planner.routineKind, t.tasks.routineExplain],
    ['chore', taskIcon('cleaning'), t.planner.choreKind, t.tasks.choreExplain],
  ] as const;
  const row = (to: string, icon: string, title: string, explain: string) => (
    <li key={to}>
      <Link to={to} className={listItemClass()}>
        <ListItemContent
          chevron
          title={title}
          meta={explain}
          leading={
            <ListItemIcon>
              <Glyph d={icon} />
            </ListItemIcon>
          }
        />
      </Link>
    </li>
  );
  return (
    <Sheet open title={t.tasks.addTask} closeLabel={t.common.close} onClose={onClose}>
      <ul className="mfp-list">
        {kinds.map(([type, icon, title, explain]) => row(newTaskPath(type), icon, title, explain))}
      </ul>
    </Sheet>
  );
}
