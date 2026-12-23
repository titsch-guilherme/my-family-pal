// Widgets of the Home panel (approved prototype 05-design/telas/3-aprovado/inicio/InicioPainel). Each one receives what
// its rule worked out (domain/panel.ts) and opens the screen of the module that owns the data (RN-INI-RESUMO-009).
import { Avatar, Badge, Button, EnergySummaryCompact, WidgetArt, WidgetCheck, widgetClass, WidgetHead, WidgetMemberRing, widgetProgress, widgetRowClass, type AvatarTone, type WidgetLook } from '@mfp/ui';
import { routes } from '@mfp/web-navigation';
import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { Link } from 'react-router';
import { diaryDone, energyToday, type DayProgress, type DiaryRing, type GoalWidget, type MenuWeek, type PanelMember, type Streak, type TodayMenu, type TodayWorkouts, type TrainingWeek } from '../../../domain/panel.ts';
import type { HomeNutritionSummary, MacroToday } from '../../../domain/summaries.ts';
import { dayCount, dayInitial, MEAL_LABEL, MEAL_SHORT, mealCount, missingText, streakText, weekRange, whole } from './format.ts';
import { Flame, Glyph, ICON } from './icons.tsx';
import { t } from './texts.ts';

/** Colour of a member's ring and dots, by the place in the Family screen, as the avatar's tone. */
const COLORS = ['var(--mfp-color-salvia-500)', 'var(--mfp-color-rose-400)', 'var(--mfp-color-abeto-500)', 'var(--mfp-color-nogueira-500)'] as const;
export type Places = ReadonlyMap<string, number>;
const placeOf = (places: Places, m: PanelMember) => (places.get(m.memberId) ?? 0) % 4;
const colorOf = (places: Places, m: PanelMember) => COLORS[placeOf(places, m)]!;
const Face = ({ member, places }: { readonly member: PanelMember; readonly places: Places }) => <Avatar name={member.displayName} size="sm" tone={(placeOf(places, member) + 1) as AvatarTone} />;

interface WidgetLinkProps extends WidgetLook {
  readonly to: string;
  /** Title and state in one sentence: the whole widget is one link. */
  readonly label: string;
  readonly progress?: number;
  readonly onClick?: ((event: MouseEvent) => void) | undefined;
  readonly children: ReactNode;
}

function WidgetLink({ to, label, progress, onClick, children, ...look }: WidgetLinkProps) {
  return (
    <Link className={widgetClass(look)} to={to} aria-label={label} {...(progress === undefined ? {} : { style: widgetProgress(progress) })} {...(onClick ? { onClick } : {})}>
      {look.done ? <WidgetCheck /> : null}
      {children}
    </Link>
  );
}

/** Looks like a button inside a widget that is a link as a whole. */
const FootAction = ({ children, primary }: { readonly children: string; readonly primary?: boolean }) => <span className={`mfp-button mfp-button--${primary ? 'primary' : 'secondary'} mfp-button--sm`}>{children}</span>;

/** The error of one widget in its own place (RF-INI-RESUMO-007 C01). */
export function WidgetError({ format, title, text, onRetry }: { readonly format: 'rect' | 'circle'; readonly title?: string; readonly text: string; readonly onRetry: () => void }) {
  const retry = (
    <Button variant="text" size="sm" onClick={onRetry}>
      {t.common.retry}
    </Button>
  );
  return (
    <section className={widgetClass({ format })} role="alert">
      {title ? <WidgetHead title={title} /> : null}
      <p className={format === 'rect' ? 'mfp-widget__label' : 'mfp-widget__meta'}>{text}</p>
      {format === 'rect' ? <div className="mfp-widget__foot">{retry}</div> : retry}
    </section>
  );
}

/** Space of the size of the widget while it loads for the first time (RF-INI-RESUMO-007 C05). */
export const WidgetSkeleton = ({ kind }: { readonly kind: 'energy' | 'rect' | 'square' }) => <div className={`ini-skeleton ini-skeleton--${kind}`} aria-hidden="true" />;

