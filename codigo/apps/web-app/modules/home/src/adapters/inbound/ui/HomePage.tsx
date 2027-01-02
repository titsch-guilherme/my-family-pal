// Início (07-inicio, approved prototype 05-design/telas/3-aprovado/inicio/InicioPainel): greeting, the day of whoever is
// using the app, the guide of a new family, the notice stack, then the widgets of today, of the streak and of the week,
// the shortcuts and the assistant, in this reading order at every size (RN-INI-PAINEL-002). Each widget loads or fails on
// its own (RN-INI-PAINEL-011).

import {
  ASSISTIVE_ONLY,
  Avatar,
  Banner,
  Button,
  DataStatus,
  EmptyState,
  formatDataTime,
  IconButton,
  isWaitingForNetwork,
  refetchSucceeded,
  TopBar,
  useOnlineStatus,
  useScreenRefresh,
  useSnackbar,
  useWindowSizeClass,
  WidgetCelebration,
  WidgetGrid,
  widgetRowClass,
} from '@mfp/ui';
import { publishWorkoutInProgress, routes, TO_ASSISTANT_FIELD, updateMemberPreferences, type ShortcutOption } from '@mfp/web-navigation';
import { useMainNavigation } from '@mfp/web-navigation/react';
import { browserSeenStore, pendingPages, TOUR } from '@mfp/web-onboarding';
import type { UseQueryResult } from '@tanstack/react-query';
import { Fragment, useCallback, useEffect, useMemo, useState, type MouseEvent, type ReactNode } from 'react';
import { useOptionalSession } from '@mfp/web-auth/react';
import { Link, Navigate } from 'react-router';
import { localDate } from '../../../domain/calendar.ts';
import { firstName, greetingPeriod } from '../../../domain/greeting.ts';
import type { Notice } from '../../../domain/notices.ts';
import { bestStreak, celebratesNow, todayOf, diaryIsEmpty, diaryRings, familyWeek, goalWidget, menuWeek, panelOrder, todayMenu, todayWorkouts, trainingWeek, type DayProgress, type PanelSlot } from '../../../domain/panel.ts';
import { useCelebrationStore } from '../../../di/home-dependencies.tsx';
import { celebrationText, longDate, weekRange } from './format.ts';
import { DependentHome } from './DependentHome.tsx';
import { GuideCard } from './GuideCard.tsx';
import { useHomeData, useNow, type HomeData, type HomeLaunched } from './home-state.ts';
import { Glyph, ICON } from './icons.tsx';
import { DiaryWidget, EnergyWidget, FullDayWidget, GoalsWidget, MenuWeekWidget, StreakWidget, TodayMenuWidget, TodayWorkoutWidget, TrainingWeekWidget, WidgetError, WidgetSkeleton } from './PanelWidgets.tsx';
import { t } from './texts.ts';
import './home.css';

function shortcutLabel(s: ShortcutOption): string {
  if (s.section) {
    const sections: Record<string, string> = {
      menu: t.nav.menuSection,
      diary: t.nav.diary,
      recipes: t.nav.recipes,
      foods: t.nav.foods,
      workouts: t.nav.workoutsSection,
      goals: t.nav.goals,
      measurements: t.nav.measurements,
    };
    return sections[s.section] ?? s.section;
  }
  const destinations: Record<string, string> = {
    nutrition: t.nav.menu,
    health: t.nav.workouts,
    assistant: t.nav.assistant,
    family: t.nav.family,
    tasks: t.tasks.title,
    calendar: t.calendar.title,
  };
  return destinations[s.destination] ?? s.destination;
}

const SHORTCUT_ICON: Readonly<Record<string, string>> = ICON;
const ACCENT: Record<string, string> = { nutrition: 'alimentacao', health: 'saude', assistant: 'assistente' };
/** The card's error in its own place, with "Tentar de novo" (RF-INI-RESUMO-007 C01). */
function CardError(props: { readonly text: string; readonly query: UseQueryResult<unknown> }) {
  return (
    <Banner tone="danger" role="alert" actions={<Button variant="text" size="sm" onClick={() => void props.query.refetch()}>{t.common.retry}</Button>}>
      {props.text}
    </Banner>
  );
}

