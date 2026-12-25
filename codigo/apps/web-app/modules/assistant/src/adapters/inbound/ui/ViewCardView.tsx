// The data of a query, drawn as on the screens of the app (RF-IA-CONVERSA-016). Every value on it comes from the service.

import { Button, ViewCard, type ViewCardAmount, type ViewCardKind, type ViewCardMacro, type ViewCardRow } from '@mfp/ui';
import { useState } from 'react';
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

/** Starts a workout of the card, of a dependent when it is theirs. Settles when the panel is there, or could not be. */
export type StartWorkout = (workoutId: string, memberId?: string) => Promise<unknown>;

export function ViewCardView({ part, onStart }: { readonly part: ViewCardPart; readonly onStart?: StartWorkout | undefined }) {
  const [starting, setStarting] = useState(false);
  const { kind, title, subtitle, target, stats = [], rows = [], steps = [], tags = [], series = [], emptyKey, link, action } = part;
  const { look, header, open } = KINDS[kind];
  const isDay = kind === 'day_summary';
  const energy = isDay ? stats.find(({ tone }) => tone === 'energy') : undefined;
  const path = link && pathOf(link);
  const workoutId = action?.kind === 'start_workout' && action.state === 'available' ? action.entityId : undefined;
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
        workoutId || path ? (
          <>
            {workoutId ? (
              <Button
                size="lg"
                className="mfp-view-card__primary"
                disabled={!onStart || starting}
                onClick={() => {
                  setStarting(true);
                  void onStart?.(workoutId, target?.memberId).finally(() => setStarting(false));
                }}
              >
                {texts().startWorkout}
              </Button>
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
