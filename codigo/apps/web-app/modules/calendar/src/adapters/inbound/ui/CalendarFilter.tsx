// What shows on this device (prototype Calendario, states filtro, filtrado and camadas; RF-TAR-CALENDARIO-004 and -006).

import { Button, Checkbox, Chip, Sheet } from '@mfp/ui';
import { useId, useState, type ReactNode } from 'react';
import type { FamilyContext } from '../../../domain/calendar.ts';
import { EVERYTHING, toggled, type CalendarFilter, type Layer } from '../../../domain/filter.ts';
import { listText } from './format.ts';
import { Glyph, ICON } from './icons.tsx';
import { t } from './texts.ts';
import { nameWithYou } from './view.ts';

interface FilterProps {
  readonly context: FamilyContext;
  readonly filter: CalendarFilter;
  readonly onFilter: (filter: CalendarFilter) => void;
}

/** Says that members are off and offers to turn them on again. Who left the family does not count. */
export function FilterChip({ context: { members }, filter, onFilter, onOpen }: FilterProps & { readonly onOpen: () => void }) {
  const on = members.filter((m) => !filter.hiddenMemberIds.includes(m.memberId));
  if (on.length === members.length) return null;
  return (
    <div className="cal-chips" role="group" aria-label={t.planner.filterOn}>
      <Chip selected icon={<Glyph d={ICON.filter} />} onClick={onOpen}>
        {on.length > 0 ? t.planner.filterOnly(listText(on.map((m) => m.displayName))) : t.planner.filterOn}
      </Chip>
      <Button variant="text" size="sm" onClick={() => onFilter({ ...filter, hiddenMemberIds: [] })}>
        {t.planner.clearFilters}
      </Button>
    </div>
  );
}

function Group({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  const id = useId();
  return (
    <div className="cal-group" role="group" aria-labelledby={id}>
      <p className="cal-dayhead" id={id}>
        {title}
      </p>
      <div className="cal-checks">{children}</div>
    </div>
  );
}

const LAYER_TEXTS: Readonly<Record<Layer, () => readonly [string, string]>> = {
  chores: () => [t.calendar.chores, t.calendar.choresHint],
  meals: () => [t.calendar.meals, t.calendar.mealsHint],
  workouts: () => [t.nav.workoutsSection, t.calendar.workoutsHint],
};

export function FilterSheet({ context, filter, layers, onFilter, onClose }: FilterProps & { readonly layers: ReadonlyArray<Layer>; readonly onClose: () => void }) {
  const [draft, setDraft] = useState(filter);
  const apply = (next: CalendarFilter) => {
    onFilter(next);
    onClose();
  };
  return (
    <Sheet
      open
      unsaved={false}
      title={t.calendar.filterTitle}
      closeLabel={t.common.close}
      onClose={onClose}
    >
      <p className="cal-note">{t.calendar.filterNote}</p>
      <Group title={t.planner.members}>
        {context.members.map(({ memberId }) => (
          <Checkbox key={memberId} label={nameWithYou(context, memberId)} checked={!draft.hiddenMemberIds.includes(memberId)} onChange={() => setDraft({ ...draft, hiddenMemberIds: toggled(draft.hiddenMemberIds, memberId) })} />
        ))}
      </Group>
      <Group title={t.calendar.alsoShow}>
        {layers.map((layer) => {
          const [label, hint] = LAYER_TEXTS[layer]();
          return <Checkbox key={layer} label={label} description={hint} checked={draft.layers.includes(layer)} onChange={() => setDraft({ ...draft, layers: toggled(draft.layers, layer) })} />;
        })}
      </Group>
      {/* At the end of the list, as in the approved prototype. */}
      <div className="mfp-sheet__actions">
        <Button onClick={() => apply(draft)}>{t.calendar.show}</Button>
        <Button variant="text" onClick={() => apply(EVERYTHING)}>
          {t.planner.clearFilters}
        </Button>
      </div>
    </Sheet>
  );
}
