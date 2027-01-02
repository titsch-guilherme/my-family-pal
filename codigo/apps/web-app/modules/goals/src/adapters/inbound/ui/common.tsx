// Pieces shared by the Objetivos, Progresso and AvaliacaoCorporal screens: icons, the TopBar, the health header
// (sections, whose data, guardian banners), the member in the URL and the progress chart of a series.

import { Avatar, Banner, Button, Chip, DateField, EmptyState, FirstLoad, ProgressBar, Screen, SkeletonList, ProgressChart, TopBar, iconButtonClass, useOnlineStatus, type AvatarTone, type DateFieldProps } from '@mfp/ui';
import { uiLocale } from '@mfp/web-navigation';
import { DestinationSectionNav, useAskedMember } from '@mfp/web-navigation/react';
import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { chartAxis, daysBetween, memberOf, visibleMembers, type Goal, type Household, type Member, type ProgressEntry } from '../../../domain/health.ts';
import { formatDate, formatShown, formatShownNumber, localDateOf, shownUnit, subjectName, toShown, formatValue } from './format.ts';
import { t } from './texts.ts';

const icon = (d: string) =>
  function Icon() {
    return (
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    );
  };

// Same paths as the approved prototypes.
export const BackIcon = icon('M15 6l-6 6 6 6');
export const MoreIcon = icon('M5 12h.01M12 12h.01M19 12h.01');
export const ChartIcon = icon('M4 20V10M10 20V4M16 20v-7M22 20H2');
export const SearchIcon = icon('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-4.3-4.3');
export const EditIcon = icon('M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4');
export const CheckIcon = icon('M5 12.5l4.5 4.5L19 7');
export const ArchiveIcon = icon('M5 4h14v16H5zM9 9h6M9 13h6M9 17h3');
export const TrashIcon = icon('M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3');
export const ChevronIcon = icon('M9 6l6 6-6 6');
export const ReactivateIcon = icon('M4 12a8 8 0 1 0 2.3-5.6M4 4v5h5');

/**
 * The design-system DatePicker field with this module's texts and the UI locale (record: max = today; deadline: min).
 * `notes={false}` leaves out the "no future dates" notes (the date of birth's limit is the 18th birthday).
 */
export function GoalsDateField({ notes = true, ...props }: Omit<DateFieldProps, 'labels' | 'locale'> & { readonly notes?: boolean }) {
  const d = t.datePicker;
  return (
    <DateField
      {...props}
      locale={uiLocale()}
      labels={{
        choose: d.choose,
        today: d.today,
        yesterday: d.yesterday,
        inMonths: (n) => (n === 1 ? d.inOneMonth : d.inMonths(n)),
        use: d.use,
        previousMonth: d.previousMonth,
        nextMonth: d.nextMonth,
        previousYear: d.previousYear,
        nextYear: d.nextYear,
        chooseMonth: d.chooseMonth,
        typeDate: d.typeDate,
        calendar: d.calendar,
        mask: d.mask,
        invalid: d.invalid,
        dayToday: d.dayToday,
        ...(notes ? { noteMax: d.noteNoFuture, noteMin: d.noteFutureOnly } : {}),
      }}
    />
  );
}

/**
 * The member whose data the screen shows (`?member=`, the viewer by default) and the read of the family for `LoadState`
 * while there is none. `whenGone`: see `useAskedMember`.
 */
export const useMemberParam = (household: UseQueryResult<Household>, whenGone: 'viewer' | 'error' = 'error') =>
  useAskedMember(household, { membersOf: visibleMembers, viewerOf: (h) => memberOf(h, h.viewerMemberId), whenGone });

/** `?member=` to keep on links, empty for the viewer. */
export const memberQuery = (household: Household | undefined, member: Member | undefined): string =>
  household && member && member.memberId !== household.viewerMemberId ? `?member=${encodeURIComponent(member.memberId)}` : '';

const toneOf = (household: Household, member: Member): AvatarTone => (((household.members.indexOf(member) % 6) + 1) as AvatarTone);

/** Name of a member as the viewer reads it ("Você" for himself). */
export const nameOf = (household: Household, memberId: string): string =>
  memberId === household.viewerMemberId ? t.health.memberYou : (memberOf(household, memberId)?.displayName ?? '');

/** Overline of a health screen: "Saúde" or "Saúde · Theo" for another member's dependent. */
export const overlineFor = (household: Household, member: Member, fallback: string): string =>
  member.kind === 'dependent' ? t.health.overlineMember(member.displayName) : fallback;