/**
 * The top of the notice stack. Its action opens a screen that changes family data (generate or approve the menu): offline
 * it does not open, it says why (RF-INI-RESUMO-007 C04). "Dispensar" is the member's preference and works offline.
 */
function NoticeCard(props: { readonly notices: readonly Notice[]; readonly online: boolean; readonly onOffline: () => void }) {
  const top = props.notices[0]!;
  const dismiss = () => updateMemberPreferences({ dismissNotice: top.key });
  const view =
    top.kind === 'mcp-request'
      ? { title: t.home.noticeMcpRequest(top.request.name), action: t.home.noticeMcpRequestAction, to: routes.assistant.mcp(), familyData: false }
      : top.kind === 'failed-invite'
        ? { title: t.home.noticeFailedInvite(top.invite.invitedName), action: t.home.noticeFailedInviteAction, to: routes.family.member(top.invite.targetMemberId), familyData: false }
        : top.kind === 'draft-menu'
          ? { title: t.home.noticeDraftMenu, action: t.home.noticeDraftMenuAction, to: routes.menu.week(top.weekStart), familyData: true }
          : { title: t.home.noticeNoMenu, action: t.home.noticeNoMenuAction, to: routes.menu.week(top.weekStart), familyData: true };
  const overline =
    props.notices.length > 1 ? t.home.noticePosition(1, props.notices.length) : top.kind === 'failed-invite' || top.kind === 'mcp-request' ? '' : t.home.noticeMenuWeek(weekRange(top.weekStart));
  return (
    <section className={`mfp-card mfp-card--brand ${widgetRowClass}`} aria-labelledby="ini-notice-title">
      {overline ? <p className="mfp-card__overline">{overline}</p> : null}
      <p className="mfp-card__title mfp-card__title--display" id="ini-notice-title">
        {view.title}
      </p>
      <div className="mfp-card__actions">
        <Link
          to={view.to}
          className="mfp-button mfp-button--secondary"
          onClick={(event) => {
            if (view.familyData && !props.online) {
              event.preventDefault();
              props.onOffline();
            }
          }}
        >
          {view.action}
        </Link>
        <button type="button" className="mfp-button mfp-button--text ini-on-brand" onClick={dismiss}>
          {t.home.dismiss}
        </button>
      </div>
    </section>
  );
}

type Source = UseQueryResult<unknown>;

/** What a widget shows out of its sources: the content, its error (with a retry of what failed) or its space. */
function fromSources(sources: readonly Source[], skeleton: ReactNode, error: (retry: () => void) => ReactNode, content: () => ReactNode): ReactNode {
  const failed = sources.filter((q) => q.isLoadingError);
  if (failed.length) return error(() => failed.forEach((q) => void q.refetch()));
  return sources.some((q) => q.data === undefined) ? skeleton : content();
}

/** True while the day just completed is being celebrated: once a day on this device (RF-INI-PAINEL-007 C04). */
function useCelebration(memberId: string, today: string, day: DayProgress | undefined): boolean {
  const store = useCelebrationStore();
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    if (!celebratesNow(day, today, store.last(memberId))) return;
    store.celebrated(memberId, today);
    setShown(today);
  }, [store, memberId, today, day]);
  return day?.complete === true && shown === today;
}

