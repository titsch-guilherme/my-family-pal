import { ListItemContent, ListItemIcon, Sheet, listItemClass } from '@mfp/ui';
import { Link } from 'react-router';
import { BOX_PATH } from './AddTask.tsx';
import { Glyph, ICON } from './icons.tsx';
import { t } from './texts.ts';

/** What else there is besides the board (prototype QuadroTarefas, state menu). */
export function BoardMenu({ onClose }: { readonly onClose: () => void }) {
  const rows = [
    [BOX_PATH, ICON.box, t.taskBox.title, t.tasks.boxMenuHint],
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