/** `large: false`: the compact top bar the prototypes use on a dependent's goal (Progresso dependente). */
export function HealthTopBar(props: { readonly overline: ReactNode; readonly title: ReactNode; /** Where it goes, or what it does when it stays on the screen. */ readonly back?: string | (() => void); readonly more?: (() => void) | undefined; readonly large?: boolean }) {
  return (
    <TopBar
      large={props.large ?? true}
      overline={props.overline}
      title={props.title}
      navigation={
        typeof props.back === 'function' ? (
          <button type="button" className={iconButtonClass('outline')} aria-label={t.common.back} onClick={props.back}>
            <BackIcon />
          </button>
        ) : props.back ? (
          <Link to={props.back} className={iconButtonClass('outline')} aria-label={t.common.back}>
            <BackIcon />
          </Link>
        ) : undefined
      }
      actions={
        props.more ? (
          <button type="button" className={iconButtonClass()} aria-label={t.common.moreActions} onClick={props.more}>
            <MoreIcon />
          </button>
        ) : undefined
      }
    />
  );
}

/** Sections of Saúde, whose data (member chips) and the banner of a dependent (guardian or the dependent himself). */
export function HealthHeader(props: {
  readonly household: Household;
  readonly member: Member;
  readonly to: (memberId: string) => string;
  readonly guardianText: (name: string) => string;
  /** Banner for a dependent looking at his own data. */
  readonly ownText?: string;
  readonly showMembers?: boolean;
}) {
  const { household, member } = props;
  const visible = visibleMembers(household);
  const ownDependent = household.viewerKind === 'dependent';
  return (
    <>
      <DestinationSectionNav className="mfp-goals-sections" />
      {/* With one person there is nothing to choose, as in Treinos (RN-SAU-OBJETIVO-008). */}
      {props.showMembers === false || visible.length < 2 ? null : (
        <div className="mfp-goals-members" role="group" aria-label={t.health.whoseData}>
          {visible.map((m) => (
            <Link key={m.memberId} to={props.to(m.memberId)} className="mfp-chip" aria-pressed={m.memberId === member.memberId}>
              <Avatar name={m.displayName} size="sm" tone={toneOf(household, m)} />
              {m.memberId === household.viewerMemberId ? t.health.memberYou : m.displayName}
            </Link>
          ))}
        </div>
      )}
      {member.kind === 'dependent' && !ownDependent ? <Banner>{props.guardianText(member.displayName)}</Banner> : null}
      {ownDependent && props.ownText ? <Banner>{props.ownText}</Banner> : null}
    </>
  );
}

/**
 * What a screen shows while a read it needs has not arrived. A read that failed is tried again by the person, and the
 * screen goes back to loading meanwhile. Without connection and with nothing stored there is nothing to wait for: it says
 * so, and the screen opens when the connection returns (DIV-2804).
 */
export function LoadState(props: { readonly of: ReadonlyArray<UseQueryResult<unknown>> }) {
  const online = useOnlineStatus();
  const failed = props.of.filter((read) => read.error && !(read.isFetching && read.data === undefined));
  if (!failed.length && !online) return <EmptyState role="status" title={t.data.offlineAction} />;
  // First load: nothing for 300 ms, then the skeleton of the list (RF-APP-DADOS-001 C02 to C04, RN-APP-DADOS-007).
  if (!failed.length) return <FirstLoad loading skeleton={<SkeletonList label={t.common.loading} />} />;
  return (
    <EmptyState
      role="alert"
      tone="danger"
      title={t.common.loadError}
      actions={
        <Button variant="outline" onClick={() => failed.forEach((read) => void read.refetch())}>
          {t.common.retry}
        </Button>
      }
    />
  );
}

/** `LoadState` of a whole screen. Without connection the title and the sections, or the way back, stay in place (SAU-P-63). */
export function LoadScreen(props: { readonly of: ReadonlyArray<UseQueryResult<unknown>>; readonly overline: ReactNode; readonly title: ReactNode; readonly back?: string }) {
  const online = useOnlineStatus();
  if (online) return <LoadState of={props.of} />;
  return (
    <Screen centered gap={4} aria-labelledby="load-title" topBar={<HealthTopBar overline={props.overline} title={<span id="load-title">{props.title}</span>} {...(props.back ? { back: props.back } : {})} />}>
      {props.back ? null : <DestinationSectionNav className="mfp-goals-sections" />}
      <LoadState of={props.of} />
    </Screen>
  );
}