/** The widgets of today, of the streak and of the week, in the fixed order of RN-INI-PAINEL-002. */
function Panel({ data, launched, now, onGenerate }: { readonly data: HomeData; readonly launched: HomeLaunched; readonly now: Date; readonly onGenerate: (event: MouseEvent) => void }) {
  const { places, streak, dayHealth } = data;
  const { members, menus, nutrition, health, earlier } = data.queries;
  const me = data.me!;
  const shown = data.members ?? [];
  const today = localDate(now);
  const training = dayHealth?.members.find((m) => m.memberId === me);
  const daySources: readonly Source[] = [nutrition, ...(launched.workouts ? [health] : [])];
  const day = useMemo(() => todayOf(me, nutrition.data, launched.workouts ? health.data : 'hidden'), [me, nutrition.data, launched.workouts, health.data]);
  const celebrate = useCelebration(me, today, nutrition.data?.date === today && streak ? day : undefined);

  // The record is the member's preference and only grows (INI-P-21).
  const record = streak ? bestStreak(data.bestStreak, streak) : 0;
  useEffect(() => {
    if (record > (data.bestStreak ?? 0)) updateMemberPreferences({ homeBestStreak: record });
  }, [record, data.bestStreak]);

  const rect = <WidgetSkeleton kind="rect" />;
  const square = <WidgetSkeleton kind="square" />;
  const slots: Record<PanelSlot, () => ReactNode> = {
    diary: () =>
      fromSources([members, nutrition], rect, (retry) => <WidgetError format="rect" title={t.home.widgetDiary} text={t.home.diaryLoadError} onRetry={retry} />, () => (
        // Without Health the ticks are not known: the rings show, without them.
        <DiaryWidget rings={diaryRings(shown, nutrition.data!, !launched.workouts ? undefined : (health.data ?? null))} empty={diaryIsEmpty(nutrition.data!)} places={places} />
      )),
    menuToday: () =>
      fromSources([menus], rect, (retry) => <WidgetError format="rect" title={t.home.widgetMenuToday} text={t.home.mealLoadError} onRetry={retry} />, () => (
        <TodayMenuWidget menu={todayMenu(menus.data!, now)} onGenerate={onGenerate} />
      )),
    workoutToday: () =>
      fromSources([members, health], rect, (retry) => <WidgetError format="rect" title={t.nav.workoutsSection} text={t.home.workoutsLoadError} onRetry={retry} />, () => (
        <TodayWorkoutWidget workouts={todayWorkouts(shown, health.data!, me)} places={places} />
      )),
    celebration: () =>
      celebrate && streak ? <WidgetCelebration title={t.home.celebrateTitle}>{celebrationText(streak.days, training?.days.find((d) => d.date === today)?.workoutRequired === true)}</WidgetCelebration> : null,
    fullDay: () =>
      fromSources(daySources, square, (retry) => <WidgetError format="circle" text={t.home.fullDayLoadError} onRetry={retry} />, () => <FullDayWidget day={day!} training={training?.today.state === 'in_progress'} />),
    streak: () =>
      fromSources([members, ...daySources, ...(earlier.isLoadingError ? [earlier] : [])], square, (retry) => <WidgetError format="circle" text={t.home.streakLoadError} onRetry={retry} />, () =>
        streak ? <StreakWidget streak={streak} best={record} familyDays={familyWeek(shown, nutrition.data!, dayHealth, now)} /> : square,
      ),
    menuWeek: () =>
      fromSources([menus, nutrition], rect, (retry) => <WidgetError format="rect" title={t.home.widgetMenuWeek} text={t.home.mealLoadError} onRetry={retry} />, () => (
        <MenuWeekWidget week={menuWeek(menus.data!, nutrition.data!, me, now)} onGenerate={onGenerate} />
      )),
    // The error of today's workout already speaks for both widgets of Workouts, as the prototype draws it.
    workoutWeek: () => fromSources([members, health], square, () => null, () => <TrainingWeekWidget week={trainingWeek(shown, health.data!, now)} today={today} places={places} />),
    goals: () =>
      fromSources([members, health], square, (retry) => <WidgetError format="circle" text={t.home.goalsLoadError} onRetry={retry} />, () => <GoalsWidget goal={goalWidget(shown, health.data!, me)} places={places} />),
  };
  return panelOrder(launched).map((slot) => <Fragment key={slot}>{slots[slot]()}</Fragment>);
}

