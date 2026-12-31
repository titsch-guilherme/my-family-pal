import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { effectiveUnits, getMemberPreferences, routes, shownFromSi, subscribeMemberPreferences, toSi, uiLocale } from '@mfp/web-navigation';
import type { Coach, CoachState } from '../../../application/coach.ts';
import { useAssistantDependencies } from '../../../di/assistant-dependencies.tsx';
import { isAnswering, type Conversation } from '../../../domain/conversation.ts';
import type { Workout } from '../../../domain/workout.ts';

const SAVING = 'assistant.status.saving';

/**
 * The workout in progress. It is read on every visit, when the person comes back to the page, and after the assistant changed
 * something: a set logged by talking shows on the panel (RF-IA-TREINO-002, -003).
 */
export function useCoach(conversation: Conversation, online: boolean): { readonly coach: Coach; readonly state: CoachState } {
  const { coach } = useAssistantDependencies();
  const state = useSyncExternalStore(coach.subscribe, coach.current);
  const refresh = useCallback((changed = false) => void coach.refresh({ changed }).catch(() => undefined), [coach]);

  useEffect(() => {
    if (!online) return;
    refresh();
    const back = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [online, refresh]);

  const working = isAnswering(conversation) || conversation.deciding !== undefined || conversation.undoing !== undefined;
  const wrote = useRef(false);
  if (conversation.activity === SAVING || conversation.deciding !== undefined || conversation.undoing !== undefined) wrote.current = true;
  useEffect(() => {
    if (working || !wrote.current) return;
    wrote.current = false;
    refresh(true);
  }, [working, refresh]);

  // The workout screens keep what they read for a while: after a change here they read again when opened, or they would
  // offer to start a workout that is already in progress.
  const cache = useQueryClient();
  const session = state.workout ? `${state.workout.sessionId}/${state.workout.revision}` : '';
  const told = useRef(session);
  useEffect(() => {
    if (told.current === session) return;
    told.current = session;
    void cache.invalidateQueries({ predicate: ({ queryKey }) => queryKey[0] !== 'assistant' });
  }, [session, cache]);

  return { coach, state };
}

/** The workout screen, on the session of whose workout it is. */
export const sessionPath = (workout: Workout | null | undefined): string =>
  workout?.target ? `${routes.workouts.session()}?member=${encodeURIComponent(workout.target.memberId)}` : routes.workouts.session();

/** Renders again every second, while there is a clock to show. */
export function useSeconds(running: boolean): void {
  const [, tick] = useState(0);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => tick((count) => count + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);
}

export interface LoadUnit {
  readonly pounds: boolean;
  readonly shown: (kg: number) => number;
  /** One step up or down from what is shown (RN-SAU-EXECUCAO-004, -016), in kg. */
  readonly stepped: (kg: number, direction: -1 | 1, dumbbell: boolean) => number;
}

const choice = () => getMemberPreferences().preferences.units?.value ?? null;

/** The unit of the training load, as on the workout screen: the preference of who uses the app (RN-SAU-EXECUCAO-016). */
export function useLoadUnit(): LoadUnit {
  useSyncExternalStore(subscribeMemberPreferences, choice, choice);
  const pounds = effectiveUnits(choice(), uiLocale()).trainingLoad === 'lb';
  return {
    pounds,
    shown: (kg) => (pounds ? shownFromSi(kg, 'lb') : kg),
    stepped(kg, direction, dumbbell) {
      if (!pounds) return kg + direction * (dumbbell ? 1 : 2.5);
      return toSi(Math.max(0, shownFromSi(kg, 'lb') + direction * (dumbbell ? 2 : 5)), 'lb');
    },
  };
}
