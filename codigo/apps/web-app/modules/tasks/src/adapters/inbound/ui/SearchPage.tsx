// Search of a task by its name or description (prototype QuadroTarefas, states busca and buscaVazia; RF-TAR-QUADRO-004).

import { ActionDock, Button, EmptyState, Field, ListItemContent, ListItemIcon, Screen, SkeletonList, TopBar, iconButtonClass, isWaitingForNetwork, listItemClass } from '@mfp/ui';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { addDays, inReach, type BoardContext } from '../../../domain/board.ts';
import { SEARCH_MAX, SEARCH_MIN, type FoundTask } from '../../../domain/search.ts';
import { newTaskPath } from './AddTask.tsx';
import { listText, shortDate } from './format.ts';
import { Glyph, ICON, taskIcon } from './icons.tsx';
import './tasks.css';
import { t } from './texts.ts';
import { useBoardContext, useTaskSearch, useToday } from './use-board.ts';
import { nameOf } from './view.ts';

const whenText = (date: string, today: string): string => {
  // Left from an earlier day: it is the one to do, not a next one.
  if (date < today) return t.tasks.pendingSince(shortDate(date));
  return t.tasks.nextOn(date === today ? t.datePicker.today.toLowerCase() : date === addDays(today, 1) ? t.nutrition.tomorrow.toLowerCase() : shortDate(date));
};

const factsOf = (context: BoardContext, { type, assignment, nextDate }: FoundTask, today: string): string => {
  const names = assignment.kind === 'open' ? '' : listText(assignment.memberIds.map((id) => nameOf(context, id)).filter(Boolean));
  return [
    type === 'routine' ? t.planner.routineKind : assignment.kind === 'open' ? t.tasks.openChore : t.planner.choreKind,
    names && (assignment.kind === 'rotation' ? t.tasks.rotationOf(names) : names),
    nextDate && whenText(nextDate, today),
  ]
    .filter(Boolean)
    .join(' · ');
};

function Found({ context, task, today }: { readonly context: BoardContext; readonly task: FoundTask; readonly today: string }) {
  const { occurrenceKey, nextDate } = task;
  const row = {
    title: task.title,
    meta: factsOf(context, task, today),
    leading: (
      <ListItemIcon>
        <Glyph d={taskIcon(task.icon, task.type)} />
      </ListItemIcon>
    ),
  };
  // Nothing left to come, or further than the board goes: there is no day to open.
  if (!occurrenceKey || (nextDate && nextDate > today && !inReach(nextDate, today))) {
    return (
      <div className={listItemClass()}>
        <ListItemContent {...row} />
      </div>
    );
  }
  const to = new URLSearchParams({ ...(nextDate && nextDate > today ? { date: nextDate } : {}), task: occurrenceKey });
  return (
    <Link to={`/tasks?${to}`} className={listItemClass()}>
      <ListItemContent {...row} chevron />
    </Link>
  );
}

export function SearchPage() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  // The address follows the field, never the other way around: it changes later, and would take back what was just typed.
  const [text, setText] = useState(() => params.get('q') ?? '');
  const type = (typed: string) => {
    setText(typed);
    setParams(typed ? { q: typed } : {}, { replace: true });
  };
  const context = useBoardContext();
  const { found, asked } = useTaskSearch(context.data, text, today);
  const retry = () => void Promise.all([context.refetch(), ...(context.data ? [found.refetch()] : [])]);

  const results = () => {
    if (asked.length < SEARCH_MIN) return null;
    if (context.data && found.data) {
      if (found.data.length === 0) {
        return (
          <EmptyState role="status" illustration={<Glyph d={ICON.search} />} title={t.tasks.searchEmpty}
            {...(context.data.isAdult
              ? { body: t.tasks.searchCreateBody(asked) }
              : {})}
          />
        );
      }
      const family = context.data;
      return (
        <ul className="mfp-list" aria-label={t.tasks.search}>
          {found.data.map((task) => (
            <li key={task.seriesId}>
              <Found context={family} task={task} today={today} />
            </li>
          ))}
        </ul>
      );
    }
    if (isWaitingForNetwork(context) || (context.data && isWaitingForNetwork(found))) return <EmptyState role="status" title={t.data.offlineAction} />;
    if (context.isLoadingError || found.isLoadingError || (context.isSuccess && !context.isFetching && !context.data)) {
      return <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button onClick={retry}>{t.common.retry}</Button>} />;
    }
    return <SkeletonList label={t.tasks.loading} chip={false} />;
  };

  return (
    <Screen
      centered
      gap={4}
      dock={
        asked.length >= SEARCH_MIN && context.data?.isAdult && found.data?.length === 0 ? (
          <ActionDock>
            <Link to={newTaskPath('chore', asked)} className="mfp-button mfp-button--primary mfp-button--lg">
              {t.tasks.searchCreate(asked)}
            </Link>
          </ActionDock>
        ) : undefined
      }
      topBar={
        <TopBar
          title={t.tasks.search}
          navigation={
            <Link to="/tasks" className={iconButtonClass('outline')} aria-label={t.common.back}>
              <Glyph d={ICON.back} />
            </Link>
          }
        />
      }
    >
      <Field
        type="search"
        label={t.addFood.search}
        placeholder={t.tasks.searchHint}
        leading={<Glyph d={ICON.search} />}
        maxLength={SEARCH_MAX}
        autoFocus
        value={text}
        onChange={(e) => type(e.target.value)}
      />
      {results()}
    </Screen>
  );
}
