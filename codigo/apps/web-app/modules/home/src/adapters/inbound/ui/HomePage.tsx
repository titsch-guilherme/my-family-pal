// Início (07-inicio, approved prototype 05-design/telas/3-aprovado/inicio/Inicio): greeting, first steps, notice stack,
// next meal, next workout, shortcuts and the assistant entry, in this reading order (RN-INI-RESUMO-008). Each card asks
// its owning module and loads or fails on its own (RN-INI-RESUMO-007, -009).

import {
  ASSISTIVE_ONLY,
  Avatar,
  Badge,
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
} from '@mfp/ui';
import { routes, updateMemberPreferences, type ShortcutOption } from '@mfp/web-navigation';
import { useMainNavigation } from '@mfp/web-navigation/react';
import type { UseQueryResult } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { useOptionalSession } from '@mfp/web-auth/react';
import { Link } from 'react-router';
import { weekStartOf } from '../../../domain/calendar.ts';
import { firstName, greetingPeriod } from '../../../domain/greeting.ts';
import type { MealSlot } from '../../../domain/meals.ts';
import type { NextWorkout } from '../../../domain/next-workout.ts';
import type { Notice } from '../../../domain/notices.ts';
import type { FirstStepId } from '../../../domain/first-steps.ts';
import { useHomeData, useNow, type HomeLaunched } from './home-state.ts';
import { t } from './texts.ts';
import './home.css';

const locale = () => (typeof document !== 'undefined' && document.documentElement.lang) || 'pt-BR';

