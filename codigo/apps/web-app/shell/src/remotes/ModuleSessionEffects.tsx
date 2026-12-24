// Draws each loaded module's `sessionEffects` while there is a session (RF-APP-NAV-006, RN-APP-NAV-007): the badge of a
// destination is published from the moment the person enters the app, not only after they open the module (CMP-007
// of cr01). The effects draw nothing; one that throws is dropped and reported, without touching the screen.

import { MODULE_IDS, type ModuleId } from '@mfp/web-navigation';
import { useOptionalSession } from '@mfp/web-auth/react';
import { useTelemetry } from '@mfp/web-telemetry/react';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { useRemoteStates } from './remote-context.tsx';

export function ModuleSessionEffects() {
  const { status } = useOptionalSession();
  const states = useRemoteStates();
  if (status !== 'authenticated') return null;
  return (
    <>
      {MODULE_IDS.map((id) => {
        const state = states[id];
        const effects = state.status === 'ready' ? state.module.sessionEffects : undefined;
        return effects ? (
          <SilentBoundary key={id} moduleId={id}>
            {effects}
          </SilentBoundary>
        ) : null;
      })}
    </>
  );
}

/** What the loaded modules keep above the main navigation (`aboveNavigation`), guarded like the effects. */
export function ModulesAboveNavigation() {
  const { status } = useOptionalSession();
  const states = useRemoteStates();
  if (status !== 'authenticated') return null;
  return (
    <>
      {MODULE_IDS.map((id) => {
        const state = states[id];
        const content = state.status === 'ready' ? state.module.aboveNavigation : undefined;
        return content ? (
          <SilentBoundary key={id} moduleId={id} reason="above-navigation">
            {content}
          </SilentBoundary>
        ) : null;
      })}
    </>
  );
}

/** Drops what throws and reports it, without touching the screen. */
export function SilentBoundary(props: { readonly moduleId: ModuleId; readonly reason?: string; readonly children: ReactNode }) {
  const telemetry = useTelemetry();
  return <SilentBoundaryImpl onError={(error) => telemetry.error(error, { moduleId: props.moduleId, reason: props.reason ?? 'session-effects' })}>{props.children}</SilentBoundaryImpl>;
}

class SilentBoundaryImpl extends Component<{ readonly onError: (error: unknown) => void; readonly children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override componentDidCatch(error: unknown, _info: ErrorInfo) {
    this.props.onError(error);
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}
