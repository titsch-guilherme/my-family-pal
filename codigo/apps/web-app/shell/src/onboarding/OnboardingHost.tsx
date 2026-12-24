// Opens the module tour over the Home (09-onboarding, ADR-0091 item 6): once per page load, the first time the Home shows
// with something still to be seen in this browser. The remote is only downloaded in that case. It sits outside the
// routes, which are drawn again when the language changes, so a tour that was closed stays closed.

import { useOptionalSession } from '@mfp/web-auth/react';
import { getWorkoutInProgress, routes, subscribeWorkoutInProgress } from '@mfp/web-navigation';
import { browserSeenStore, nextOpening, pendingPages, TOUR, type Opening } from '@mfp/web-onboarding';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router';
import { useLaunchedDestinations } from '../navigation/navigation-context.tsx';
import { SilentBoundary } from '../remotes/ModuleSessionEffects.tsx';
import { useRemoteRegistry, useRemoteState } from '../remotes/remote-context.tsx';

/** How long the tour waits for the Home to say whether there is a workout in progress (slow network, or offline). */
export const WORKOUT_WAIT_MS = 3000;

export function OnboardingHost(props: {
  /** `false` while the cookie notice, which sits over everything, still asks for a choice. */
  readonly canOpen: boolean;
}) {
  const { status } = useOptionalSession();
  const { pathname } = useLocation();
  const registry = useRemoteRegistry();
  const remote = useRemoteState('onboarding');
  const launched = useLaunchedDestinations();
  const workout = useSyncExternalStore(subscribeWorkoutInProgress, getWorkoutInProgress, getWorkoutInProgress);
  const [opening, setOpening] = useState<Opening>('waiting');
  const [waited, setWaited] = useState(false);

  const configured = remote.status !== 'unconfigured';
  const atHome = configured && status === 'authenticated' && pathname === routes.home.root();
  const workoutInProgress = workout ?? (waited ? false : null);

  useEffect(() => {
    if (!atHome || opening !== 'waiting') return undefined;
    const timer = setTimeout(() => setWaited(true), WORKOUT_WAIT_MS);
    return () => clearTimeout(timer);
  }, [atHome, opening]);

  useEffect(() => {
    const hasPages = () => pendingPages(TOUR, launched.map((d) => d.id), browserSeenStore.read()).length > 0;
    setOpening((current) => nextOpening(current, { atHome, free: props.canOpen, workoutInProgress, hasPages }));
  }, [atHome, props.canOpen, workoutInProgress, launched]);

  useEffect(() => {
    // Not available now: the Home stays as it is and the tour opens on the next page load.
    if (opening === 'open' && remote.status === 'idle') registry.load('onboarding').catch(() => setOpening('done'));
  }, [opening, remote.status, registry]);

  const onClose = useCallback(() => setOpening('done'), []);
  const Overlay = remote.status === 'ready' ? remote.module.homeOverlay : undefined;
  if (opening !== 'open' || !atHome || !Overlay) return null;
  return (
    <SilentBoundary moduleId="onboarding" reason="render">
      <Overlay launched={launched.map((d) => d.id)} onClose={onClose} />
    </SilentBoundary>
  );
}