/** The catalog sentence with its number in bold ("Restam <strong>860</strong> kcal"). */
function strongIn(sentence: (value: string) => string, value: string): ReactNode {
  const [before, after] = sentence('\u0001').split('\u0001');
  const plus = before?.endsWith('+');
  return (
    <>
      {plus ? before!.slice(0, -1) : before}
      <strong>{plus ? `+${value}` : value}</strong>
      {after}
    </>
  );
}

/** RF-INI-PAINEL-011: only the numbers of whoever is using the app; without a calorie target it does not show. */
export function EnergyWidget({ me, nutrition }: { readonly me: string; readonly nutrition: HomeNutritionSummary }) {
  const energy = energyToday(me, nutrition);
  const mine = nutrition.members.find((m) => m.memberId === me);
  if (!energy || !mine) return null;
  const { consumedKcal, targetKcal: target, over } = energy;
  const { carbs, protein, fat } = mine.today;
  const left = whole(energy.differenceKcal);
  const macro = (kind: 'carbs' | 'protein' | 'fat', name: string, m: MacroToday) => ({
    kind,
    label: name,
    short: name.charAt(0),
    text: '',
    percent: m.targetG ? (m.consumedG / m.targetG) * 100 : 0,
    ariaLabel: t.diary.macroOf(name, whole(m.consumedG), whole(m.targetG ?? 0)),
  });
  return (
    <Link className={`${widgetRowClass} ini-energy`} to={routes.diary.root()} aria-label={over ? t.home.energyOverLabel(left) : t.home.energyRemainingLabel(left)}>
      <EnergySummaryCompact
        label={t.diary.daySummary}
        progress={consumedKcal / target}
        ringLabel={t.diary.consumedOf(whole(consumedKcal), whole(target))}
        main={strongIn(over ? t.home.energyOver : t.home.energyRemaining, left)}
        sub={t.home.energyOf(whole(consumedKcal), whole(target))}
        macros={[macro('carbs', t.nutrition.carbs, carbs), macro('protein', t.nutrition.protein, protein), macro('fat', t.nutrition.fat, fat)]}
      />
    </Link>
  );
}

