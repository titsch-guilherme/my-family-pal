// State of the guided session screens: the household, the member whose session it is (`?member=`, the viewer by
// default) and the active session, kept in React state and changed through the session use cases.

import { useSnackbar } from '@mfp/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useSessionUseCases } from '../../../di/workouts-dependencies.tsx';
import type { ActiveSession } from '../../../domain/session.ts';
import type { Household, Member } from '../../../domain/workouts.ts';
import { keys } from './library-common.tsx';
import { t } from './texts.ts';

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
  // The list of workouts keeps its last read for a while: it gets the session of this screen, or that there is none.
  const client = useQueryClient();
  const data = state.status === 'ready' ? state.data : null;
  useEffect(() => {
    if (data) client.setQueryData(keys.session(data.member.memberId), data.session);
  }, [client, data]);
  const setSession = useCallback((session: ActiveSession | null) => setState((s) => (s.status === 'ready' ? { status: 'ready', data: { ...s.data, session } } : s)), []);
  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);
  return { state, setSession, retry };
}

/**
 * The changes of the session on screen: each one shows at once and then goes to the service, one after the other
 * (RN-SAU-EXECUCAO-003: the person never waits for the service). Each draft carries the whole session, so a later change
 * that is saved also brings a failed one; when the last change fails, the screen goes back to what the service has, with
 * the message.
 */
export function useSessionChanges(memberId: string, session: ActiveSession, setSession: (s: ActiveSession) => void) {
  const uc = useSessionUseCases();
  const snackbar = useSnackbar();
  const latest = useRef(session);
  latest.current = session;
  const confirmed = useRef(session);
  const count = useRef(0);
  const failed = useRef(0);
  const [sending, setSending] = useState(false);
  const show = (s: ActiveSession) => {
    latest.current = s;
    setSession(s);
  };
  const run = (edit: (s: ActiveSession) => ActiveSession, save: (s: ActiveSession) => Promise<ActiveSession>): Promise<void> => {
    const n = ++count.current;
    const shown = edit(latest.current);
    show(shown);
    setSending(true);
    return uc.inOrder(memberId, async () => {
      try {
        const saved = await save({ ...shown, revision: confirmed.current.revision });
        confirmed.current = saved;
        if (!uc.hasEnded(shown)) show({ ...latest.current, revision: saved.revision });
      } catch {
        failed.current = n;
        if (uc.hasEnded(shown)) return;
        if (n === count.current) show(confirmed.current);
        snackbar({ text: t.common.loadError, tone: 'error' });
      } finally {
        if (n === count.current) setSending(false);
      }
    });
  };
  /** Waits for the changes made so far: false when another one came meanwhile or the last one did not get there. */
  const settled = async (): Promise<boolean> => {
    const n = count.current;
    const before = failed.current;
    await uc.inOrder(memberId, async () => undefined);
    return n === count.current && (failed.current === before || failed.current !== n);
  };
  // A change still on its way is only in this page: leaving or reloading now would lose it (nothing of the session is
  // kept in the browser, cr01 SAU-007). The browser asks first while one is being sent (DEC-644).
  useEffect(() => {
    if (!sending) return undefined;
    const ask = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Older browsers ask only when the event carries a value; they show their own text.
      event.returnValue = '';
    };
    globalThis.addEventListener('beforeunload', ask);
    return () => globalThis.removeEventListener('beforeunload', ask);
  }, [sending]);
  return { latest, show, run, settled, sending };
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