/** "Terça-feira, 8 de dezembro" in the app language and the device time zone (RN-INI-RESUMO-001). */
function longDate(now: Date): string {
  const text = new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "7 a 13 de dezembro" / "December 7 to 13": the menu week, with the menu module's catalog texts. */
function weekRange(weekStart: string): string {
  const start = new Date(`${weekStart}T12:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const month = (d: Date) => new Intl.DateTimeFormat(locale(), { month: 'long' }).format(d);
  const day = (d: Date) => String(d.getDate());
  return start.getMonth() === end.getMonth()
    ? t.menu.rangeSameMonth(day(start), day(end), month(end))
    : t.menu.rangeTwoMonths(day(start), month(start), day(end), month(end));
}

const MEAL_LABEL: Record<MealSlot, () => string> = {
  breakfast: () => t.nutrition.breakfast,
  lunch: () => t.nutrition.lunch,
  afternoon_snack: () => t.nutrition.afternoonSnack,
  dinner: () => t.nutrition.dinner,
  late_snack: () => t.nutrition.lateSnack,
};

function workoutWhen(w: NextWorkout): string {
  const d = w.day;
  const day = !d
    ? ''
    : d.kind === 'date'
      ? new Intl.DateTimeFormat(locale(), { weekday: 'long' }).format(d.date)
      : d.kind === 'today'
        ? t.nutrition.today
        : t.nutrition.tomorrow;
  const when = [day, w.time ?? ''].filter(Boolean).join(' ');
  return when ? t.workouts.nextWorkout(when) : t.workouts.nextWorkout('').replace(/ · $/, '');
}

const STEP: Record<FirstStepId, { readonly label: () => string; readonly to: () => string }> = {
  'add-members': { label: () => t.home.stepAddMembers, to: () => routes.family.root() },
  'first-recipe': { label: () => t.home.stepFirstRecipe, to: () => routes.recipes.create() },
  'first-workout': { label: () => t.home.stepFirstWorkout, to: () => routes.workouts.create() },
  'talk-to-assistant': { label: () => t.home.stepTalkToAssistant, to: () => routes.assistant.root() },
};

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
  };
  return destinations[s.destination] ?? s.destination;
}

const ACCENT: Record<string, string> = { nutrition: 'alimentacao', health: 'saude', assistant: 'assistente' };
const SHORTCUT_ICON: Record<string, string> = {
  nutrition: 'M7 3v8M4 3v5a3 3 0 0 0 3 3 3 3 0 0 0 3-3V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 7.5 0 1.7 1.5 2.5 3.5 2.5',
  health: 'M3 12h4l2-6 4 12 2-6h6',
  assistant: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  family: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 5.2a3.5 3.5 0 0 1 0 6.6',
  measurements: 'M4 17 17 4l3 3L7 20zM8 13l2 2M11 10l2 2M14 7l2 2',
};

const Glyph = ({ d }: { readonly d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** The card's error in its own place, with "Tentar de novo" (RF-INI-RESUMO-007 C01). */
function CardError(props: { readonly text: string; readonly query: UseQueryResult<unknown> }) {
  return (
    <Banner tone="danger" role="alert" actions={<Button variant="text" size="sm" onClick={() => void props.query.refetch()}>{t.common.retry}</Button>}>
      {props.text}
    </Banner>
  );
}

/** Space the size of the card while it loads for the first time (RF-INI-RESUMO-007 C05). */
const Placeholder = ({ kind }: { readonly kind: 'stack' | 'row' | 'entry' }) => <div className={`ini-skeleton ini-skeleton--${kind}`} aria-hidden="true" />;

/**
 * The top of the notice stack. Its action opens a screen that changes family data (generate or approve the menu): offline
 * it does not open, it says why (RF-INI-RESUMO-007 C04). "Dispensar" is the member's preference and works offline.
 */
function NoticeCard(props: { readonly notices: readonly Notice[]; readonly online: boolean; readonly onOffline: () => void }) {
  const top = props.notices[0]!;
  const dismiss = () => updateMemberPreferences({ dismissNotice: top.key });
  const view =
    top.kind === 'failed-invite'
      ? { title: t.home.noticeFailedInvite(top.invite.invitedName), action: t.home.noticeFailedInviteAction, to: routes.family.member(top.invite.targetMemberId), familyData: false }
      : top.kind === 'draft-menu'
        ? { title: t.home.noticeDraftMenu, action: t.home.noticeDraftMenuAction, to: routes.menu.week(top.weekStart), familyData: true }
        : { title: t.home.noticeNoMenu, action: t.home.noticeNoMenuAction, to: routes.menu.week(top.weekStart), familyData: true };
  const overline =
    props.notices.length > 1 ? t.home.noticePosition(1, props.notices.length) : top.kind === 'failed-invite' ? '' : t.home.noticeMenuWeek(weekRange(top.weekStart));
  return (
    <section className="mfp-card mfp-card--brand" aria-labelledby="ini-notice-title">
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

export function HomePage() {
  const now = useNow();
  const navigation = useMainNavigation();
  const launched = useMemo((): HomeLaunched => {
    const ids = navigation?.launched;
    const sections = navigation?.sections;
    const on = (destination: string, section: string) => (!ids || ids.includes(destination as never)) && (!sections || sections.includes(`${destination}/${section}`));
    return { assistant: !ids || ids.includes('assistant'), menu: on('nutrition', 'menu'), recipes: on('nutrition', 'recipes'), workouts: on('health', 'workouts') };
  }, [navigation?.launched, navigation?.sections]);
  const assistantLaunched = launched.assistant;
  const data = useHomeData(now, launched);
  const online = useOnlineStatus();
  const snackbar = useSnackbar();
  // "Atualizar" shows from medium (the prototype's TopBar); on the phone it stays for screen readers and the keyboard.
  const wide = useWindowSizeClass() !== 'compact';

  const cardQueries = [data.context, data.queries.menus, data.queries.plan, data.queries.invites, data.queries.steps] as readonly UseQueryResult<unknown>[];
  const loaded = cardQueries.filter((q) => q.data !== undefined);
  const savedAt = loaded.length ? Math.max(...loaded.map((q) => q.dataUpdatedAt)) : 0;
  const time = savedAt ? formatDataTime(savedAt) : '';
  const refetch = useCallback(async () => refetchSucceeded(await Promise.all(cardQueries.map((q) => (q.isEnabled === false ? undefined : q.refetch())))), [cardQueries]);
  const onOffline = useCallback(() => snackbar({ text: t.data.offlinePull(time) }), [snackbar, time]);
  const { refresh, refreshing, announcement, failed } = useScreenRefresh({ refetch, online, onOffline, doneText: t.data.refreshed, failedText: t.data.refreshFailedShowing(time) });
  const offlineAction = useCallback(() => snackbar({ text: t.data.offlineAction }), [snackbar]);

  // While GetMyContext loads, the name the session already has (the greeting shows from the first frame, as in the
  // prototype's "carregando" state).
  const session = useOptionalSession();
  const name = firstName(data.context.data?.displayName ?? session.session?.user.name ?? '');
  const period = greetingPeriod(now);
  const greeting = name ? (period === 'morning' ? t.home.greetingMorning(name) : period === 'afternoon' ? t.home.greetingAfternoon(name) : t.home.greetingEvening(name)) : '';
  // Opened or reloaded offline: nothing is kept between reloads (RN-APP-DADOS-002), so the first read waits for the
  // network; the screen says so instead of loading forever (RN-APP-DADOS-004, CMP-005 of cr01).
  // A refresh that fails keeps the cards it had, with the banner (CMP-003 of cr01): cards show their error only when the
  // first read failed (`isLoadingError`, not `isError`).
  const waitingForNetwork = isWaitingForNetwork(data.context);
  const firstLoad = data.context.isPending && !waitingForNetwork;
  const background = cardQueries.some((q) => q.isFetching && q.data !== undefined);
  const shortcuts = navigation?.shortcuts ?? [];
  const { menus, plan, invites, steps } = data.queries;

  return (
    <>
      <TopBar
        large
        overline={longDate(now)}
        title={greeting || t.nav.home}
        actions={
          <>
            <IconButton label={t.data.refresh} className={wide ? undefined : ASSISTIVE_ONLY} aria-disabled={refreshing || undefined} onClick={() => void refresh()}>
              <Glyph d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />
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
          <div className="ini-grid" aria-busy="true" aria-label={t.home.loading}>
            <Placeholder kind="stack" />
            <Placeholder kind="row" />
            <Placeholder kind="row" />
            <div className="ini-full">
              <Placeholder kind="entry" />
            </div>
          </div>
        ) : waitingForNetwork ? (
          <EmptyState role="status" title={t.data.offlineAction} />
        ) : data.context.isLoadingError ? (
          <CardError text={t.common.loadError} query={data.context} />
        ) : (
          <div className="ini-grid">
            {/* RF-INI-PASSOS-001 to -003 */}
            {steps.isLoadingError ? (
              <CardError text={t.home.stepsLoadError} query={steps} />
            ) : data.steps === undefined && steps.isFetching ? (
              <Placeholder kind="row" />
            ) : data.steps ? (
              <section className="mfp-card" aria-labelledby="ini-steps-title">
                <div className="ini-card-head">
                  <h2 className="mfp-card__title mfp-card__title--display" id="ini-steps-title">
                    {t.home.stepsTitle}
                  </h2>
                  <Button variant="text" size="sm" onClick={() => updateMemberPreferences({ firstStepsDismissed: true })}>
                    {t.home.dismiss}
                  </Button>
                </div>
                <ul className="mfp-list mfp-list--divided ini-steps">
                  {data.steps
                    .filter((s) => !s.done)
                    .map((s) => (
                      <li key={s.id}>
                        <Link className="mfp-list-item mfp-list-item--compact" to={STEP[s.id].to()}>
                          <span className="mfp-list-item__content">
                            <span className="mfp-list-item__title">{STEP[s.id].label()}</span>
                          </span>
                          <span className="mfp-list-item__trailing">
                            <svg className="mfp-list-item__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M9 6l6 6-6 6" />
                            </svg>
                          </span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </section>
            ) : null}

            {/* RF-INI-RESUMO-002 */}
            {menus.isLoadingError || invites.isLoadingError ? (
              <CardError text={t.home.noticesLoadError} query={menus.isLoadingError ? menus : invites} />
            ) : data.notices === undefined ? (
              data.familyId ? <Placeholder kind="stack" /> : null
            ) : data.notices.length ? (
              <NoticeCard notices={data.notices} online={online} onOffline={offlineAction} />
            ) : null}

            {/* RF-INI-RESUMO-003 */}
            {menus.isLoadingError ? (
              <CardError text={t.home.mealLoadError} query={menus} />
            ) : data.meal === undefined ? (
              data.familyId ? <Placeholder kind="row" /> : null
            ) : data.meal ? (
              <Link className="mfp-card" to={routes.menu.week(weekStartOf(new Date(`${data.meal.meal.date}T12:00:00`)), data.meal.meal.date)}>
                <div className="mfp-card__header">
                  <span className="mfp-list-item__icon mfp-list-item__icon--alimentacao" aria-hidden="true">
                    <Glyph d={SHORTCUT_ICON.nutrition!} />
                  </span>
                  <div className="ini-card-text">
                    <p className="mfp-card__overline">{t.home.nextMeal(data.meal.tomorrow ? `${MEAL_LABEL[data.meal.meal.meal]()} · ${t.nutrition.tomorrow}` : MEAL_LABEL[data.meal.meal.meal]())}</p>
                    <p className="mfp-card__title">{data.meal.meal.recipeName}</p>
                  </div>
                  {data.meal.draft ? <Badge tone="warning">{t.menu.statusDraft}</Badge> : null}
                </div>
              </Link>
            ) : null}

            {/* RF-INI-RESUMO-004 */}
            {plan.isLoadingError ? (
              <CardError text={t.home.workoutLoadError} query={plan} />
            ) : data.workout === undefined ? (
              data.familyId ? <Placeholder kind="row" /> : null
            ) : data.workout ? (
              <Link className="mfp-card" to={routes.workouts.workout(data.workout.workoutId)}>
                <div className="mfp-card__header">
                  <span className="mfp-list-item__icon mfp-list-item__icon--saude" aria-hidden="true">
                    <Glyph d={SHORTCUT_ICON.health!} />
                  </span>
                  <div className="ini-card-text">
                    <p className="mfp-card__overline">{workoutWhen(data.workout)}</p>
                    <p className="mfp-card__title">{data.workout.name}</p>
                  </div>
                </div>
              </Link>
            ) : null}

            {/* RF-INI-ATALHO-001 */}
            {shortcuts.length ? (
              <section className="ini-full" aria-labelledby="ini-shortcuts-title">
                <h2 className="mfp-text-title ini-shortcuts-title" id="ini-shortcuts-title">
                  {t.home.shortcutsTitle}
                </h2>
                <div className="ini-shortcuts">
                  {shortcuts.map((s) => (
                    <Link key={s.id} className="mfp-card ini-shortcut" to={s.to}>
                      <span className={`mfp-list-item__icon${ACCENT[s.destination] ? ` mfp-list-item__icon--${ACCENT[s.destination]}` : ''}`} aria-hidden="true">
                        <Glyph d={SHORTCUT_ICON[s.section ?? ''] ?? SHORTCUT_ICON[s.destination] ?? SHORTCUT_ICON.family!} />
                      </span>
                      <span className="mfp-card__title">{shortcutLabel(s)}</span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            {/* RF-INI-RESUMO-005 and -006: the assistant entry only when the Assistant is launched here */}
            {assistantLaunched ? (
              <div className="mfp-composer mfp-composer--entry ini-full">
                <Link className="mfp-composer__bar" to={routes.assistant.root()}>
                  <svg className="mfp-composer__spark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={SHORTCUT_ICON.assistant!} />
                  </svg>
                  <span className="mfp-composer__placeholder">{t.home.assistantEntry}</span>
                  <span className="mfp-icon-button mfp-icon-button--filled" aria-hidden="true">
                    <Glyph d="M12 19V5M6 11l6-6 6 6" />
                  </span>
                </Link>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </>
  );
}