/** RF-INI-PAINEL-002: one ring per member; each opens that member's diary. */
export function DiaryWidget({ rings, empty, places }: { readonly rings: readonly DiaryRing[]; readonly empty: boolean; readonly places: Places }) {
  const done = !empty && diaryDone(rings);
  const icon = <Glyph d={ICON.nutrition} />;
  return (
    <section className={widgetClass({ format: 'rect', module: 'alimentacao', empty, done })} aria-labelledby="ini-diary-title">
      {done ? <WidgetCheck /> : null}
      <WidgetHead title={t.home.widgetDiary} titleId="ini-diary-title" icon={icon} />
      {empty ? (
        <>
          <WidgetArt />
          <p className="mfp-widget__label">{t.home.diaryEmpty}</p>
          <p className="mfp-widget__meta">{t.home.diaryEmptyBody}</p>
          <div className="mfp-widget__foot">
            <Link className="mfp-button mfp-button--secondary mfp-button--sm" to={routes.diary.root()}>
              {t.home.diaryEmptyAction}
            </Link>
          </div>
        </>
      ) : (
        <div className="mfp-widget-members">
          {rings.map((r) => {
            const { member } = r;
            const reading = r.targetKcal
              ? t.home.memberCaloriesLabel(member.displayName, whole(r.consumedKcal), whole(r.targetKcal))
              : t.home.memberMealsLabel(member.displayName, whole(r.loggedMeals), whole(r.mealsOfDay));
            return (
              <Link key={member.memberId} className="mfp-widget-member" to={routes.diary.root(member.memberId)} aria-label={r.dayComplete ? t.home.memberDayComplete(reading) : reading}>
                <WidgetMemberRing value={r.progress} color={colorOf(places, member)} done={r.dayComplete}>
                  <Face member={member} places={places} />
                </WidgetMemberRing>
                <span className="mfp-widget-member__name">{member.displayName}</span>
                <span className="mfp-widget-member__meta">{!r.targetKcal ? mealCount(r.loggedMeals) : r.progress >= 1 ? t.home.memberTargetReached : `${Math.round(r.progress * 100)}%`}</span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

const Draft = () => <Badge tone="warning">{t.menu.statusDraft}</Badge>;
const sentence = (...parts: ReadonlyArray<string | false | null | undefined>) => parts.filter(Boolean).join(', ');

/** The current week has no menu; generating one changes family data, so offline it says why instead of opening. */
function NoMenu({ title, icon, onGenerate }: { readonly title: string; readonly icon: ReactNode; readonly onGenerate: (event: MouseEvent) => void }) {
  return (
    <WidgetLink format="rect" module="alimentacao" empty to={routes.menu.root()} label={sentence(title, t.home.menuEmpty, t.home.noticeNoMenuAction)} onClick={onGenerate}>
      <WidgetHead title={title} icon={icon} />
      <WidgetArt />
      <p className="mfp-widget__label">{t.home.menuEmpty}</p>
      <div className="mfp-widget__foot">
        <FootAction>{t.home.noticeNoMenuAction}</FootAction>
      </div>
    </WidgetLink>
  );
}

/** RF-INI-PAINEL-003. */
export function TodayMenuWidget({ menu, today, weekStart, onGenerate }: { readonly menu: TodayMenu | null; readonly today: string; readonly weekStart: string; readonly onGenerate: (event: MouseEvent) => void }) {
  const icon = <Glyph d={ICON.today} />;
  if (!menu) return <NoMenu title={t.home.widgetMenuToday} icon={icon} onGenerate={onGenerate} />;
  const next = menu.next && t.home.menuNext(menu.next.tomorrow ? `${MEAL_LABEL[menu.next.meal.meal]()} · ${t.nutrition.tomorrow}` : MEAL_LABEL[menu.next.meal.meal](), menu.next.meal.recipeName);
  return (
    <WidgetLink format="rect" module="alimentacao" to={routes.menu.week(weekStart, today)} label={sentence(t.home.widgetMenuToday, menu.draft && t.menu.statusDraft, next)}>
      <WidgetHead title={t.home.widgetMenuToday} icon={icon} end={menu.draft ? <Draft /> : null} />
      {next ? <p className="mfp-widget__label">{next}</p> : null}
      {menu.meals.length ? (
        <ul className="mfp-widget-meals">
          {menu.meals.map((m) => (
            <li key={m.meal} className={`mfp-widget-meal${m.state === 'later' ? '' : ` mfp-widget-meal--${m.state}`}`}>
              <span>{MEAL_SHORT[m.meal]()}</span>
              <b>{m.recipeName}</b>
            </li>
          ))}
        </ul>
      ) : null}
    </WidgetLink>
  );
}

/** RF-INI-PAINEL-004. */
export function TodayWorkoutWidget({ workouts, places }: { readonly workouts: TodayWorkouts | null; readonly places: Places }) {
  const title = t.home.widgetWorkoutToday;
  const icon = <Glyph d={ICON.health} />;
  if (!workouts) {
    return (
      <WidgetLink format="rect" module="saude" empty to={routes.workouts.root()} label={sentence(title, t.home.workoutNoPlan, t.home.workoutCreatePlan)}>
        <WidgetHead title={title} icon={icon} />
        <WidgetArt />
        <p className="mfp-widget__label">{t.home.workoutNoPlan}</p>
        <div className="mfp-widget__foot">
          <FootAction>{t.home.workoutCreatePlan}</FootAction>
        </div>
      </WidgetLink>
    );
  }
  const { rows, done, total, inProgress } = workouts;
  const rest = t.home.workoutStateRest;
  const summary = inProgress ? t.home.workoutOngoing : total === 0 ? rest.charAt(0).toUpperCase() + rest.slice(1) : total === 1 ? t.home.workoutsDoneOne(whole(done)) : t.home.workoutsDone(whole(done), whole(total));
  const stateOf = (r: TodayWorkouts['rows'][number]) =>
    r.state === 'done' ? t.home.workoutStateDone : r.state === 'rest' ? rest : r.state === 'in_progress' ? t.home.workoutStateOngoing : (r.time ?? t.home.workoutStateToday);
  return (
    <WidgetLink
      format="rect"
      module="saude"
      done={total > 0 && done === total}
      to={inProgress ? routes.workouts.session(inProgress.workoutId ?? undefined) : routes.workouts.root()}
      label={sentence(title, summary, ...rows.map((r) => `${r.member.displayName} ${stateOf(r)}`), inProgress && t.home.workoutResume)}
    >
      <WidgetHead title={title} icon={icon} />
      <p className="mfp-widget__label">{summary}</p>
      <ul className="mfp-widget-list">
        {rows.map((r) => (
          <li key={r.member.memberId}>
            <Face member={r.member} places={places} />
            <span className="mfp-widget-list__name">{r.member.displayName}</span>
            <span className={`mfp-widget-list__state${r.state === 'done' ? ' mfp-widget-list__state--done' : ''}`}>{stateOf(r)}</span>
          </li>
        ))}
      </ul>
      {inProgress ? (
        <div className="mfp-widget__foot">
          <FootAction primary>{t.home.workoutResume}</FootAction>
        </div>
      ) : null}
    </WidgetLink>
  );
}

/** RF-INI-PAINEL-007: what the day of whoever is using the app still asks. */
export function FullDayWidget({ day, training }: { readonly day: DayProgress; readonly training: boolean }) {
  const count = t.home.fullDayCount(whole(day.done), whole(day.total));
  const missing = missingText(day, training);
  return (
    <WidgetLink format="circle" done={day.complete} progress={day.total ? day.done / day.total : 0} to={routes.diary.root()} label={sentence(t.home.widgetFullDay, count, missing)}>
      <WidgetHead title={t.home.widgetFullDay} icon={<Glyph d={ICON.fullDay} />} />
      <p className="mfp-widget__value">{count}</p>
      <p className="mfp-widget__meta">{missing}</p>
    </WidgetLink>
  );
}

/** RF-INI-PAINEL-008: seven days fill the ring. */
export function StreakWidget({ streak, best, familyDays }: { readonly streak: Streak; readonly best: number; readonly familyDays: number }) {
  const text = streakText(streak, best);
  // A family that never completed a day has no week to tell yet.
  const family = best > 0 ? t.home.streakFamily(whole(familyDays)) : null;
  return (
    <Link className={widgetClass({ format: 'circle', streak: streak.todayComplete ? 'on' : 'off', done: streak.todayComplete })} style={widgetProgress(streak.days / 7)} to={routes.diary.root()} aria-label={sentence(t.home.widgetStreak, dayCount(streak.days), text, family)}>
      <WidgetHead title={t.home.widgetStreak} icon={<Flame />} />
      <p className="mfp-widget__value">{dayCount(streak.days)}</p>
      <p className="mfp-widget__meta">{text}</p>
      {family ? (
        <p className="mfp-widget__meta ini-balance">
          <b>{family}</b>
        </p>
      ) : null}
    </Link>
  );
}

/** RF-INI-PAINEL-012. */
export function MenuWeekWidget({ week, onGenerate }: { readonly week: MenuWeek | null; readonly onGenerate: (event: MouseEvent) => void }) {
  const icon = <Glyph d={ICON.week} />;
  if (!week) return <NoMenu title={t.home.widgetMenuWeek} icon={icon} onGenerate={onGenerate} />;
  const range = weekRange(week.weekStart);
  const count = t.home.menuWeekLogged(whole(week.logged), whole(week.total));
  const dishes = [week.tomorrow.lunch && `${t.nutrition.lunch} ${week.tomorrow.lunch}`, week.tomorrow.dinner && `${t.nutrition.dinner} ${week.tomorrow.dinner}`].filter(Boolean).join(' · ');
  const tomorrow = dishes ? t.home.menuWeekTomorrow(dishes) : null;
  return (
    <WidgetLink format="rect" module="alimentacao" to={routes.menu.week(week.weekStart)} label={sentence(t.home.widgetMenuWeek, week.draft && t.menu.statusDraft, range, count, tomorrow)}>
      <WidgetHead title={t.home.widgetMenuWeek} icon={icon} end={week.draft ? <Draft /> : null} />
      <p className="mfp-widget__label">
        {range} · <b>{count}</b>
      </p>
      <div className="mfp-widget-plan" aria-hidden="true">
        {week.days.map((d) => (
          <span key={d.date} className={`mfp-widget-plan__day${d.today ? ' mfp-widget-plan__day--today' : ''}`}>
            <span>{dayInitial(d.date)}</span>
            <span className="mfp-widget-plan__meals">
              {d.meals.map((m) => (
                <span key={m.meal} className={`mfp-widget-plan__meal${m.logged ? ' mfp-widget-plan__meal--logged' : ''}`} />
              ))}
            </span>
          </span>
        ))}
      </div>
      {tomorrow ? <p className="mfp-widget__meta">{tomorrow}</p> : null}
    </WidgetLink>
  );
}

/** RF-INI-PAINEL-005: a dot per member who trained on the day. */
export function TrainingWeekWidget({ week, today, places }: { readonly week: TrainingWeek; readonly today: string; readonly places: Places }) {
  const { total } = week;
  const value = total === 0 ? '0' : total === 1 ? t.home.workoutWeekCountOne : t.home.workoutWeekCount(whole(total));
  const meta = total === 0 ? t.home.workoutWeekEmpty : t.home.workoutWeekThis;
  return (
    <WidgetLink format="square" module="saude" empty={total === 0} to={routes.workouts.root()} label={sentence(t.home.widgetWorkoutWeek, total === 0 ? meta : `${value} ${meta}`)}>
      <WidgetHead title={t.home.widgetWorkoutWeek} icon={<Glyph d={ICON.bars} />} />
      <p className="mfp-widget__value">{value}</p>
      <p className="mfp-widget__meta">{meta}</p>
      <div className="mfp-widget-week" aria-hidden="true">
        {week.days.map((d) => (
          <span key={d.date} className={`mfp-widget-week__day${d.date === today ? ' mfp-widget-week__day--today' : ''}${d.members.length ? '' : ' mfp-widget-week__day--empty'}`}>
            <span className="mfp-widget-week__dots">
              {d.members.map((m) => (
                <span key={m.memberId} className="mfp-widget-week__dot" style={{ '--_dot': colorOf(places, m) } as CSSProperties} />
              ))}
            </span>
            {dayInitial(d.date)}
          </span>
        ))}
      </div>
    </WidgetLink>
  );
}

/** RF-INI-PAINEL-006: the goal of whoever is using the app or, without one, another member's, with their avatar. */
export function GoalsWidget({ goal, places }: { readonly goal: GoalWidget | null; readonly places: Places }) {
  const title = t.home.widgetGoals;
  if (!goal) {
    return (
      <WidgetLink format="circle" module="saude" empty to={routes.goals.create()} label={sentence(title, t.home.goalsEmpty, t.home.goalsCreate)}>
        <WidgetHead title={title} icon={<Glyph d={ICON.goal} />} />
        <WidgetArt />
        <p className="mfp-widget__meta">{t.home.goalsEmpty}</p>
        <FootAction>{t.home.goalsCreate}</FootAction>
      </WidgetLink>
    );
  }
  const percent = `${Math.round(goal.percentComplete)}%`;
  const more = goal.others > 0 ? t.home.goalsMore(whole(goal.others)) : null;
  return (
    <WidgetLink format="circle" module="saude" done={goal.percentComplete >= 100} progress={goal.percentComplete / 100} to={routes.goals.root()} label={sentence(title, !goal.mine && goal.member.displayName, goal.title, percent, more)}>
      <WidgetHead title={title} icon={goal.mine ? <Glyph d={ICON.goal} /> : <Face member={goal.member} places={places} />} />
      <p className="mfp-widget__value">{percent}</p>
      <p className="mfp-widget__meta">{goal.title}</p>
      {more ? (
        <p className="mfp-widget__meta">
          <b>{more}</b>
        </p>
      ) : null}
    </WidgetLink>
  );
}
