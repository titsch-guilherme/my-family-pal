// Today's and tomorrow's meals of the family menu (prototype Cardapio, state hoje; RF-ALI-CARDAPIO-011). Read only:
// adjusting is in the week. Tomorrow may be in the next week's menu.

import { Badge, Banner, Button, EmptyState, Screen } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import { Fragment } from 'react';
import { useNavigate } from 'react-router';
import { addDays, mealsOf, mondayOf } from '../../../domain/menu.ts';
import { weekdayInText } from './format.ts';
import { CalendarIcon } from './icons.tsx';
import { Loading, MenuBar } from './MenuBar.tsx';
import { FamilyMealCard } from './menu-view.tsx';
import { t } from './texts.ts';
import { useMenuContext, useWeeklyMenu } from './use-menu.ts';
import { useToday } from './use-today.ts';

export function TodayPage() {
  const navigate = useNavigate();
  const context = useMenuContext();
  const { today } = useToday(true);
  const tomorrow = addDays(today, 1);
  const thisWeek = useWeeklyMenu(context.data, mondayOf(today));
  const nextWeek = useWeeklyMenu(context.data, mondayOf(tomorrow));
  const topBar = <MenuBar title={t.nutrition.today} back={routes.menu.root()} />;

  // Without the context the menus are not read at all, and stay pending (DIV-2802).
  if (context.isPending || (!!context.data && (thisWeek.isPending || nextWeek.isPending))) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <Loading shape="day" />
      </Screen>
    );
  }
  // What was already read stays on screen when reading it again fails.
  if (!context.data || (thisWeek.isError && !thisWeek.data)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState role="alert" tone="danger" title={t.common.loadError} actions={<Button variant="outline" onClick={() => void (context.data ? thisWeek.refetch() : context.refetch())}>{t.common.retry}</Button>} />
      </Screen>
    );
  }
  const ctx = context.data;
  // On a Sunday tomorrow is in the next menu, which may fail alone: today stays, and tomorrow says so (DIV-2802).
  const unread = mondayOf(tomorrow) !== mondayOf(today) && nextWeek.isError && !nextWeek.data;
  const groups = [
    { date: today, when: t.nutrition.today, meals: mealsOf(thisWeek.data, today) },
    { date: tomorrow, when: t.nutrition.tomorrow, meals: mealsOf(mondayOf(tomorrow) === mondayOf(today) ? thisWeek.data : nextWeek.data, tomorrow) },
  ];
  if (!unread && groups.every((g) => g.meals.length === 0)) {
    return (
      <Screen centered gap={4} topBar={topBar}>
        <EmptyState tone="alimentacao" illustration={<CalendarIcon />} title={t.menu.noMenuToday} actions={<Button onClick={() => void navigate(routes.menu.root())}>{t.menu.openWeek}</Button>} />
      </Screen>
    );
  }
  return (
    <Screen centered gap={4} topBar={topBar}>
      {thisWeek.data?.status === 'draft' ? (
        // RF-ALI-CARDAPIO-011 C02: a draft menu shows with its seal.
        <p>
          <Badge tone="warning">{t.menu.statusDraft}</Badge>
        </p>
      ) : null}
      {/* Labels and cards are items of the page itself (prototype Cardapio, `hoje`). */}
      {groups.map((g) => (
        <Fragment key={g.date}>
          <p className="mfp-nutri-group">{`${g.when}, ${weekdayInText(g.date)} ${Number(g.date.slice(8))}`}</p>
          {unread && g.date === tomorrow ? (
            <Banner tone="danger" role="alert" actions={<Button variant="text" busy={nextWeek.isFetching} onClick={() => void nextWeek.refetch()}>{t.common.retry}</Button>}>
              {t.common.loadError}
            </Banner>
          ) : g.meals.length === 0 ? (
            <p className="mfp-nutri-note">{t.menu.noMealsDay}</p>
          ) : (
            g.meals.map((m) => <FamilyMealCard key={`${m.date}:${m.meal}`} meal={m} context={ctx} adjustTo={ctx.canEdit ? `${routes.menu.root()}/meal?week=${mondayOf(m.date)}&date=${m.date}&meal=${m.meal}` : undefined} />)
          )}
        </Fragment>
      ))}
    </Screen>
  );
}
