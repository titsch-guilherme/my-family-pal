// Filter of the board (prototype QuadroTarefas, states filtro and filtrado; RF-TAR-QUADRO-003).

import { Button, Checkbox, Chip, Sheet } from '@mfp/ui';
import { useState } from 'react';
import type { BoardContext } from '../../../domain/board.ts';
import { NO_FILTER, toggled, type BoardFilter, type FilterKind } from '../../../domain/filter.ts';
import { listText } from './format.ts';
import { Glyph, ICON } from './icons.tsx';
import { t } from './texts.ts';
import { nameOf, nameWithYou } from './view.ts';

interface FilterProps {
  readonly context: BoardContext;
  /** Members with a group on the board: a dependent sees only their own. */
  readonly memberIds: ReadonlyArray<string>;
  readonly filter: BoardFilter;
  readonly onFilter: (filter: BoardFilter) => void;
}

/** Hidden members who left the family, or whom this person does not see, do not count as a filter in use. */
const hiddenIn = (filter: BoardFilter, memberIds: ReadonlyArray<string>) => filter.memberIds.filter((id) => memberIds.includes(id));

const filterText = (context: BoardContext, filter: BoardFilter, memberIds: ReadonlyArray<string>): string | null => {
  const { kinds } = filter;
  const hidden = hiddenIn(filter, memberIds);
  if (kinds.length === 0 && hidden.length === 0) return null;
  const has = (kind: FilterKind) => kinds.includes(kind);
  if (hidden.length === 0 && !has('pending') && !has('open')) return has('completed') ? (has('skipped') ? t.tasks.filterHides : t.tasks.filterHidesCompleted) : t.tasks.filterHidesSkipped;
  const shown = memberIds.filter((id) => !hidden.includes(id));
  return kinds.length === 0 && shown.length > 0 ? t.planner.filterOnly(listText(shown.map((id) => nameOf(context, id)))) : t.planner.filterOn;
};

/** Says that a filter is on and offers to clear it. */
export function FilterChip({ context, memberIds, filter, onFilter, onOpen }: FilterProps & { readonly onOpen: () => void }) {
  const text = filterText(context, filter, memberIds);
  if (!text) return null;
  return (
    <div className="tk-chips" role="group" aria-label={t.planner.filterOn}>
      <Chip selected icon={<Glyph d={ICON.filter} />} onClick={onOpen}>
        {text}
      </Chip>
      <Button variant="text" size="sm" onClick={() => onFilter(NO_FILTER)}>
        {t.planner.clearFilters}
      </Button>
    </div>
  );
}

export function FilterSheet({ context, memberIds, filter, onFilter, onClose }: FilterProps & { readonly onClose: () => void }) {
  const [draft, setDraft] = useState(filter);
  const apply = (next: BoardFilter) => {
    onFilter(next);
    onClose();
  };
  const kinds: ReadonlyArray<readonly [FilterKind, string]> = [
    ['completed', t.tasks.showCompleted],
    ['skipped', t.tasks.showSkipped],
    ['pending', t.tasks.pendingSection],
    ['open', t.tasks.openColumn],
  ];
  return (
    <Sheet
      open
      unsaved={false}
      title={t.tasks.filterTitle}
      onClose={onClose}
      closeLabel={t.common.close}
      actions={
        <>
          <Button onClick={() => apply(draft)}>{t.tasks.showTasks}</Button>
          <Button variant="text" onClick={() => apply(NO_FILTER)}>
            {t.planner.clearFilters}
          </Button>
        </>
      }
    >
      <p className="tk-note">{t.tasks.filterNote}</p>
      <div className="tk-checks">
        {kinds.map(([kind, label]) => (
          <Checkbox key={kind} label={label} checked={!draft.kinds.includes(kind)} onChange={() => setDraft({ ...draft, kinds: toggled(draft.kinds, kind) })} />
        ))}
      </div>
      {memberIds.length > 1 ? (
        <div className="tk-members" role="group" aria-labelledby="tk-filter-members">
          <p className="tk-dayhead" id="tk-filter-members">
            {t.planner.members}
          </p>
          <div className="tk-checks">
            {memberIds.map((id) => (
              <Checkbox key={id} label={nameWithYou(context, id)} checked={!draft.memberIds.includes(id)} onChange={() => setDraft({ ...draft, memberIds: toggled(draft.memberIds, id) })} />
            ))}
          </div>
        </div>
      ) : null}
    </Sheet>
  );
}