export function HomePage() {
  const now = useNow();
  const navigation = useMainNavigation();
  const launchedHere = useMemo((): HomeLaunched => {
    const ids = navigation?.launched;
    const sections = navigation?.sections;
    const on = (destination: string, section: string) => (!ids || ids.includes(destination as never)) && (!sections || sections.includes(`${destination}/${section}`));
    return {
      assistant: !ids || ids.includes('assistant'),
      diary: on('nutrition', 'diary'),
      menu: on('nutrition', 'menu'),
      recipes: on('nutrition', 'recipes'),
      workouts: on('health', 'workouts'),
      goals: on('health', 'goals'),
    };
  }, [navigation?.launched, navigation?.sections]);
  const tourPending = useMemo(() => pendingPages(TOUR, navigation?.launched ?? [], browserSeenStore.read()).length > 0, [navigation?.launched]);
  const data = useHomeData(now, launchedHere, tourPending);
  const { launched } = data;
  const online = useOnlineStatus();
  // The module tour waits for this answer: it opens neither before there is a family (RN-ONB-MODULOS-001) nor over a
  // workout in progress (RN-ONB-MODULOS-002). Said once the service answers, or once it is known that it will not come.
  const { trainingNow } = data;
  useEffect(() => {
    publishWorkoutInProgress(trainingNow);
    return () => publishWorkoutInProgress(null);
  }, [trainingNow]);
  const snackbar = useSnackbar();
  // "Atualizar" shows from medium (the prototype's TopBar); on the phone it stays for screen readers and the keyboard.
  const wide = useWindowSizeClass() !== 'compact';

  const loaded = data.all.filter((q) => q.data !== undefined);
  const savedAt = loaded.length ? Math.max(...loaded.map((q) => q.dataUpdatedAt)) : 0;
  const time = savedAt ? formatDataTime(savedAt) : '';
  const refetch = useCallback(async () => refetchSucceeded(await Promise.all(data.all.map((q) => (q.isEnabled === false ? undefined : q.refetch())))), [data.all]);
  const onOffline = useCallback(() => snackbar({ text: t.data.offlinePull(time) }), [snackbar, time]);
  const { refresh, refreshing, announcement, failed } = useScreenRefresh({ refetch, online, onOffline, doneText: t.data.refreshed, failedText: t.data.refreshFailedShowing(time) });
  const offlineAction = useCallback(() => snackbar({ text: t.data.offlineAction }), [snackbar]);
  // Generating a menu changes family data: offline it does not open, it says why (RF-INI-RESUMO-007 C04).
  const onGenerate = useCallback(
    (event: MouseEvent) => {
      if (online) return;
      event.preventDefault();
      offlineAction();
    },
    [online, offlineAction],
  );

  // While GetMyContext loads, the name the session already has (the greeting shows from the first frame, as in the
  // prototype's "carregando" state).
  const session = useOptionalSession();
  const { context, menus, invites, nutrition } = data.queries;
  const name = firstName(context.data?.displayName ?? session.session?.user.name ?? '');
  const period = greetingPeriod(now);
  const greeting = name ? (period === 'morning' ? t.home.greetingMorning(name) : period === 'afternoon' ? t.home.greetingAfternoon(name) : t.home.greetingEvening(name)) : '';
  // Opened or reloaded offline: nothing is kept between reloads (RN-APP-DADOS-002), so the first read waits for the
  // network; the screen says so instead of loading forever (RN-APP-DADOS-004, CMP-005 of cr01).
  // A refresh that fails keeps the widgets it had, with the banner (CMP-003 of cr01): a widget shows its error only when
  // the first read failed (`isLoadingError`, not `isError`).
  const waitingForNetwork = isWaitingForNetwork(context);
  const firstLoad = (context.isPending || data.noFamilyYet) && !waitingForNetwork;
  const background = data.all.some((q) => q.isFetching && q.data !== undefined);
  const shortcuts = navigation?.shortcuts ?? [];

  // Out of any family (left it, or removed): the same way out as the Family screen.
  if (data.outOfFamily) return <Navigate to={routes.family.create()} replace />;

  return (
    <>
      <TopBar
        large
        overline={data.dependent ? t.create.hello(name) : longDate(now)}
        title={data.dependent ? t.nav.home : greeting || t.nav.home}
        actions={
          <>
            <IconButton label={t.data.refresh} className={wide ? undefined : ASSISTIVE_ONLY} aria-disabled={refreshing || undefined} onClick={() => void refresh()}>
              <Glyph d={ICON.refresh} />
            </IconButton>
            {name ? (
              <Link to={routes.account.profile()} className="ini-avatar-link" aria-label={t.profile.title}>
                <Avatar name={name} size="sm" />
              </Link>
            ) : null}
          </>
        }
      />
      <div className="mfp-screen__body ini-body">
        <DataStatus
          refreshing={refreshing || background}
          offlineText={!savedAt ? undefined : !online ? t.data.offlineShowing(time) : failed ? t.data.refreshFailedShowing(time) : undefined}
          refreshingLabel={t.data.refreshing}
          announcement={announcement}
        />
        {firstLoad ? (
          <WidgetGrid aria-busy="true" aria-label={t.home.loading}>
            <WidgetSkeleton kind="energy" />
            <WidgetSkeleton kind="rect" />
            <WidgetSkeleton kind="rect" />
            <WidgetSkeleton kind="rect" />
            <WidgetSkeleton kind="square" />
            <WidgetSkeleton kind="square" />
          </WidgetGrid>
        ) : waitingForNetwork ? (
          <EmptyState role="status" title={t.data.offlineAction} />
        ) : context.isLoadingError ? (
          <CardError text={t.common.loadError} query={context} />
        ) : data.dependent ? (
          <DependentHome data={data} launched={launchedHere} now={now} />
        ) : (
          <WidgetGrid>
            {data.familyId && launched.diary && !nutrition.isLoadingError ? (
              nutrition.data ? <EnergyWidget me={data.me!} nutrition={nutrition.data} /> : <WidgetSkeleton kind="energy" />
            ) : null}
            {data.guide ? <GuideCard tabs={data.guide} /> : null}
            {/* RF-INI-RESUMO-002 */}
            {menus.isLoadingError || invites.isLoadingError ? (
              <div className={widgetRowClass}>
                <CardError text={t.home.noticesLoadError} query={menus.isLoadingError ? menus : invites} />
              </div>
            ) : data.notices?.length ? (
              <NoticeCard notices={data.notices} online={online} onOffline={offlineAction} />
            ) : null}
            {data.familyId ? <Panel data={data} launched={launched} now={now} onGenerate={onGenerate} /> : null}

            {/* RF-INI-ATALHO-001 */}
            {shortcuts.length ? (
              <section className={widgetRowClass} aria-labelledby="ini-shortcuts-title">
                <h2 className="mfp-text-title ini-shortcuts-title" id="ini-shortcuts-title">
                  {t.home.shortcutsTitle}
                </h2>
                <div className="ini-shortcuts">
                  {shortcuts.map((s) => (
                    <Link key={s.id} className="mfp-card ini-shortcut" to={s.to}>
                      <span className={`mfp-list-item__icon${ACCENT[s.destination] ? ` mfp-list-item__icon--${ACCENT[s.destination]}` : ''}`} aria-hidden="true">
                        <Glyph d={SHORTCUT_ICON[s.section ?? ''] ?? SHORTCUT_ICON[s.destination] ?? ICON.family} />
                      </span>
                      <span className="mfp-card__title">{shortcutLabel(s)}</span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            {/* RF-INI-RESUMO-005 and -006: the assistant entry only when the Assistant is launched here */}
            {launched.assistant ? (
              <div className={`mfp-composer mfp-composer--entry ini-composer ${widgetRowClass}`}>
                <Link className="mfp-composer__bar" to={routes.assistant.root()} state={TO_ASSISTANT_FIELD}>
                  <svg className="mfp-composer__spark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={ICON.assistant} />
                  </svg>
                  <span className="mfp-composer__placeholder">{t.home.assistantEntry}</span>
                  <span className="mfp-icon-button mfp-icon-button--filled" aria-hidden="true">
                    <Glyph d="M12 19V5M6 11l6-6 6 6" />
                  </span>
                </Link>
              </div>
            ) : null}
          </WidgetGrid>
        )}
      </div>
    </>
  );
}