/** Card of a goal in the list (Objetivos): title, measure and deadline, current value and progress. */
export function goalMeta(goal: Goal): string {
  const kind = goal.type === 'performance' ? t.goals.typePerformance : subjectName(goal);
  const when =
    goal.status === 'completed'
      ? goal.statusChangedAt
        ? t.goals.completedOn(formatDate(localDateOf(goal.statusChangedAt)))
        : t.goals.completedLower
      : goal.status === 'archived'
        ? goal.statusChangedAt
          ? t.goals.archivedOn(formatDate(localDateOf(goal.statusChangedAt)))
          : t.goals.archivedLower
        : goal.deadline
          ? t.goals.due(formatDate(goal.deadline))
          : t.goals.noDeadline;
  return t.health.joinDot(kind, when);
}

export const isPerformance = (item: { readonly performanceName?: string | null; readonly measureId?: string | null }) => !item.measureId;

export const goalValue = (goal: Goal, value: number, short = false) => formatValue(value, goal.unit, short || goal.type === 'performance');

export function GoalProgress(props: { readonly goal: Goal; readonly large?: boolean; readonly end: ReactNode }) {
  const { goal } = props;
  const percent = `${goal.percentComplete}%`;
  return (
    <ProgressBar
      value={goal.percentComplete}
      tone="saude"
      size={props.large ? 'lg' : 'md'}
      label={t.goals.progressLabel(goal.title, percent)}
      caption={t.goals.percentDone(percent)}
      captionEnd={props.end}
    />
  );
}

/** Points, axis and summary of a series for the ProgressChart (x by date, RF-SAU-PROGRESSO-002). */
export function SeriesChart(props: {
  readonly title: string;
  readonly period: string;
  readonly entries: ReadonlyArray<ProgressEntry>;
  readonly target?: number | null | undefined;
  readonly unit: string;
  readonly performance: boolean;
  readonly focused?: number | null;
  readonly onFocusPoint?: (index: number | null) => void;
}) {
  // The chart draws the values in the unit of whoever uses the app (RN-SAU-PROGRESSO-012), so the axis ticks are round in it.
  const unit = shownUnit(props.unit);
  const entries = props.entries.map((e) => ({ ...e, value: toShown(e.value, props.unit) }));
  const { performance } = props;
  const short = performance;
  const value = (v: number) => formatShown(v, unit, short);
  const single = entries.length === 1;
  const target = single || props.target === null || props.target === undefined ? null : toShown(props.target, props.unit);
  const axis = chartAxis(
    entries.map((e) => e.value),
    target,
  );
  const first = entries[0];
  const last = entries[entries.length - 1];
  const span = first && last ? daysBetween(first.date, last.date) : 0;
  const positions = entries.map((e) => (single || !first || span === 0 ? 0.5 : daysBetween(first.date, e.date) / span));
  // Four date ticks spread over the points (the prototypes repeat the last one when there are fewer).
  const step = Math.ceil((entries.length - 1) / 3);
  // Up to 4 dates under the axis: every entry when there are at most 4 (no repeated label), else 4 spread ones.
  const xIdx = single ? [0] : entries.length <= 4 ? entries.map((_, i) => i) : [0, 1, 2, 3].map((k) => Math.min(k * step, entries.length - 1));
  const summary = !first || !last
    ? props.title
    : single
      ? t.progress.chartLabelSingle(props.title, value(first.value), formatDate(first.date))
      : target !== null && target !== undefined
        ? t.progress.chartLabel(props.title, value(first.value), formatDate(first.date), value(last.value), formatDate(last.date), value(target))
        : t.progress.chartLabelNoTarget(props.title, value(first.value), formatDate(first.date), value(last.value), formatDate(last.date));
  return (
    <ProgressChart
      title={props.title}
      period={props.period}
      points={entries.map((e) => ({ value: e.value, label: formatDate(e.date), valueText: value(e.value) }))}
      positions={positions}
      domain={axis.domain}
      yTicks={axis.ticks.map((n) => formatShownNumber(n, unit, short))}
      xTicks={xIdx.map((i) => formatDate(entries[i]!.date))}
      target={target !== null && target !== undefined ? { value: target, label: t.progress.targetLine(value(target)) } : undefined}
      summary={summary}
      focused={props.focused ?? null}
      {...(props.onFocusPoint ? { onFocusPoint: props.onFocusPoint } : {})}
    />
  );
}
