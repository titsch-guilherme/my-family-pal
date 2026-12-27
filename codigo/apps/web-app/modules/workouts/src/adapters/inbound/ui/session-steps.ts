// The pages of the guided session: one segment per exercise and the summary as the last one (RF-SAU-EXECUCAO-005,
// RN-SAU-EXECUCAO-008), shared by ExecucaoTreino and ResumoTreino, and the swipe between them.

import type { Step } from '@mfp/ui';
import { useRef, type TouchEvent } from 'react';
import { doneSets, isFinished, type ActiveSession, type SessionExercise } from '../../../domain/session.ts';
import { t } from './texts.ts';

function exerciseStep(e: SessionExercise, i: number, total: number, current: boolean): Step {
  if (e.skipped) return { label: t.session.stepItemSkipped(i + 1, total, e.exerciseName), status: current ? 'current' : 'skipped' };
  if (current) return { label: t.session.stepItemCurrent(i + 1, total, e.exerciseName), status: 'current' };
  if (isFinished(e)) return { label: t.session.stepItemDone(i + 1, total, e.exerciseName), status: 'done' };
  const item = t.session.stepItem(i + 1, total, e.exerciseName);
  return doneSets(e) > 0 ? { label: `${item} (${t.session.stepPartial(doneSets(e), e.sets.length)})`, status: 'partial' } : { label: item, status: 'pending' };
}

/** `page`: the exercise on screen, or the summary. `started`: without a session there is no summary to open. */
export const sessionSteps = (s: ActiveSession, page: number | 'summary', started = true): ReadonlyArray<Step> => [
  ...s.exercises.map((e, i) => exerciseStep(e, i, s.exercises.length, i === page)),
  { label: t.session.summaryPage, summary: true, status: page === 'summary' ? 'current' : 'pending', disabled: !started },
];

const MIN_PX = 60;
/** The edges belong to the browser's own back and forward gestures. */
const EDGE_PX = 24;

/**
 * The browser keeps the vertical scroll and the zoom. Without this, Chrome takes a swipe to the right as its own "back" and
 * the person leaves the session (DIV-2015).
 */
const SWIPE_STYLE = { touchAction: 'pan-y pinch-zoom' } as const;

/** Swiping left goes to the next page and right to the previous one; a vertical scroll or a touch on a field does not. */
export function useSwipe(onPrevious: () => void, onNext: () => void) {
  const from = useRef<{ x: number; y: number } | null>(null);
  return {
    style: SWIPE_STYLE,
    onTouchStart: (e: TouchEvent) => {
      const p = e.touches.length === 1 ? e.touches[0]! : null;
      const field = e.target instanceof Element && e.target.closest('input, textarea');
      from.current = p && !field && p.clientX > EDGE_PX && p.clientX < window.innerWidth - EDGE_PX ? { x: p.clientX, y: p.clientY } : null;
    },
    onTouchEnd: (e: TouchEvent) => {
      const start = from.current;
      const p = e.changedTouches[0];
      from.current = null;
      if (!start || !p) return;
      const dx = p.clientX - start.x;
      if (Math.abs(dx) < MIN_PX || Math.abs(dx) < 2 * Math.abs(p.clientY - start.y)) return;
      if (dx < 0) onNext();
      else onPrevious();
    },
  };
}
