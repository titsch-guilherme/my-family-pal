// State of the guided session screens: the household, the member whose session it is (`?member=`, the viewer by
// default) and the active session, kept in React state and changed through the session use cases.

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useSessionUseCases } from '../../../di/workouts-dependencies.tsx';
import type { ActiveSession } from '../../../domain/session.ts';
import type { Household, Member } from '../../../domain/workouts.ts';

export interface SessionData {
  readonly household: Household;
  readonly member: Member;
  readonly session: ActiveSession | null;
}

export type Load<T> = { readonly status: 'loading' } | { readonly status: 'error' } | { readonly status: 'ready'; readonly data: T };

/** Loads the household and the member's active session once; `setSession` keeps later changes. */
export function useSessionData() {
  const uc = useSessionUseCases();
  const [params] = useSearchParams();
  const memberParam = params.get('member');
  const [state, setState] = useState<Load<SessionData>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let alive = true;
    (async () => {
      try {
        const household = await uc.getHousehold({ signal: controller.signal });
        const member = household.members.find((m) => m.memberId === (memberParam ?? household.viewerMemberId)) ?? household.members.find((m) => m.memberId === household.viewerMemberId)!;
        const session = await uc.getActiveSession(member.memberId, { signal: controller.signal });
        if (alive) setState({ status: 'ready', data: { household, member, session } });
      } catch {
        if (alive) setState({ status: 'error' });
      }
    })();
    return () => {
      alive = false;
      controller.abort();
    };
  }, [uc, memberParam, attempt]);
  const setSession = useCallback((session: ActiveSession | null) => setState((s) => (s.status === 'ready' ? { status: 'ready', data: { ...s.data, session } } : s)), []);
  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);
  return { state, setSession, retry };
}

/** Runs changes one after the other (each one starts from the session the previous one saved). */
export function useSerial() {
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  return useCallback(<T,>(task: () => Promise<T>): Promise<T> => {
    const next = chain.current.then(task, task);
    chain.current = next.catch(() => undefined);
    return next;
  }, []);
}

/** The viewer leads the session of a dependent they are responsible for (RF-SAU-EXECUCAO-010). */
export const leadsDependent = (household: Household, member: Member): boolean => member.kind === 'dependent' && member.memberId !== household.viewerMemberId;

/** Renders again every second while `running`, for a clock read from the start time. */
export function useTick(running: boolean): void {
  const [, tick] = useState(0);
  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [running]);
}
