// The data of a query, drawn as on the screens of the app (RF-IA-CONVERSA-016). Every value on it comes from the service.

import { routes } from '@mfp/web-navigation';
import { ViewCard, type ViewCardAmount, type ViewCardKind, type ViewCardMacro, type ViewCardRow } from '@mfp/ui';
import { Link } from 'react-router';
import type { ViewCardPart, ViewStat } from '../../../domain/conversation.ts';
import { cardText, pathOf } from './labels.ts';
import { t } from './texts.ts';

const texts = () => t.assistant.view;

const KINDS: Readonly<Record<ViewCardPart['kind'], { readonly look: ViewCardKind; readonly header: () => string; readonly open: () => string }>> = {
  day_summary: { look: 'day-summary', header: () => texts().header.daySummary, open: () => texts().openDiary },
  week_menu: { look: 'week-menu', header: () => texts().header.weekMenu, open: () => texts().openMenu },
  todays_workout: { look: 'todays-workout', header: () => texts().header.todaysWorkout, open: () => texts().openWorkout },
  exercise_guide: { look: 'exercise-guide', header: () => texts().header.exerciseGuide, open: () => texts().openExercise },
  workout_summary: { look: 'workout-summary', header: () => texts().header.workoutSummary, open: () => texts().openSummary },
  measure_trend: { look: 'measure-trend', header: () => texts().header.measureTrend, open: () => texts().openMeasures },
};

const amountOf = ({ value, goal, ratio }: ViewStat): ViewCardAmount => ({ value, ...(goal ? { goal, ratio } : {}) });

const isMacro = (stat: ViewStat): stat is ViewStat & { readonly tone: ViewCardMacro['tone'] } => stat.tone === 'carbs' || stat.tone === 'protein' || stat.tone === 'fat';

const rowOf = ({ title, detail, trailing, state }: NonNullable<ViewCardPart['rows']>[number]): ViewCardRow => ({
  title,
  detail: detail ?? (state === 'pending' ? texts().pending : undefined),
  trailing,
  muted: state === 'pending' || state === 'skipped',
  record: state === 'record' ? texts().record : undefined,
});

export function ViewCardView({ part }: { readonly part: ViewCardPart }) {
  const { kind, title, subtitle, target, stats = [], rows = [], steps = [], tags = [], series = [], emptyKey, link, action } = part;
  const { look, header, open } = KINDS[kind];
  const isDay = kind === 'day_summary';
  const energy = isDay ? stats.find(({ tone }) => tone === 'energy') : undefined;
  const path = link && pathOf(link);
  const workoutId = action?.kind === 'start_workout' && action.state === 'available' ? action.entityId : undefined;
  // The session is of whoever the card is about: without the member, it would be recorded for the person of the chat.
  const start = workoutId && `${routes.workouts.session(workoutId)}${target ? `&member=${encodeURIComponent(target.memberId)}` : ''}`;
  return (
    <ViewCard
      kind={look}
      header={header()}
      title={title}
      subtitle={subtitle}
      badge={part.syncState === 'not_synced' ? texts().notSynced : undefined}
      {...(target ? { target: { name: target.displayName } } : {})}
      empty={emptyKey && cardText(emptyKey)}
      energy={energy && amountOf(energy)}
      macros={isDay ? stats.filter(isMacro).map((stat) => ({ ...amountOf(stat), label: cardText(stat.labelKey), tone: stat.tone })) : []}
      stats={isDay ? [] : stats.map(({ labelKey, value, tone }) => ({ label: cardText(labelKey), value, accent: tone === 'record' }))}
      rows={rows.map(rowOf)}
      tags={tags}
      steps={{ label: texts().howTo, items: steps }}
      trend={series.map(({ value }) => value)}
      actions={
        start || path ? (
          <>
            {start ? (
              <Link className="mfp-button mfp-button--primary mfp-button--lg mfp-view-card__primary" to={start}>
                {texts().startWorkout}
              </Link>
            ) : null}
            {path ? (
              <Link className="mfp-button mfp-button--text mfp-button--sm" to={path}>
                {open()}
              </Link>
            ) : null}
          </>
        ) : undefined
      }
    />
  );
}
