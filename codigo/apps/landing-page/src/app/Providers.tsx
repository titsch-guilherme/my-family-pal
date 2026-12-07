import { TelemetryProvider } from '@mfp/web-telemetry/react';
import type { ReactNode } from 'react';
import { InviteFallbackProvider, createHttpInvitePreviewGateway } from '../modules/invite-fallback/index.ts';
import type { LandingRuntime } from './runtime.ts';

/** Composição das dependências: o runtime (HTTP anônimo + telemetria) liga as portas dos módulos. */
export function Providers({ runtime, children }: { readonly runtime: LandingRuntime; readonly children: ReactNode }) {
  return (
    <TelemetryProvider telemetry={runtime.telemetry}>
      <InviteFallbackProvider gateway={createHttpInvitePreviewGateway(runtime.http)}>{children}</InviteFallbackProvider>
    </TelemetryProvider>
  );
}
