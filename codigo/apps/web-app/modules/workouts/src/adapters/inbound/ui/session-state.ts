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
        // Someone the family does not have is an error, never the viewer: the sets would go to the wrong person (DIV-2144).
        const member = household.members.find((m) => m.memberId === (memberParam || household.viewerMemberId));
        if (!member) throw new Error('member_not_found');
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
 * that is saved also brings a failed one; when the last change is refused, the screen goes back to what the service has, with
 * the message. Without connection nothing goes back: the changes stay on the screen and go when it returns
 * (RF-SAU-EXECUCAO-009 C02).
 */
export function useSessionChanges(memberId: string, session: ActiveSession, setSession: (s: ActiveSession) => void) {
  const uc = useSessionUseCases();
  const snackbar = useSnackbar();
  const latest = useRef(session);
  latest.current = session;
  const confirmed = useRef(session);
  const count = useRef(0);
  const failed = useRef(0);
  /** A change the service refused is still on the screen, for the next one to bring. */
  const unsent = useRef(false);
  /** Grows when what another tab or device did comes into the session on screen. */
  const joins = useRef(0);
  const [sending, setSending] = useState(false);
  const show = (s: ActiveSession) => {
    latest.current = s;
    setSession(s);
  };
  const run = (edit: (s: ActiveSession) => ActiveSession, save: (s: ActiveSession, base: ActiveSession) => Promise<ActiveSession>): Promise<void> => {
    const n = ++count.current;
    const at = joins.current;
    const edited = edit(latest.current);
    show(edited);
    setSending(true);
    return uc.inOrder(memberId, async () => {
      // What another tab did came in meanwhile: this change is already over it on the screen, and goes from there.
      const shown = joins.current === at ? edited : latest.current;
      try {
        const sent = { ...shown, revision: confirmed.current.revision };
        const saved = await save(sent, confirmed.current);
        confirmed.current = saved;
        if (uc.joined(sent, saved)) joins.current += 1;
        unsent.current = false;
        if (!uc.hasEnded(shown)) show(uc.adopt(latest.current, sent, saved));
      } catch (e) {
        if (uc.foundNoConnection(e)) {
          if (!uc.hasEnded(shown) && uc.hold({ ...shown, revision: confirmed.current.revision }, confirmed.current)) snackbar({ text: t.session.notSynced });
          return;
        }
        failed.current = n;
        unsent.current = n !== count.current;
        if (uc.hasEnded(shown)) return;
        if (n === count.current) show(uc.held(memberId) ?? confirmed.current);
        snackbar({ text: t.workouts.saveFailed, tone: 'error' });
      } finally {
        if (n === count.current) setSending(false);
      }
    });
  };
  /**
   * A change of the device state alone (the clock of a set) does not go to the service, unless a change before it did not
   * get there: then it goes as a draft and brings that one, or the screen would show as done a set the service never got.
   */
  const keep = (edit: (s: ActiveSession) => ActiveSession): Promise<void> => run(edit, (s, base) => (unsent.current || uc.held(memberId) ? uc.change(s, base) : uc.keep(s)));
  const resent = useRef((_saved: ActiveSession | null, _sent: ActiveSession) => {});
  resent.current = (saved, sent) => {
    if (uc.hasEnded(latest.current)) return;
    if (saved) {
      confirmed.current = saved;
      if (uc.joined(sent, saved)) joins.current += 1;
      show(uc.adopt(latest.current, sent, saved));
      return;
    }
    // Refused, as when the workout was finished on another device: what the service has is what there is.
    snackbar({ text: t.workouts.saveFailed, tone: 'error' });
    void uc.getActiveSession(memberId).then((s) => {
      if (s) show((confirmed.current = s));
    }, () => undefined);
  };
  useEffect(() => uc.onResent(memberId, (saved, sent) => resent.current(saved, sent)), [uc, memberId]);
  /** Waits for the changes made so far: false when another one came meanwhile or the last one was refused. Those without connection wait in the session the next screen reads. */
  const settled = async (): Promise<boolean> => {
    const n = count.current;
    const before = failed.current;
    await uc.inOrder(memberId, async () => undefined);
    return n === count.current && (failed.current === before || failed.current !== n);
  };
  return { latest, show, run, keep, settled, sending };
}

/** The viewer leads the session of a dependent they are responsible for (RF-SAU-EXECUCAO-010). */
export const leadsDependent = (household: Household, member: Member): boolean => member.kind === 'dependent' && member.memberId !== household.viewerMemberId;

/** Renders again every second (or `everyMs`) while `running`, for a clock read from the start time. */
export function useTick(running: boolean, everyMs = 1000): void {
  const [, tick] = useState(0);
  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => tick((n) => n + 1), everyMs);
    return () => clearInterval(id);
  }, [running, everyMs]);
}
